import { Pressable, StyleSheet, Text, TextStyle, ViewStyle, type PressableProps } from 'react-native';

import { colors, fonts, radius, spacing, typography } from '@/src/constants/design';

interface ButtonProps extends Omit<PressableProps, 'style'> {
  title: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'cta' | 'soft';
  size?: 'md' | 'lg';
  style?: ViewStyle;
  titleStyle?: TextStyle;
}

export function Button({ title, variant = 'primary', size = 'md', style, titleStyle, disabled, ...props }: ButtonProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.base,
        size === 'lg' && styles.lg,
        variant === 'primary' && styles.primary,
        variant === 'secondary' && styles.secondary,
        variant === 'ghost' && styles.ghost,
        variant === 'cta' && styles.cta,
        variant === 'soft' && styles.soft,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
      disabled={disabled}
      {...props}
    >
      <Text
        style={[
          styles.text,
          variant === 'primary' && styles.textPrimary,
          variant === 'secondary' && styles.textSecondary,
          variant === 'ghost' && styles.textGhost,
          variant === 'cta' && styles.textCta,
          variant === 'soft' && styles.textSoft,
          titleStyle,
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lg: {
    paddingHorizontal: spacing.xl,
  },
  primary: {
    backgroundColor: colors.cta,
  },
  secondary: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  soft: {
    backgroundColor: colors.accentLight,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  ghost: {
    backgroundColor: 'transparent',
    minHeight: undefined,
    paddingVertical: spacing.sm,
  },
  cta: {
    backgroundColor: colors.cta,
  },
  pressed: {
    opacity: 0.88,
  },
  disabled: {
    opacity: 0.45,
  },
  text: {
    ...typography.body,
    fontFamily: fonts.body,
    fontWeight: '400',
  },
  textPrimary: {
    color: colors.ctaText,
  },
  textSecondary: {
    color: colors.text,
  },
  textSoft: {
    color: colors.accentDark,
  },
  textGhost: {
    color: colors.text,
    textDecorationLine: 'underline',
    textDecorationColor: colors.text,
    textDecorationStyle: 'solid',
    borderBottomWidth: 1,
    borderBottomColor: colors.text,
  },
  textCta: {
    color: colors.ctaText,
  },
});
