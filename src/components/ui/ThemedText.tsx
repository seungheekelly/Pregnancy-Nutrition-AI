import { StyleSheet, Text, type TextProps } from 'react-native';
import { colors, typography } from '@/src/constants/design';

interface ThemedTextProps extends TextProps {
  variant?: 'hero' | 'title' | 'subtitle' | 'body' | 'bodySmall' | 'caption' | 'label' | 'labelMd' | 'labelCaps' | 'sectionLabel';
  muted?: boolean;
}

export function ThemedText({ variant = 'body', muted, style, ...props }: ThemedTextProps) {
  return (
    <Text
      style={[
        styles.base,
        typography[variant],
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
  muted: {
    color: colors.textMuted,
  },
});
