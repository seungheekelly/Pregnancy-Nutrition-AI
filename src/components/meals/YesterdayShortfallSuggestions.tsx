import { StyleSheet, View } from 'react-native';

import { Card } from '@/src/components/ui/Card';
import { CitationSources } from '@/src/components/ui/CitationSources';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, spacing } from '@/src/constants/design';
import type { YesterdayShortfallResult } from '@/src/features/meals/nutrient-analysis';

interface YesterdayShortfallSuggestionsProps {
  result: YesterdayShortfallResult;
}

export function YesterdayShortfallSuggestions({ result }: YesterdayShortfallSuggestionsProps) {
  return (
    <View style={styles.wrap}>
      <ThemedText variant="subtitle" style={styles.title}>
        Ideas for today
      </ThemedText>
      <ThemedText variant="bodySmall" muted style={styles.headline}>
        {result.headline}
      </ThemedText>

      <View style={styles.list}>
        {result.suggestions.map((suggestion) => (
          <Card key={suggestion.title} variant="glass" style={styles.suggestionCard}>
            <View style={styles.typeRow}>
              <ThemedText variant="labelCaps" style={styles.typeBadge}>
                {suggestion.type === 'snack' ? 'Snack' : 'Meal'}
              </ThemedText>
            </View>
            <ThemedText variant="subtitle" style={styles.suggestionTitle}>
              {suggestion.title}
            </ThemedText>
            <ThemedText variant="bodySmall" muted>
              {suggestion.description}
            </ThemedText>
            <ThemedText variant="caption" style={styles.highlights}>
              {suggestion.highlights.join(' · ')}
            </ThemedText>
            <ThemedText variant="bodySmall" style={styles.why}>
              {suggestion.plainLanguageWhy}
            </ThemedText>
            <CitationSources citationIds={suggestion.citationIds} compact />
          </Card>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  title: {
    letterSpacing: -0.2,
  },
  headline: {
    lineHeight: 20,
  },
  list: {
    gap: spacing.sm,
  },
  suggestionCard: {
    gap: spacing.xs,
  },
  typeRow: {
    flexDirection: 'row',
  },
  typeBadge: {
    color: colors.accent,
    letterSpacing: 0.4,
  },
  suggestionTitle: {
    letterSpacing: -0.2,
  },
  highlights: {
    color: colors.textMuted,
    fontWeight: '500',
    paddingTop: spacing.xs,
  },
  why: {
    color: colors.text,
    paddingTop: spacing.xs,
  },
});
