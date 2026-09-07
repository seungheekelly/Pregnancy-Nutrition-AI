import { useAppRouter } from '@/src/lib/app-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackChevronIcon } from '@/src/components/meals/BackChevronIcon';
import { GalleryPhotoIcon } from '@/src/components/meals/GalleryPhotoIcon';
import { MealScanningIndicator } from '@/src/components/meals/MealScanningIndicator';
import { ScanButtonIcon } from '@/src/components/meals/ScanButtonIcon';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { layout, palette, radius, shadows, spacing } from '@/src/constants/design';
import { useCameraNavStore } from '@/src/features/meals/camera-nav';
import { detectMealFromPhoto } from '@/src/features/meals/scan-detection';
import { useMealScanDraft } from '@/src/features/meals/scan-draft';
import {
  compressUriForUpload,
  MAX_PREVIEW_BASE64_CHARS,
  prepareAssetForScan,
} from '@/src/features/onboarding/image-utils';
import { useCompanionModeStore } from '@/src/features/support-circle/mode';
import { dismissWebPhotoPicker } from '@/src/lib/web-photo-escape';
import { getScreenTopPadding } from '@/src/lib/layout-insets';

function dismissStuckFilePickers() {
  dismissWebPhotoPicker();
}

async function pickPhotoFromLibrary(): Promise<ImagePicker.ImagePickerResult> {
  if (Platform.OS !== 'web') {
    return ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
      allowsEditing: false,
      presentationStyle: ImagePicker.UIImagePickerPresentationStyle.FULL_SCREEN,
    });
  }

  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    // Avoid accept="image/*" — on macOS that opens the Photos sheet whose X cannot
    // dismiss inside this preview. Extensions keep the regular file chooser.
    input.accept = '.jpg,.jpeg,.png,.webp,.gif,.heic,.heif';
    input.setAttribute('data-meal-photo-picker', 'true');
    input.style.position = 'fixed';
    input.style.left = '-9999px';
    input.style.width = '1px';
    input.style.height = '1px';
    input.style.opacity = '0';

    let settled = false;
    const settle = (result: ImagePicker.ImagePickerResult) => {
      if (settled) return;
      settled = true;
      window.removeEventListener('focus', onWindowFocus);
      window.removeEventListener('keydown', onKeyDown);
      input.remove();
      resolve(result);
    };

    const onWindowFocus = () => {
      window.setTimeout(() => {
        if (!input.isConnected || input.files?.length) return;
        settle({ canceled: true, assets: null });
      }, 350);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') settle({ canceled: true, assets: null });
    };

    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (!file) {
        settle({ canceled: true, assets: null });
        return;
      }
      settle({
        canceled: false,
        assets: [
          {
            uri: URL.createObjectURL(file),
            width: 0,
            height: 0,
            type: 'image',
            mimeType: file.type,
            fileName: file.name,
            fileSize: file.size,
            file,
          },
        ],
      });
    });
    input.addEventListener('cancel', () => settle({ canceled: true, assets: null }));

    document.body.appendChild(input);
    window.addEventListener('focus', onWindowFocus);
    window.addEventListener('keydown', onKeyDown);
    input.click();
  });
}

type ScanMode = 'food' | 'label';

function scanErrorMessage(error: unknown, scanMode: ScanMode): string {
  const message = error instanceof Error ? error.message : '';
  if (message === 'SCAN_SERVICE_UNAVAILABLE' || /gemini|api key|convex|configured/i.test(message)) {
    return copy.logging.scanUnavailableBody;
  }
  return scanMode === 'label' ? copy.logging.labelScanFailedBody : copy.logging.scanFailedBody;
}

function waitForPaint(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });
}

function ScanFrameOverlay({ hidden }: { hidden?: boolean }) {
  if (hidden) return null;

  return (
    <View style={styles.frameOverlay} pointerEvents="none">
      <View style={styles.gridLineH1} />
      <View style={styles.gridLineH2} />
      <View style={styles.gridLineV1} />
      <View style={styles.gridLineV2} />
      <View style={styles.scanFrame}>
        <View style={[styles.frameCorner, styles.frameCornerTL]} />
        <View style={[styles.frameCorner, styles.frameCornerTR]} />
        <View style={[styles.frameCorner, styles.frameCornerBL]} />
        <View style={[styles.frameCorner, styles.frameCornerBR]} />
      </View>
    </View>
  );
}

