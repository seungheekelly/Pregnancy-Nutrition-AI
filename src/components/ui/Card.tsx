import { Pressable, StyleSheet, View, type ViewProps } from 'react-native';
import { colors, radius, spacing } from '@/src/constants/design';

interface CardProps extends ViewProps {
  onPress?: () => void;
  variant?: 'default' | 'muted' | 'accent';
}

export function Card({ children, onPress, variant = 'default', style, ...props }: CardProps) {
  const content = (
    <View
      style={[
        styles.card,
        variant === 'muted' && styles.muted,
        variant === 'accent' && styles.accent,
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => pressed && styles.pressed}>
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  muted: {
    backgroundColor: colors.surfaceMuted,
  },
  accent: {
    backgroundColor: colors.accentLight,
    borderColor: colors.accent,
  },
  pressed: {
    opacity: 0.92,
  },
});
