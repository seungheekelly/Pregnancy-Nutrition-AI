import { useEffect, useRef, useState } from 'react';
import { router } from 'expo-router';
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';

import { OnboardingHeader } from '@/src/components/onboarding/OnboardingHeader';
import { OnboardingStep } from '@/src/components/onboarding/OnboardingStep';
import { onboardingFieldStyles } from '@/src/components/onboarding/onboarding-styles';
import { Screen } from '@/src/components/layout/Screen';
import { AppModal } from '@/src/components/ui/AppModal';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { SoftAlert } from '@/src/components/ui/SoftAlert';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, panel, radius, spacing } from '@/src/constants/design';
import { combineName } from '@/src/features/onboarding/name-utils';
import {
  scanMedicalDocuments,
  type ScanProgress,
} from '@/src/features/onboarding/document-scanner';
import { prepareAssetForScan } from '@/src/features/onboarding/image-utils';
import { useOnboardingStore } from '@/src/features/onboarding/store';
import { isExtractionEmpty } from '@/src/lib/ai/parse-medical-schema';
import { EMPTY_EXTRACTION } from '@/src/lib/ai/extraction-types';
import type { MedicalDocumentExtraction } from '@/src/lib/ai/types';
import { isMobileWeb } from '@/src/lib/platform';

const SCAN_WATCHDOG_MS = 120_000;

const DOCUMENT_TYPES = [
  { icon: '💊', label: 'Prescriptions' },
  { icon: '🩸', label: 'Blood work' },
  { icon: '📋', label: 'Pregnancy chart' },
  { icon: '🧪', label: 'Allergy test results' },
] as const;

function goToNextStep() {
  router.push('/(onboarding)/review-profile');
}

function pickerOptions(): ImagePicker.ImagePickerOptions {
  return {
    mediaTypes: ['images'],
    allowsMultipleSelection: false,
    base64: false,
    quality: 1,
    ...(Platform.OS === 'web'
      ? { preferredAssetRepresentationMode: ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible }
      : {}),
  };
}

function showUserMessage(title: string, message: string) {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.alert(`${title}\n\n${message}`);
    return;
  }
  Alert.alert(title, message);
}

function confirmRemovePhoto(onConfirm: () => void) {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    if (window.confirm('Remove this photo? It will be taken out of your upload list.')) {
      onConfirm();
    }
    return;
  }
  Alert.alert(
    'Remove this photo?',
    'This document will be removed from your upload list.',
    [
      { text: 'Keep photo', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: onConfirm },
    ]
  );
}

function showAddPhotoOptions(onCamera: () => void, onGallery: () => void) {
  Alert.alert('Add photos', 'Choose how you would like to add your documents.', [
    { text: 'Use camera', onPress: onCamera },
    { text: 'Choose from gallery', onPress: onGallery },
    { text: 'Cancel', style: 'cancel' },
  ]);
}

function isPermissionGranted(result: ImagePicker.MediaLibraryPermissionResponse): boolean {
  return result.granted === true || result.status === 'granted';
}

async function requestCameraPermission(): Promise<boolean> {
  const result = await ImagePicker.requestCameraPermissionsAsync();
  return result.granted === true || result.status === 'granted';
}

async function requestLibraryPermission(): Promise<boolean> {
  const result = await ImagePicker.requestMediaLibraryPermissionsAsync();
  return isPermissionGranted(result);
}

function summarizeExtraction(data: MedicalDocumentExtraction): string[] {
  const lines: string[] = [];
  const patientName =
    combineName(data.firstName ?? '', data.lastName ?? '') || data.displayName;
  if (patientName) lines.push(`Name: ${patientName}`);
  if (data.dueDate) lines.push(`Due date: ${data.dueDate}`);
  if (data.lmp) lines.push(`Last period: ${data.lmp}`);
  if (data.weight || data.height) lines.push(`Size: ${[data.weight, data.height].filter(Boolean).join(', ')}`);
  if (data.pregnancyType) lines.push(data.pregnancyType === 'multiples' ? 'Multiples pregnancy' : 'Singleton pregnancy');
  if (data.prescriptions.length > 0) {
    lines.push(`${data.prescriptions.length} medication${data.prescriptions.length === 1 ? '' : 's'} found`);
  }
  if (data.medicalConditions.length > 0) {
    lines.push(`${data.medicalConditions.length} condition${data.medicalConditions.length === 1 ? '' : 's'} found`);
  }
  if (data.allergies.length > 0) {
    lines.push(`${data.allergies.length} ${data.allergies.length === 1 ? 'allergy' : 'allergies'} found`);
  }
  if (data.labValues.length > 0) {
    lines.push(`${data.labValues.length} lab result${data.labValues.length === 1 ? '' : 's'} found`);
  }
  return lines;
}