function ScanModePicker({
  mode,
  onChange,
  disabled,
}: {
  mode: ScanMode;
  onChange: (mode: ScanMode) => void;
  disabled?: boolean;
}) {
  return (
    <View style={styles.modeRow}>
      <Pressable
        onPress={() => onChange('food')}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityState={{ selected: mode === 'food' }}
        accessibilityLabel={copy.logging.scanFoodMode}
      >
        <ThemedText variant="bodySmall" style={[styles.modeLabel, mode === 'food' && styles.modeLabelActive]}>
          {copy.logging.scanFoodMode}
        </ThemedText>
      </Pressable>
      <Pressable
        onPress={() => onChange('label')}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityState={{ selected: mode === 'label' }}
        accessibilityLabel={copy.logging.scanFoodLabelMode}
      >
        <ThemedText variant="bodySmall" style={[styles.modeLabel, mode === 'label' && styles.modeLabelActive]}>
          {copy.logging.scanFoodLabelMode}
        </ThemedText>
      </Pressable>
    </View>
  );
}

export default function MealScanScreen() {
  const insets = useSafeAreaInsets();
  const cameraRef = useRef<CameraView>(null);
  const companionReady = useCompanionModeStore((s) => s.ready);
  const companionActive = useCompanionModeStore((s) => s.active);
  const mealsAccess = useCompanionModeStore((s) => s.session?.access.meals);
  const { push, replace } = useAppRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const setDraft = useMealScanDraft((s) => s.setDraft);
  const consumeReturnTab = useCameraNavStore((s) => s.consumeReturnTab);
  const storedScanMode = useCameraNavStore((s) => s.scanMode);
  const setStoredScanMode = useCameraNavStore((s) => s.setScanMode);
  const setLibraryPickerOpen = useCameraNavStore((s) => s.setLibraryPickerOpen);
  const [scanMode, setScanMode] = useState<ScanMode>(storedScanMode);
  const [scanning, setScanning] = useState(false);
  const [scanSource, setScanSource] = useState<'camera' | 'gallery'>('camera');
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [libraryPickerOpen, setPicking] = useState(false);

  const topPad = getScreenTopPadding(insets.top);
  const bottomPad = insets.bottom + layout.bottomInsetExtra + spacing.md;
  const scanningLabel =
    scanMode === 'label'
      ? scanSource === 'gallery'
        ? copy.logging.labelScanningInProgress
        : copy.logging.labelHoldStill
      : scanSource === 'gallery'
        ? copy.logging.scanningInProgress
        : copy.logging.holdStill;

  useEffect(() => {
    setScanMode(storedScanMode);
  }, [storedScanMode]);

  useEffect(() => {
    if (!companionReady) return;
    if (companionActive && mealsAccess !== 'edit') {
      replace(mealsAccess === 'hidden' ? '/(tabs)' : '/(tabs)/meals');
    }
  }, [companionReady, companionActive, mealsAccess]);

  const handleScanModeChange = (mode: ScanMode) => {
    setScanMode(mode);
    setStoredScanMode(mode);
  };

  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) {
      void requestPermission();
    }
  }, [permission, requestPermission]);

  useEffect(() => {
    dismissStuckFilePickers();
    setLibraryPickerOpen(false);
    setPicking(false);
    return () => {
      dismissStuckFilePickers();
      setLibraryPickerOpen(false);
    };
  }, [setLibraryPickerOpen]);

  const runDetection = async (imageUri: string, source: 'camera' | 'gallery') => {
    setScanSource(source);
    setPreviewUri(imageUri);
    setScanning(true);
    setError(null);
    await waitForPaint();
    try {
      const result = await detectMealFromPhoto(imageUri, scanMode);
      setDraft(result);
      push('/meal-scan-result');
    } catch (err) {
      setError(scanErrorMessage(err, scanMode));
    } finally {
      setScanning(false);
      setPreviewUri(null);
    }
  };

  const handleCapture = async () => {
    if (scanning) return;

    if (!permission?.granted) {
      setError(null);
      const result = await requestPermission();
      if (!result.granted) {
        setError(copy.logging.permissionBody);
      }
      return;
    }

    setScanSource('camera');
    setScanning(true);
    setError(null);
    await waitForPaint();
    try {
      const photo = await cameraRef.current?.takePictureAsync({
        quality: 0.7,
        shutterSound: false,
      });
      if (!photo?.uri) {
        setError(copy.logging.scanFailedBody);
        return;
      }
      const preparedUri = await compressUriForUpload(photo.uri, MAX_PREVIEW_BASE64_CHARS);
      setPreviewUri(preparedUri);
      await waitForPaint();
      const result = await detectMealFromPhoto(preparedUri, scanMode);
      setDraft(result);
      push('/meal-scan-result');
    } catch (err) {
      setError(scanErrorMessage(err, scanMode));
    } finally {
      setScanning(false);
      setPreviewUri(null);
    }
  };

  const handlePickFromLibrary = async () => {
    if (scanning || libraryPickerOpen) return;
    setError(null);
    setPicking(true);
    setLibraryPickerOpen(true);
    await waitForPaint();
    await new Promise((resolve) => setTimeout(resolve, 300));
    try {
      if (Platform.OS !== 'web') {
        const library = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!library.granted) return;
      }
      const picked = await pickPhotoFromLibrary();
      if (picked.canceled || !picked.assets[0]) return;
      const preparedUri = await prepareAssetForScan(picked.assets[0]);
      await runDetection(preparedUri, 'gallery');
    } finally {
      dismissStuckFilePickers();
      setPicking(false);
      setLibraryPickerOpen(false);
    }
  };

  const handleBack = () => {
    if (libraryPickerOpen) {
      dismissStuckFilePickers();
      setPicking(false);
      setLibraryPickerOpen(false);
      return;
    }
    const tab = consumeReturnTab();
    if (tab === 'index') {
      replace('/(tabs)');
      return;
    }
    if (tab === 'meals') {
      replace('/(tabs)/meals');
      return;
    }
    if (tab === 'ask') {
      replace('/(tabs)/ask');
      return;
    }
    replace('/(tabs)/profile');
  };

  const backButton = (
    <Pressable
      onPress={handleBack}
      style={styles.backButton}
      accessibilityRole="button"
      accessibilityLabel="Go back"
      disabled={scanning}
    >
      <BackChevronIcon size={30} color="#FFFFFF" />
    </Pressable>
  );

  const galleryIconButton = (
    <Pressable
      onPress={handlePickFromLibrary}
      style={styles.galleryIconButton}
      accessibilityRole="button"
      accessibilityLabel={copy.logging.galleryFallback}
      disabled={scanning}
    >
      <GalleryPhotoIcon size={28} color="#FFFFFF" />
    </Pressable>
  );

  if (!permission) {
    return <View style={styles.loading} />;
  }

  const bottomControls = (
    <View style={[styles.bottomChrome, { paddingBottom: bottomPad }]}>
      {error ? (
        <View style={styles.errorPill}>
          <ThemedText variant="bodySmall" style={styles.errorText}>
            {error}
          </ThemedText>
        </View>
      ) : null}

      <ScanModePicker mode={scanMode} onChange={handleScanModeChange} disabled={scanning} />

      <View style={styles.shutterRow}>
        <View style={styles.sideAction} />

        <Pressable
          onPress={handleCapture}
          style={({ pressed }) => [
            styles.shutterOuter,
            !permission.granted && styles.shutterNeedsPermission,
            pressed && styles.shutterPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={scanMode === 'label' ? copy.logging.scanFoodLabelMode : copy.logging.scanFoodMode}
          disabled={scanning}
        >
          <ScanButtonIcon size={40} />
        </Pressable>

        {galleryIconButton}
      </View>
    </View>
  );

  const cameraChrome = (
    <View style={[styles.overlay, { paddingTop: topPad }]} pointerEvents="box-none">
      <View style={styles.topBar}>{backButton}</View>
      <ScanFrameOverlay hidden={scanning} />
      {bottomControls}
    </View>
  );

  const scanningOverlay = scanning ? (
    <View style={styles.scanningLayer} pointerEvents="none">
      {previewUri ? (
        <Image source={{ uri: previewUri }} style={StyleSheet.absoluteFill} contentFit="cover" />
      ) : null}
      <MealScanningIndicator label={scanningLabel} />
    </View>
  ) : null;

  if (!permission.granted) {
    return (
      <View style={styles.root}>
        {libraryPickerOpen ? null : cameraChrome}
        {scanningOverlay}
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {libraryPickerOpen ? null : (
        <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="back" mode="picture" />
      )}
      {libraryPickerOpen ? null : cameraChrome}
      {scanningOverlay}
    </View>
  );
}

const FRAME_WIDTH = 300;
const FRAME_CORNER_ARM = 32;
const FRAME_CORNER_STROKE = 3.5;
const FRAME_CORNER_RADIUS = 18;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000',
  },
  loading: {
    flex: 1,
    backgroundColor: '#000',
  },
  scanningLayer: {
    ...StyleSheet.absoluteFill,
    zIndex: 20,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'space-between',
  },
  topBar: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    alignItems: 'flex-start',
    zIndex: 10,
  },
  backButton: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  frameOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridLineH1: {
    position: 'absolute',
    top: '33.33%',
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  gridLineH2: {
    position: 'absolute',
    top: '66.66%',
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  gridLineV1: {
    position: 'absolute',
    left: '33.33%',
    top: 0,
    bottom: 0,
    width: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  gridLineV2: {
    position: 'absolute',
    left: '66.66%',
    top: 0,
    bottom: 0,
    width: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  scanFrame: {
    width: '72%',
    maxWidth: FRAME_WIDTH,
    aspectRatio: 4 / 5,
    position: 'relative',
  },
  frameCorner: {
    position: 'absolute',
    width: FRAME_CORNER_ARM,
    height: FRAME_CORNER_ARM,
    borderColor: '#FFFFFF',
  },
  frameCornerTL: {
    top: 0,
    left: 0,
    borderTopWidth: FRAME_CORNER_STROKE,
    borderLeftWidth: FRAME_CORNER_STROKE,
    borderTopLeftRadius: FRAME_CORNER_RADIUS,
  },
  frameCornerTR: {
    top: 0,
    right: 0,
    borderTopWidth: FRAME_CORNER_STROKE,
    borderRightWidth: FRAME_CORNER_STROKE,
    borderTopRightRadius: FRAME_CORNER_RADIUS,
  },
  frameCornerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: FRAME_CORNER_STROKE,
    borderLeftWidth: FRAME_CORNER_STROKE,
    borderBottomLeftRadius: FRAME_CORNER_RADIUS,
  },
  frameCornerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: FRAME_CORNER_STROKE,
    borderRightWidth: FRAME_CORNER_STROKE,
    borderBottomRightRadius: FRAME_CORNER_RADIUS,
  },
  bottomChrome: {
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    zIndex: 10,
  },
  modeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  modeLabel: {
    color: 'rgba(255,255,255,0.55)',
    fontWeight: '500',
    letterSpacing: -0.1,
  },
  modeLabelActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  errorPill: {
    maxWidth: 320,
    backgroundColor: 'rgba(139, 69, 69, 0.88)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
  },
  errorText: {
    color: palette.cream,
    textAlign: 'center',
  },
  shutterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 300,
  },
  sideAction: {
    width: 52,
    height: 52,
  },
  galleryIconButton: {
    width: 52,
    height: 52,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
  },
  shutterOuter: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.float,
  },
  shutterPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.96 }],
  },
  shutterNeedsPermission: {
    opacity: 0.92,
  },
});
