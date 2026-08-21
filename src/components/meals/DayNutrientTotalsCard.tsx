import { StyleSheet, View } from 'react-native';

import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, spacing } from '@/src/constants/design';
import { formatNutrientLine, type DayNutrientTotals } from '@/src/features/meals/nutrient-analysis';
import {
  MACRO_IDS,
  TIER1_MICRO_IDS,
  getTrimesterHeroMicro,
} from '@/src/features/meals/nutrient-reference';
import type { Trimester } from '@/src/types';

interface DayNutrientTotalsCardProps {
  totals: DayNutrientTotals;
  trimester: Trimester;
}

export function DayNutrientTotalsCard({ totals, trimester }: DayNutrientTotalsCardProps) {
  const heroId = getTrimesterHeroMicro(trimester);
  const heroIds = ['iron', heroId] as const;

  const macros = MACRO_IDS.map((id) => totals[id]).filter((n): n is NonNullable<typeof n> => n != null);
  const heroMicros = heroIds.map((id) => totals[id]).filter((n): n is NonNullable<typeof n> => n != null);
  const otherMicros = TIER1_MICRO_IDS.filter((id) => !heroIds.includes(id as (typeof heroIds)[number]))
    .map((id) => totals[id])
    .filter((n): n is NonNullable<typeof n> => n != null);

  const hasContent = macros.length > 0 || heroMicros.length > 0 || otherMicros.length > 0;
  if (!hasContent) return null;

  return (
    <Card variant="muted" style={styles.card}>
      <ThemedText variant="subtitle" style={styles.title}>
        Day totals
      </ThemedText>
      <ThemedText variant="caption" muted>
        Amounts inferred from your logs — no targets, just what we picked up.
      </ThemedText>

      {macros.length > 0 ? (
        <View style={styles.section}>
          <ThemedText variant="caption" muted style={styles.sectionLabel}>
            Macros
          </ThemedText>
          <ThemedText variant="bodySmall">
            {macros.map(formatNutrientLine).join(' · ')}
          </ThemedText>
        </View>
      ) : null}

      {heroMicros.length > 0 ? (
        <View style={styles.section}>
          <ThemedText variant="caption" muted style={styles.sectionLabel}>
            Priority nutrients
          </ThemedText>
          <ThemedText variant="bodySmall">
            {heroMicros.map(formatNutrientLine).join(' · ')}
          </ThemedText>
        </View>
      ) : null}

      {otherMicros.length > 0 ? (
        <View style={styles.section}>
          <ThemedText variant="caption" muted style={styles.sectionLabel}>
            Also logged
          </ThemedText>
          <ThemedText variant="bodySmall" muted>
            {otherMicros.map(formatNutrientLine).join(' · ')}
          </ThemedText>
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
  title: {
    letterSpacing: -0.2,
  },
  section: {
    gap: spacing.xs,
    paddingTop: spacing.xs,
  },
  sectionLabel: {
    fontWeight: '500',
  },
});