function progressLabel(progress: ScanProgress | null): string {
  if (!progress) return copy.onboarding.scanProgressPreparing;
  const template = copy.onboarding.scanProgressReading;
  return template
    .replace('{current}', String(progress.current))
    .replace('{total}', String(progress.total));
}

function userFacingScanError(error: unknown): string {
  const message = error instanceof Error ? error.message : '';

  if (message === 'SCAN_SERVICE_UNAVAILABLE' || /gemini|api key|convex|configured/i.test(message)) {
    return copy.onboarding.scanServiceUnavailableNotice;
  }

  if (/failed to fetch|networkerror|network error|load failed/i.test(message)) {
    return copy.onboarding.scanNetworkErrorNotice;
  }

  if (/too large|payload|limit|413|PAYLOAD_TOO_LARGE/i.test(message)) {
    return 'That photo is too large to send. Try one page at a time or a closer crop.';
  }

  if (/timed out|timeout/i.test(message)) {
    return copy.onboarding.scanTimeoutNotice;
  }

  return message.slice(0, 280) || copy.onboarding.scanUnreadableNotice;
}

function currentFlowStep(
  photoCount: number,
  documentsScanned: boolean
): 1 | 2 | 3 {
  if (documentsScanned) return 3;
  if (photoCount > 0) return 2;
  return 1;
}

function SectionLabel({ children }: { children: string }) {
  return (
    <ThemedText variant="caption" muted style={styles.sectionLabel}>
      {children}
    </ThemedText>
  );
}

