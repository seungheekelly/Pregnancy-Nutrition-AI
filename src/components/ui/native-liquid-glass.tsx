import { BlurView } from 'expo-blur';
import { GlassView } from 'expo-glass-effect';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { canUseAppleLiquidGlass } from '@/src/components/ui/native-glass';
import { glassRadius, glassShadows, spacing } from '@/src/constants/design-glass';

export type GlassTone = 'light' | 'frost' | 'tinted' | 'dark';

type NativeLiquidGlassProps = {
  children?: React.ReactNode;
  tone?: GlassTone;
  cornerRadius?: number;
  padded?: boolean;
  showRim?: boolean;
  tintColor?: string;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
};

const TINT: Record<GlassTone, string> = {
  light: 'rgba(255, 233, 240, 0.28)',
  frost: 'rgba(255, 255, 255, 0.36)',
  tinted: 'rgba(248, 178, 216, 0.34)',
  dark: 'rgba(47, 47, 47, 0.48)',
};

const BLUR_TINT = {
  light: 'light',
  frost: 'extraLight',
  tinted: 'light',
  dark: 'dark',
} as const satisfies Record<GlassTone, 'light' | 'dark' | 'extraLight'>;

/**
 * Real see-through glass: Apple UIGlassEffect on iOS 26+,
 * UIBlurEffect otherwise. Samples whatever is behind the panel.
 */
export function NativeLiquidGlass({
  children,
  tone = 'light',
  cornerRadius,
  padded = true,
  showRim = false,
  tintColor,
  style,
  contentStyle,
}: NativeLiquidGlassProps) {
  const flat = StyleSheet.flatten(style) ?? {};
  const radius =
    (typeof flat.borderRadius === 'number' ? flat.borderRadius : undefined) ??
    cornerRadius ??
    glassRadius.panel;
  const apple = canUseAppleLiquidGlass();
  const dark = tone === 'dark';
  const sized =
    typeof flat.height === 'number' || typeof flat.width === 'number'
      ? {
          width: '100%' as const,
          ...(typeof flat.height === 'number' ? { height: flat.height } : null),
        }
      : { width: '100%' as const };
  const body = (
    <>
      {showRim ? (
        <View
          pointerEvents="none"
          style={[styles.rim, { borderRadius: radius }, dark && styles.rimDark]}
        />
      ) : null}
      <View pointerEvents="box-none" style={[padded ? styles.content : null, contentStyle]}>
        {children}
      </View>
    </>
  );

  return (
    <View
      collapsable={false}
      style={[styles.shadow, dark ? glassShadows.float : glassShadows.panel, style]}
    >
      {apple ? (
        <GlassView
          glassEffectStyle={tone === 'light' || tone === 'tinted' ? 'clear' : 'regular'}
          tintColor={tintColor ?? TINT[tone]}
          colorScheme={dark ? 'dark' : 'light'}
          isInteractive
          style={[{ borderRadius: radius }, sized]}
        >
          {body}
        </GlassView>
      ) : (
        <View style={[styles.clip, { borderRadius: radius }, sized]}>
          <BlurView
            intensity={dark ? 52 : 36}
            tint={BLUR_TINT[tone]}
            style={StyleSheet.absoluteFill}
          />
          {body}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    backgroundColor: 'transparent',
  },
  clip: {
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  rim: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 1.25,
    borderColor: 'rgba(255, 233, 240, 0.72)',
  },
  rimDark: {
    borderColor: 'rgba(255, 233, 240, 0.38)',
  },
  content: {
    padding: spacing.lg,
  },
});
