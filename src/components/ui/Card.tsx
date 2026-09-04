import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, View, type ViewProps } from 'react-native';

import { NativeLiquidGlass } from '@/src/components/ui/native-liquid-glass';
import { colors, gradients, panel, radius, shadows, spacing } from '@/src/constants/design';

interface CardProps extends ViewProps {
  onPress?: () => void;
  variant?: 'default' | 'muted' | 'accent' | 'hero' | 'glass';
}

export function Card({ children, onPress, variant = 'default', style, ...props }: CardProps) {
  const inner =
    variant === 'hero' ? (
      <LinearGradient colors={[...gradients.hero]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.card, styles.hero, style]}>
        {children}
      </LinearGradient>
    ) : (
      <View
        style={[
          styles.card,
          variant === 'muted' && styles.muted,
          variant === 'accent' && styles.accent,
          variant === 'glass' && styles.glass,
          style,
        ]}
        {...(onPress ? undefined : props)}
      >
        {variant === 'glass' ? (
          <NativeLiquidGlass
            tone="frost"
            cornerRadius={radius.xl}
            padded={false}
            style={styles.glassFill}
            contentStyle={styles.glassFillInner}
          />
        ) : null}
        {children}
      </View>
    );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}
        accessibilityRole="button"
        {...props}
      >
        {inner}
      </Pressable>
    );
  }

  return inner;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    ...panel,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
    overflow: 'hidden',
    ...shadows.card,
  },
  hero: {
    borderColor: 'rgba(244, 216, 225, 0.6)',
    padding: spacing.lg,
  },
  muted: {
    backgroundColor: colors.surfaceWarm,
    borderColor: colors.border,
  },
  accent: {
    backgroundColor: colors.surfaceBlush,
    borderColor: colors.borderLight,
  },
  glass: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
  },
  glassFill: {
    ...StyleSheet.absoluteFillObject,
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
    pointerEvents: 'none',
  },
  glassFillInner: {
    flex: 1,
  },
  pressable: {
    ...panel,
  },
  pressed: {
    opacity: 0.94,
    transform: [{ scale: 0.995 }],
  },
});
