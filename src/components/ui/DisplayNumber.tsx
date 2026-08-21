import { StyleSheet, Text, View, type TextProps, type TextStyle } from 'react-native';

import { colors, fonts } from '@/src/constants/design';

type DisplayNumberVariant = 'sm' | 'md' | 'lg' | 'hero';

interface DisplayNumberProps extends Omit<TextProps, 'children'> {
  /** Numeric value only — digits, commas, decimals, slashes (e.g. "1,842", "24", "12/400"). */
  value: string | number;
  variant?: DisplayNumberVariant;
  muted?: boolean;
  color?: string;
  /** Unit or symbol rendered in body font (e.g. "g", "kcal", "mg"). */
  suffix?: string;
  /** Render suffix in display font (Huninn) to match the number. */
  suffixUsesDisplayFont?: boolean;
  style?: TextStyle;
}

const variantStyles: Record<DisplayNumberVariant, TextStyle> = {
  sm: { fontSize: 13, lineHeight: 16, letterSpacing: 0 },
  md: { fontSize: 15, lineHeight: 18, letterSpacing: -0.2 },
  lg: { fontSize: 24, lineHeight: 28, letterSpacing: -0.4 },
  hero: { fontSize: 36, lineHeight: 40, letterSpacing: -0.8 },
};

const suffixVariantStyles: Record<DisplayNumberVariant, TextStyle> = {
  sm: { fontSize: 11, lineHeight: 14 },
  md: { fontSize: 13, lineHeight: 16 },
  lg: { fontSize: 14, lineHeight: 18 },
  hero: { fontSize: 13, lineHeight: 16 },
};

/**
 * Standalone numeric display — use Huninn for numbers shown on their own
 * (stats, ring values, date numbers, week chips). Do not use inside sentences.
 */
export function DisplayNumber({
  value,
  variant = 'md',
  muted,
  color = colors.text,
  suffix,
  suffixUsesDisplayFont = false,
  style,
  ...props
}: DisplayNumberProps) {
  const displayValue = typeof value === 'number' ? String(value) : value;
  const textColor = muted ? colors.textMuted : color;

  if (!suffix) {
    return (
      <Text
        style={[
          styles.number,
          variantStyles[variant],
          { color: textColor },
          style,
        ]}
        {...props}
      >
        {displayValue}
      </Text>
    );
  }

  return (
    <View style={styles.row}>
      <Text
        style={[
          styles.number,
          variantStyles[variant],
          { color: textColor },
          style,
        ]}
        {...props}
      >
        {displayValue}
      </Text>
      <Text
        style={[
          suffixUsesDisplayFont ? styles.number : styles.suffix,
          suffixUsesDisplayFont ? variantStyles[variant] : suffixVariantStyles[variant],
          { color: textColor },
        ]}
      >
        {suffix}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  number: {
    fontFamily: fonts.display,
    fontVariant: ['tabular-nums'],
  },
  suffix: {
    fontFamily: fonts.body,
    fontWeight: '400',
  },
});
