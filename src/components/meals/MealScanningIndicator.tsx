import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { palette, radius, spacing } from '@/src/constants/design';

const FRAME = 112;
const SCAN_TRAVEL = FRAME - 28;

export function MealScanningIndicator({
  label = copy.logging.holdStill,
}: {
  label?: string;
}) {
  const scanY = useSharedValue(0);
  const pulse = useSharedValue(1);

  useEffect(() => {
    scanY.value = withRepeat(
      withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.quad) }),
      -1,
      true
    );
    pulse.value = withRepeat(
      withTiming(0.55, { duration: 900, easing: Easing.inOut(Easing.quad) }),
      -1,
      true
    );
  }, [pulse, scanY]);

  const scanLineStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: scanY.value * SCAN_TRAVEL }],
    opacity: 0.85 + pulse.value * 0.15,
  }));

  const iconStyle = useAnimatedStyle(() => ({
    opacity: 0.55 + pulse.value * 0.45,
    transform: [{ scale: 0.94 + pulse.value * 0.06 }],
  }));

  return (
    <View style={styles.wrap} pointerEvents="none" accessibilityLabel={label}>
      <View style={styles.frame}>
        <View style={[styles.corner, styles.cornerTL]} />
        <View style={[styles.corner, styles.cornerTR]} />
        <View style={[styles.corner, styles.cornerBL]} />
        <View style={[styles.corner, styles.cornerBR]} />

        <Animated.View style={[styles.iconWrap, iconStyle]}>
          <SymbolView
            name={{ ios: 'viewfinder', android: 'center_focus_strong', web: 'center_focus_strong' }}
            size={36}
            tintColor={palette.cream}
          />
        </Animated.View>

        <Animated.View style={[styles.scanLine, scanLineStyle]} />
      </View>

      <ThemedText variant="bodySmall" style={styles.label}>
        {label}
      </ThemedText>
    </View>
  );
}

const CORNER = 18;
const CORNER_W = 2.5;

const styles = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    backgroundColor: 'rgba(20, 16, 14, 0.28)',
  },
  frame: {
    width: FRAME,
    height: FRAME,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.xl,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(20, 16, 14, 0.35)',
    overflow: 'hidden',
  },
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanLine: {
    position: 'absolute',
    top: 12,
    left: 14,
    right: 14,
    height: 2,
    borderRadius: 1,
    backgroundColor: palette.cream,
    shadowColor: palette.cream,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 6,
  },
  label: {
    color: palette.cream,
    backgroundColor: 'rgba(20, 16, 14, 0.55)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  corner: {
    position: 'absolute',
    width: CORNER,
    height: CORNER,
    borderColor: palette.cream,
  },
  cornerTL: {
    top: 8,
    left: 8,
    borderTopWidth: CORNER_W,
    borderLeftWidth: CORNER_W,
    borderTopLeftRadius: 6,
  },
  cornerTR: {
    top: 8,
    right: 8,
    borderTopWidth: CORNER_W,
    borderRightWidth: CORNER_W,
    borderTopRightRadius: 6,
  },
  cornerBL: {
    bottom: 8,
    left: 8,
    borderBottomWidth: CORNER_W,
    borderLeftWidth: CORNER_W,
    borderBottomLeftRadius: 6,
  },
  cornerBR: {
    bottom: 8,
    right: 8,
    borderBottomWidth: CORNER_W,
    borderRightWidth: CORNER_W,
    borderBottomRightRadius: 6,
  },
});
