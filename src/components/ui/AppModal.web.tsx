import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';

import { APP_MODAL_HOST_ID, type AppModalProps } from '@/src/components/layout/modal-host';

function findModalHost(): Element | null {
  if (typeof document === 'undefined') return null;
  return document.getElementById(APP_MODAL_HOST_ID);
}

/**
 * Renders inside the phone preview frame instead of the browser window.
 * RN `Modal` on web portals to `document.body`, which makes sheets full desktop width.
 */
export function AppModal({
  visible,
  animationType = 'none',
  onRequestClose,
  children,
}: AppModalProps) {
  const [host, setHost] = useState<Element | null>(null);

  useEffect(() => {
    const node = findModalHost();
    if (node) {
      setHost(node);
      return;
    }
    const raf = requestAnimationFrame(() => setHost(findModalHost()));
    return () => cancelAnimationFrame(raf);
  }, [visible]);

  useEffect(() => {
    if (!visible || !onRequestClose) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onRequestClose({} as never);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visible, onRequestClose]);

  if (!visible || host == null) return null;

  return createPortal(
    <Animated.View
      entering={webEntering(animationType)}
      exiting={webExiting(animationType)}
      style={styles.layer}
      accessibilityViewIsModal
    >
      {children}
    </Animated.View>,
    host
  );
}

function webEntering(animationType: AppModalProps['animationType']) {
  if (animationType === 'slide') return SlideInDown.duration(320);
  if (animationType === 'fade') return FadeIn.duration(200);
  return undefined;
}

function webExiting(animationType: AppModalProps['animationType']) {
  if (animationType === 'slide') return SlideOutDown.duration(240);
  if (animationType === 'fade') return FadeOut.duration(160);
  return undefined;
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFill,
    pointerEvents: 'auto',
  },
});
