import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/src/components/ui/ThemedText';
import { spacing } from '@/src/constants/design';

interface OnboardingHeaderProps {
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  subtitleVariant?: 'body' | 'bodySmall';
}

export function OnboardingHeader({
  title,
  subtitle,
  align = 'left',
  subtitleVariant = 'body',
}: OnboardingHeaderProps) {
  return (
    <View style={[styles.header, align === 'center' && styles.centered]}>
      <ThemedText variant="hero" style={[styles.title, align === 'center' && styles.titleCentered]}>
        {title}
      </ThemedText>
      {subtitle ? (
        <ThemedText
          variant={subtitleVariant}
          muted
          style={[
            styles.subtitle,
            subtitleVariant === 'bodySmall' && styles.subtitleSmall,
            align === 'center' && styles.subtitleCentered,
          ]}
        >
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
  subtitleSmall: {
    lineHeight: 20,
  },
  subtitleCentered: {
    textAlign: 'center',
  },
});
