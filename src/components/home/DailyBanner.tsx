import { StyleSheet, View } from 'react-native';

import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, palette, radius, shadows, spacing } from '@/src/constants/design';
import type { DailyBannerContent } from '@/src/features/home/daily-banner';

interface DailyBannerProps {
  content: DailyBannerContent;
}

export function DailyBanner({ content }: DailyBannerProps) {
  return (
    <Card variant="hero" style={styles.card}>
      <View style={styles.decorOrb} />
      <ThemedText variant="subtitle" style={styles.headline}>
        {content.headline}
      </ThemedText>
      <View style={styles.suggestionRow}>
        <View style={styles.dot} />
        <ThemedText variant="bodySmall" style={styles.suggestion}>
          {content.suggestion}
        </ThemedText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    overflow: 'hidden',
    ...shadows.soft,
  },
  decorOrb: {
    position: 'absolute',
    top: -24,
    right: -16,
    width: 88,
    height: 88,
    borderRadius: radius.full,
    backgroundColor: 'rgba(199, 167, 142, 0.35)',
  },
  headline: {
    lineHeight: 26,
    color: colors.text,
    maxWidth: '88%',
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radius.full,
    backgroundColor: palette.taupe,
    marginTop: 7,
  },
  suggestion: {
    flex: 1,
    color: colors.textMuted,
    lineHeight: 20,
  },
});
