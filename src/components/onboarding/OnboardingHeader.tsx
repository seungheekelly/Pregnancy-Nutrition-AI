import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/src/components/ui/ThemedText';
import { spacing } from '@/src/constants/design';

interface OnboardingHeaderProps {
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
}

export function OnboardingHeader({ title, subtitle, align = 'left' }: OnboardingHeaderProps) {
  return (
    <View style={[styles.header, align === 'center' && styles.centered]}>
      <ThemedText variant="hero" style={[styles.title, align === 'center' && styles.titleCentered]}>
        {title}
      </ThemedText>
      {subtitle ? (
        <ThemedText variant="body" muted style={[styles.subtitle, align === 'center' && styles.subtitleCentered]}>
          {subtitle}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.sm,
  },
  centered: {
    alignItems: 'center',
  },
  title: {
    letterSpacing: -0.5,
  },
  titleCentered: {
    textAlign: 'center',
  },
  subtitle: {
    lineHeight: 24,
    maxWidth: 340,
  },
  subtitleCentered: {
    textAlign: 'center',
  },
});
