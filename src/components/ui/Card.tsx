import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, View, type ViewProps } from 'react-native';

import { colors, gradients, radius, shadows, spacing } from '@/src/constants/design';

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
        {children}
      </View>
    );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => pressed && styles.pressed}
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
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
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
    backgroundColor: colors.glass,
    borderColor: colors.glassBorder,
  },
  pressed: {
    opacity: 0.94,
    transform: [{ scale: 0.995 }],
  },
});
