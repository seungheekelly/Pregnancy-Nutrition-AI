import type { ReactNode } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';

import { APP_MODAL_HOST_ID } from '@/src/components/layout/modal-host';
import { useCameraNavStore } from '@/src/features/meals/camera-nav';

/** iPhone 15 logical size — web desktop preview only */
const PHONE_WIDTH = 390;
const PHONE_HEIGHT = 844;
const DESKTOP_PREVIEW_MIN_WIDTH = 768;

interface MobilePreviewFrameProps {
  children: ReactNode;
}

export function MobilePreviewFrame({ children }: MobilePreviewFrameProps) {
  const { width } = useWindowDimensions();

  if (Platform.OS !== 'web') {
    return <>{children}</>;
  }

  const isDesktopPreview = width >= DESKTOP_PREVIEW_MIN_WIDTH;

  if (!isDesktopPreview) {
    return (
      <View style={styles.mobileWeb}>
        {children}
        <ModalHostLayer />
      </View>
    );
  }

  return (
    <View style={styles.desktop}>
      <View nativeID="preview-phone" style={styles.phone}>
        <View style={styles.notch} />
        <View style={styles.screen}>
          {children}
          <ModalHostLayer />
        </View>
      </View>
    </View>
  );
}

function ModalHostLayer() {
  const libraryPickerOpen = useCameraNavStore((s) => s.libraryPickerOpen);
  if (libraryPickerOpen) return null;

  return (
    <div
      id={APP_MODAL_HOST_ID}
      style={{
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: 400,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    />
  );
}

const styles = StyleSheet.create({
  mobileWeb: {
    flex: 1,
    width: '100%',
    minHeight: '100vh' as unknown as number,
    backgroundColor: 'transparent',
  },
  desktop: {
    flex: 1,
    minHeight: '100vh' as unknown as number,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D4CFC7',
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
  phone: {
    width: PHONE_WIDTH,
    height: PHONE_HEIGHT,
    maxHeight: '90vh' as unknown as number,
    borderRadius: 44,
    overflow: 'hidden',
    backgroundColor: 'transparent',
    borderWidth: 10,
    borderColor: '#2C2C2E',
    boxShadow: '0 32px 64px rgba(0, 0, 0, 0.28)',
  },
  notch: {
    position: 'absolute',
    top: 0,
    alignSelf: 'center',
    width: 120,
    height: 28,
    backgroundColor: '#2C2C2E',
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    zIndex: 10,
    pointerEvents: 'none',
  },
  screen: {
    flex: 1,
    width: '100%',
    overflow: 'hidden',
  },
});
