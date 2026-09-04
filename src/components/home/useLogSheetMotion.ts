import { useEffect, useLayoutEffect, useState } from 'react';
import { useWindowDimensions } from 'react-native';
import { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

/** 10pt gap plus 10pt shorter sheet than the previous 44+10 layout. */
export const LOG_SHEET_TOP_OFFSET = 20;

export const LOG_SHEET_ENTER_MS = 360;
export const LOG_SHEET_EXIT_MS = 260;

/** Standard decelerate — slides to rest with no overshoot or bounce. */
const slideInEasing = Easing.bezier(0.4, 0, 0.2, 1);
const slideOutEasing = Easing.bezier(0.4, 0, 1, 1);

/**
 * Drives the sheet slide from a shared value instead of Reanimated's
 * entering/exiting presets: inside FullWindowOverlay those layout animations
 * can freeze part-way, leaving the sheet short of its measured position.
 * Also keeps the overlay mounted until the close slide finishes.
 */
export function useLogSheetMotion(visible: boolean) {
  const [presented, setPresented] = useState(visible);
  const { height } = useWindowDimensions();
  const progress = useSharedValue(visible ? 1 : 0);

  useLayoutEffect(() => {
    if (visible) setPresented(true);
  }, [visible]);

  useEffect(() => {
    if (visible) {
      if (!presented) return;
      let inner = 0;
      const outer = requestAnimationFrame(() => {
        inner = requestAnimationFrame(() => {
          progress.value = withTiming(1, { duration: LOG_SHEET_ENTER_MS, easing: slideInEasing });
        });
      });
      return () => {
        cancelAnimationFrame(outer);
        cancelAnimationFrame(inner);
      };
    }

    if (!presented) return;
    progress.value = withTiming(0, { duration: LOG_SHEET_EXIT_MS, easing: slideOutEasing });
    const hide = setTimeout(() => setPresented(false), LOG_SHEET_EXIT_MS);
    return () => clearTimeout(hide);
  }, [progress, visible, presented]);

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - progress.value) * height }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
  }));

  return { presented, sheetStyle, backdropStyle };
}
