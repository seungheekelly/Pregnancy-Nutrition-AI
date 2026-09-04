import { type ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { FullWindowOverlay } from 'react-native-screens';

import { AppModal } from '@/src/components/ui/AppModal';
import { OverlayPortalHost } from '@/src/components/ui/OverlayPortal';
import { useCameraNavStore } from '@/src/features/meals/camera-nav';

/**
 * iOS uses FullWindowOverlay so the sheet is not fighting a UIKit modal
 * presentation — that hitch is what made the slide feel rocky in Simulator.
 * Web still uses AppModal so the sheet stays inside the phone preview frame.
 */
export function LogSheetHost({
  visible,
  presented,
  onRequestClose,
  children,
}: {
  visible: boolean;
  presented: boolean;
  onRequestClose: () => void;
  children: ReactNode;
}) {
  const libraryPickerOpen = useCameraNavStore((s) => s.libraryPickerOpen);
  const overlay = <OverlayPortalHost>{children}</OverlayPortalHost>;

  if (Platform.OS === 'web') {
    return (
      <AppModal visible={visible} transparent animationType="fade" onRequestClose={onRequestClose}>
        {overlay}
      </AppModal>
    );
  }

  if (Platform.OS === 'ios') {
    if (!presented || libraryPickerOpen) return null;
    return (
      <FullWindowOverlay>
        <View style={styles.fill}>{overlay}</View>
      </FullWindowOverlay>
    );
  }

  return (
    <AppModal visible={presented} transparent animationType="none" onRequestClose={onRequestClose}>
      {overlay}
    </AppModal>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
});
