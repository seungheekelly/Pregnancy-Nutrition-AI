import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, spacing } from '@/src/constants/design';
import type { DailyBannerContent } from '@/src/features/home/daily-banner';

interface DailyBannerProps {
  content: DailyBannerContent;
}

export function DailyBanner({ content }: DailyBannerProps) {
  return (
    <View style={styles.message}>
      <ThemedText variant="body" numberOfLines={2} style={styles.headline}>
        {'\u201C'}
        {content.headline}
        {'\u201D'}
      </ThemedText>
      <ThemedText variant="bodySmall" numberOfLines={2} style={styles.suggestion}>
        {content.suggestion}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  message: {
    alignSelf: 'stretch',
    width: '100%',
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  headline: {
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: -0.2,
    textAlign: 'center',
  },
  suggestion: {
    color: colors.textMuted,
    lineHeight: 18,
    textAlign: 'center',
  },
});
