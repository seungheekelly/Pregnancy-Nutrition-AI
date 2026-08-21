import { StyleSheet, type StyleProp, type TextStyle } from 'react-native';

import { ThemedText } from '@/src/components/ui/ThemedText';
import { fonts } from '@/src/constants/design';

interface MealsSectionHeadingProps {
  children: string;
  style?: StyleProp<TextStyle>;
}

/** Shared section title for the meals tab (e.g. Nutrients today, Today's meals). */
export function MealsSectionHeading({ children, style }: MealsSectionHeadingProps) {
  return (
    <ThemedText variant="body" style={[styles.heading, style]}>
      {children}
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  heading: {
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.3,
    fontFamily: fonts.bodyBold,
    fontWeight: '700',
  },
});
