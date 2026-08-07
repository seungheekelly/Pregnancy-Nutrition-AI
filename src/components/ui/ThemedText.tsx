import { StyleSheet, Text, type TextProps } from 'react-native';
import { colors, fonts, typography } from '@/src/constants/design';

interface ThemedTextProps extends TextProps {
  variant?: 'hero' | 'title' | 'subtitle' | 'body' | 'bodySmall' | 'caption';
  muted?: boolean;
}

export function ThemedText({ variant = 'body', muted, style, ...props }: ThemedTextProps) {
  return (
    <Text
      style={[
        styles.base,
        typography[variant],
        styles.font,
        muted && styles.muted,
        style,
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    color: colors.text,
  },
  font: {
    fontFamily: fonts.body,
  },
  muted: {
    color: colors.textMuted,
  },
});