function FlowSteps({ activeStep }: { activeStep: 1 | 2 | 3 }) {
  const steps = [
    { num: 1, label: 'Add photos' },
    { num: 2, label: 'Scan' },
    { num: 3, label: 'Review' },
  ] as const;

  return (
    <View style={styles.flowSteps}>
      {steps.map((step, index) => {
        const isActive = step.num === activeStep;
        const isComplete = step.num < activeStep;
        return (
          <View key={step.num} style={styles.flowStepWrap}>
            <View style={styles.flowStepRow}>
              <View
                style={[
                  styles.flowStepDot,
                  isActive && styles.flowStepDotActive,
                  isComplete && styles.flowStepDotComplete,
                ]}
              >
                {isComplete ? (
                  <ThemedText variant="caption" style={styles.flowStepCheck}>
                    ✓
                  </ThemedText>
                ) : (
                  <ThemedText
                    variant="caption"
                    style={[styles.flowStepNum, (isActive || isComplete) && styles.flowStepNumActive]}
                  >
                    {step.num}
                  </ThemedText>
                )}
              </View>
              <ThemedText
                variant="caption"
                style={[styles.flowStepLabel, isActive && styles.flowStepLabelActive]}
              >
                {step.label}
              </ThemedText>
            </View>
            {index < steps.length - 1 ? (
              <View style={[styles.flowConnector, step.num < activeStep && styles.flowConnectorComplete]} />
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

export default function ScanDocumentsScreen() {
  const { draft, addScannedImage, removeScannedImage, applyMergedExtraction } = useOnboardingStore();
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState<ScanProgress | null>(null);
  const scanAbortRef = useRef<AbortController | null>(null);
  const scanGenerationRef = useRef(0);
  const [scanSummary, setScanSummary] = useState<string[] | null>(null);
  const [preparingPhotos, setPreparingPhotos] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoSourceOpen, setPhotoSourceOpen] = useState(false);

  const flowStep = currentFlowStep(draft.scannedImages.length, draft.documentsScanned);

  const addPreparedAsset = async (asset: ImagePicker.ImagePickerAsset): Promise<boolean> => {
    try {
      const uri = await prepareAssetForScan(asset);
      if (!uri.startsWith('data:image/')) {
        throw new Error('Photo could not be prepared for preview.');
      }
      addScannedImage(uri);
      setPhotoError(null);
      return true;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Something went wrong while preparing your photo.';
      console.error('[scan-documents] prepare photo failed:', error);
      setPhotoError(message);
      showUserMessage('Could not add photo', message);
      return false;
    }
  };

  useEffect(() => {
    return () => {
      scanAbortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!scanning) return undefined;
    const timer = setTimeout(() => {
      scanAbortRef.current?.abort();
      setScanning(false);
      setScanProgress(null);
      applyMergedExtraction({
        data: {
          prescriptions: [],
          medicalConditions: [],
          allergies: [],
          labValues: [],
          bloodWork: [],
          dietaryRestrictions: [],
        },
        fieldMeta: {},
      });
      setScanSummary([copy.onboarding.scanTimeoutNotice]);
      Alert.alert(
        'Scan timed out',
        'Reading took too long. You can add your details manually on the next screen.'
      );
    }, SCAN_WATCHDOG_MS);
    return () => clearTimeout(timer);
  }, [scanning, applyMergedExtraction]);

  const handleTakePhoto = async () => {
    const granted = await requestCameraPermission();
    if (!granted) {
      Alert.alert('Camera access needed', 'Please allow camera access to scan your medical documents.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      ...pickerOptions(),
      allowsEditing: false,
    });

    if (result.canceled || !result.assets[0]) {
      if (!result.canceled) {
        setPhotoError('No photo was returned. Try again or choose from your gallery.');
      }
      return;
    }

    setPreparingPhotos(true);
    try {
      const added = await addPreparedAsset(result.assets[0]);
      if (added) setScanSummary(null);
    } finally {
      setPreparingPhotos(false);
    }
  };

  const handlePickFromLibrary = async () => {
    const granted = await requestLibraryPermission();
    if (!granted) {
      Alert.alert('Photo access needed', 'Please allow photo library access to upload medical documents.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      ...pickerOptions(),
      allowsMultipleSelection: Platform.OS !== 'web' || !isMobileWeb(),
      selectionLimit: Platform.OS === 'web' && isMobileWeb() ? 1 : 5,
    });

    if (result.canceled) return;

    if (result.assets.length === 0) {
      setPhotoError('No photo was returned. Try again or use the camera.');
      return;
    }

    setPreparingPhotos(true);
    try {
      let addedAny = false;
      for (const asset of result.assets) {
        if (await addPreparedAsset(asset)) addedAny = true;
      }
      if (addedAny) setScanSummary(null);
    } finally {
      setPreparingPhotos(false);
    }
  };

  const handleCancelScan = () => {
    scanGenerationRef.current += 1;
    scanAbortRef.current?.abort();
    scanAbortRef.current = null;
    setScanning(false);
    setScanProgress(null);
    applyMergedExtraction({ data: { ...EMPTY_EXTRACTION }, fieldMeta: {} });
  };

  const handleScanDocuments = async () => {
    if (draft.scannedImages.length === 0) {
      Alert.alert('Add a photo first', 'Take a photo or choose one from your gallery, then tap Scan files.');
      return;
    }

    scanAbortRef.current?.abort();
    const controller = new AbortController();
    scanAbortRef.current = controller;
    const generation = scanGenerationRef.current;

    setScanning(true);
    setScanProgress(null);
    setScanSummary(null);

    try {
      const { extraction, fieldMeta, readable, timedOut } = await scanMedicalDocuments(
        draft.scannedImages,
        {
          signal: controller.signal,
          onProgress: (progress) => {
            if (generation !== scanGenerationRef.current) return;
            setScanProgress(progress);
          },
        }
      );

      if (generation !== scanGenerationRef.current || controller.signal.aborted) return;

      applyMergedExtraction({ data: extraction, fieldMeta });
      const summary = summarizeExtraction(extraction);

      if (timedOut) {
        setScanSummary([copy.onboarding.scanTimeoutNotice]);
      } else if (isExtractionEmpty(extraction)) {
        setScanSummary([readable ? copy.onboarding.scanEmptyNotice : copy.onboarding.scanUnreadableNotice]);
      } else {
        setScanSummary(summary.length > 0 ? summary : [copy.onboarding.scanEmptyNotice]);
      }

      goToNextStep();
    } catch (error) {
      if (generation !== scanGenerationRef.current) return;
      if (error instanceof DOMException && error.name === 'AbortError') return;

      const message = userFacingScanError(error);
      setScanSummary([message]);
      Alert.alert('Could not read documents', message);
    } finally {
      if (generation === scanGenerationRef.current) {
        setScanning(false);
        setScanProgress(null);
      }
    }
  };

  const handleRemovePhoto = (uri: string) => {
    confirmRemovePhoto(() => {
      removeScannedImage(uri);
      if (draft.scannedImages.length <= 1) setScanSummary(null);
    });
  };

  const handleOpenAddPhotos = () => {
    if (Platform.OS === 'web') {
      setPhotoSourceOpen(true);
      return;
    }
    showAddPhotoOptions(
      () => void handleTakePhoto(),
      () => void handlePickFromLibrary()
    );
  };

  const handlePhotoSource = (source: 'camera' | 'gallery') => {
    setPhotoSourceOpen(false);
    if (source === 'camera') {
      void handleTakePhoto();
      return;
    }
    void handlePickFromLibrary();
  };

  return (
    <Screen scroll={false} padded={false}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.inner}>
          <OnboardingStep step={3} />

          <View style={styles.heroVisual}>
            <View style={styles.heroRingOuter}>
              <View style={styles.heroRingInner}>
                <ThemedText variant="title" style={styles.heroIcon}>
                  📄
                </ThemedText>
              </View>
            </View>
          </View>

          <OnboardingHeader
            title={copy.onboarding.scanTitle}
            subtitle={copy.onboarding.scanSubtitle}
            subtitleVariant="bodySmall"
          />

          <FlowSteps activeStep={flowStep} />

          <View style={styles.section}>
            <SectionLabel>What you can scan</SectionLabel>
            <View style={styles.docTypes}>
              {DOCUMENT_TYPES.map((type) => (
                <View key={type.label} style={styles.docTypeRow}>
                  <ThemedText variant="caption" style={styles.docTypeIcon}>
                    {type.icon}
                  </ThemedText>
                  <ThemedText variant="caption" style={styles.docTypeLabel}>
                    {type.label}
                  </ThemedText>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <SectionLabel>add photos</SectionLabel>
            <View
              style={[
                styles.addPhotosBox,
                draft.scannedImages.length > 0 && styles.addPhotosBoxFilled,
              ]}
            >
              {draft.scannedImages.length === 0 ? (
                <Pressable
                  onPress={handleOpenAddPhotos}
                  disabled={preparingPhotos}
                  style={({ pressed }) => [
                    styles.addPhotosEmpty,
                    pressed && styles.addPhotosBoxPressed,
                    preparingPhotos && styles.addPhotosBoxDisabled,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Tap to add photos"
                >
                  {preparingPhotos ? (
                    <ActivityIndicator color={colors.accent} size="small" />
                  ) : (
                    <ThemedText variant="subtitle" style={styles.addPhotosText}>
                      tap to add photos
                    </ThemedText>
                  )}
                </Pressable>
              ) : (
                <>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.previewRow}
                  >
                    {draft.scannedImages.map((uri) => (
                      <View key={uri} style={styles.previewWrap}>
                        <Image source={{ uri }} style={styles.preview} />
                        <Pressable
                          onPress={() => handleRemovePhoto(uri)}
                          style={styles.removeBadge}
                          accessibilityRole="button"
                          accessibilityLabel="Remove photo"
                          hitSlop={8}
                        >
                          <ThemedText variant="caption" style={styles.removeBadgeText}>
                            ✕
                          </ThemedText>
                        </Pressable>
                      </View>
                    ))}
                  </ScrollView>
                  <Pressable
                    onPress={handleOpenAddPhotos}
                    disabled={preparingPhotos}
                    style={({ pressed }) => [
                      styles.addMoreButton,
                      pressed && styles.addMoreButtonPressed,
                      preparingPhotos && styles.addPhotosBoxDisabled,
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel="Add more"
                  >
                    {preparingPhotos ? (
                      <ActivityIndicator color={colors.accent} size="small" />
                    ) : (
                      <>
                        <ThemedText variant="subtitle" style={styles.addMoreIcon}>
                          +
                        </ThemedText>
                        <ThemedText variant="bodySmall" style={styles.addMoreText}>
                          add more
                        </ThemedText>
                      </>
                    )}
                  </Pressable>
                </>
              )}
            </View>
            <ThemedText variant="bodySmall" muted style={styles.scanReminder}>
              {copy.onboarding.scanCloudNotice}
            </ThemedText>
          </View>

          <SoftAlert message={photoError ?? ''} visible={Boolean(photoError)} variant="urgent" />

          {scanSummary && (
            <View style={styles.section}>
              <SectionLabel>What we found</SectionLabel>
              <Card variant="accent" style={styles.summaryCard}>
                {scanSummary.map((line) => (
                  <View key={line} style={styles.summaryRow}>
                    <ThemedText variant="bodySmall" style={styles.summaryBullet}>
                      ✓
                    </ThemedText>
                    <ThemedText variant="bodySmall" style={styles.summaryText}>
                      {line}
                    </ThemedText>
                  </View>
                ))}
              </Card>
            </View>
          )}

        </View>
      </ScrollView>

      <View style={styles.footer}>
        {scanning ? (
          <View style={styles.footerLoadingCol} pointerEvents="box-none">
            <View style={styles.footerLoading} pointerEvents="none">
              <ActivityIndicator color={colors.accent} size="small" />
              <ThemedText variant="bodySmall" muted>
                {progressLabel(scanProgress)}
              </ThemedText>
            </View>
            <Pressable
              onPress={handleCancelScan}
              onTouchStart={handleCancelScan}
              style={({ pressed }) => [styles.cancelPressable, pressed && styles.cancelPressed]}
              accessibilityRole="button"
              accessibilityLabel="Cancel scan"
            >
              <ThemedText variant="body" style={styles.cancelText}>
                Cancel
              </ThemedText>
            </Pressable>
          </View>
        ) : (
          <View style={styles.footerActions}>
            <Button
              title="Scan files"
              variant="cta"
              size="lg"
              style={onboardingFieldStyles.cta}
              onPress={() => void handleScanDocuments()}
              disabled={preparingPhotos || draft.scannedImages.length === 0}
            />
            <Pressable
              onPress={goToNextStep}
              style={({ pressed }) => [styles.manualLink, pressed && styles.manualLinkPressed]}
              accessibilityRole="button"
              accessibilityLabel="Fill out manually"
            >
              <ThemedText variant="bodySmall" style={styles.manualLinkText}>
                Fill out manually
              </ThemedText>
            </Pressable>
          </View>
        )}
      </View>

      <AppModal
        visible={photoSourceOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setPhotoSourceOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setPhotoSourceOpen(false)}>
          <Pressable style={styles.modalSheet} onPress={() => {}}>
            <ThemedText variant="subtitle" style={styles.modalTitle}>
              Add photos
            </ThemedText>
            <ThemedText variant="bodySmall" muted style={styles.modalSubtitle}>
              Choose how you would like to add your documents.
            </ThemedText>
            <Pressable
              onPress={() => handlePhotoSource('camera')}
              style={({ pressed }) => [styles.modalOption, pressed && styles.modalOptionPressed]}
            >
              <ThemedText variant="body">Use camera</ThemedText>
            </Pressable>
            <Pressable
              onPress={() => handlePhotoSource('gallery')}
              style={({ pressed }) => [styles.modalOption, pressed && styles.modalOptionPressed]}
            >
              <ThemedText variant="body">Choose from gallery</ThemedText>
            </Pressable>
            <Pressable
              onPress={() => setPhotoSourceOpen(false)}
              style={({ pressed }) => [styles.modalCancel, pressed && styles.modalOptionPressed]}
            >
              <ThemedText variant="body" muted>
                Cancel
              </ThemedText>
            </Pressable>
          </Pressable>
        </Pressable>
      </AppModal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.lg,
  },
  inner: {
    gap: spacing.lg,
    paddingTop: spacing.md,
  },
  heroVisual: {
    alignItems: 'center',
  },
  heroRingOuter: {
    width: 88,
    height: 88,
    borderRadius: radius.full,
    backgroundColor: colors.warmLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroRingInner: {
    width: 64,
    height: 64,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 1,
  },
  heroIcon: {
    fontSize: 30,
    lineHeight: 36,
  },
  sectionLabel: {
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.sm,
  },
  section: {
    gap: 0,
  },
  flowSteps: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  flowStepWrap: {
    flex: 1,
    alignItems: 'center',
  },
  flowStepRow: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  flowStepDot: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flowStepDotActive: {
    backgroundColor: colors.accentLight,
    borderColor: colors.accent,
  },
  flowStepDotComplete: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  flowStepNum: {
    color: colors.textLight,
    fontWeight: '600',
  },
  flowStepNumActive: {
    color: colors.accentDark,
  },
  flowStepCheck: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  flowStepLabel: {
    color: colors.textLight,
    textAlign: 'center',
  },
  flowStepLabelActive: {
    color: colors.text,
    fontWeight: '600',
  },
  flowConnector: {
    position: 'absolute',
    top: 14,
    left: '60%',
    right: '-40%',
    height: 1.5,
    backgroundColor: colors.border,
    zIndex: -1,
  },
  flowConnectorComplete: {
    backgroundColor: colors.accent,
  },
  docTypes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  docTypeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 2,
    backgroundColor: colors.surface,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  docTypeIcon: {
    fontSize: 13,
    lineHeight: 16,
  },
  docTypeLabel: {
    lineHeight: 16,
  },
  addPhotosBox: {
    ...panel,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderStyle: 'dashed',
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  addPhotosBoxFilled: {
    padding: spacing.md,
    gap: spacing.md,
  },
  addPhotosEmpty: {
    flex: 1,
    minHeight: 112,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  addPhotosBoxPressed: {
    opacity: 0.85,
    backgroundColor: colors.accentLight,
  },
  addPhotosBoxDisabled: {
    opacity: 0.5,
  },
  addPhotosText: {
    color: colors.accentDark,
    fontWeight: '600',
  },
  addMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 48,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    backgroundColor: colors.surface,
  },
  addMoreButtonPressed: {
    opacity: 0.85,
    backgroundColor: colors.accentLight,
    borderColor: colors.accent,
  },
  addMoreIcon: {
    color: colors.accentDark,
    fontSize: 22,
    lineHeight: 24,
    fontWeight: '600',
  },
  addMoreText: {
    color: colors.accentDark,
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(61, 56, 50, 0.4)',
    justifyContent: 'flex-end',
    padding: spacing.md,
  },
  modalSheet: {
    backgroundColor: colors.surface,
    ...panel,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalTitle: {
    fontWeight: '600',
    textAlign: 'center',
  },
  modalSubtitle: {
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  modalOption: {
    paddingVertical: spacing.md,
    alignItems: 'center',
    minHeight: 48,
    borderRadius: radius.full,
    borderCurve: 'continuous',
    backgroundColor: colors.surfaceMuted,
  },
  modalOptionPressed: {
    opacity: 0.85,
  },
  modalCancel: {
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  previewRow: {
    gap: spacing.sm,
  },
  previewWrap: {
    position: 'relative',
  },
  preview: {
    width: 96,
    height: 120,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  removeBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: radius.full,
    backgroundColor: colors.text,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 3,
    elevation: 2,
  },
  removeBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
  },
  summaryCard: {
    gap: spacing.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  summaryBullet: {
    color: colors.accentDark,
    fontWeight: '700',
    lineHeight: 20,
  },
  summaryText: {
    flex: 1,
    lineHeight: 20,
  },
  scanReminder: {
    marginTop: spacing.sm,
    lineHeight: 20,
  },
  footer: {
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  footerActions: {
    gap: spacing.sm,
    alignItems: 'stretch',
  },
  manualLink: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  manualLinkPressed: {
    opacity: 0.75,
  },
  manualLinkText: {
    color: colors.accent,
    fontWeight: '600',
  },
  footerLoadingCol: {
    gap: spacing.sm,
    alignItems: 'stretch',
    zIndex: 10,
  },
  footerLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  cancelPressable: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderCurve: 'continuous',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cancelPressed: {
    opacity: 0.75,
  },
  cancelText: {
    color: colors.accent,
    fontWeight: '600',
  },
});
