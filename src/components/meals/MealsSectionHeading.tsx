import { type StyleProp, type TextStyle } from 'react-native';

import { ThemedText } from '@/src/components/ui/ThemedText';

interface MealsSectionHeadingProps {
  children: string;
  style?: StyleProp<TextStyle>;
}

/** Shared section title for the meals tab (e.g. Nutrients today, Today's meals). */
export function MealsSectionHeading({ children, style }: MealsSectionHeadingProps) {
  return (
    <ThemedText variant="subtitle" style={style}>
      {children}
    </ThemedText>
  );
}
