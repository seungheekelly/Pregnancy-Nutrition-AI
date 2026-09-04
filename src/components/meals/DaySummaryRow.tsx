import { StyleSheet, View } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { Card } from '@/src/components/ui/Card';
import { DisplayNumber } from '@/src/components/ui/DisplayNumber';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, spacing } from '@/src/constants/design';
import { formatNutrientLine } from '@/src/features/meals/nutrient-analysis';
import type { NutrientAmount } from '@/src/features/meals/nutrient-analysis';

interface DaySummaryRowProps {
  mealCount: number;
  loggedNutrients: NutrientAmount[];
}

export function DaySummaryRow({ mealCount, loggedNutrients }: DaySummaryRowProps) {
  const topNutrients = loggedNutrients.slice(0, 3);
  const nutrientSummary =
    topNutrients.length > 0 ? topNutrients.map(formatNutrientLine).join(' · ') : 'Log a meal to see nutrients';

  return (
    <View style={styles.row}>
      <Card variant="glass" style={styles.card}>
        <View style={styles.iconWrap}>
          <SymbolView name={{ ios: 'fork.knife', android: 'restaurant', web: 'restaurant' }} size={20} tintColor={colors.accent} />
        </View>
        <ThemedText variant="caption" muted>
          Meals logged
        </ThemedText>
        <DisplayNumber value={mealCount} variant="lg" style={styles.stat} />
        <ThemedText variant="bodySmall">
          {mealCount === 1 ? 'meal' : 'meals'}
        </ThemedText>
      </Card>

      <Card variant="glass" style={styles.card}>
        <View style={styles.iconWrap}>
          <SymbolView name={{ ios: 'leaf.fill', android: 'eco', web: 'eco' }} size={20} tintColor={colors.accent} />
        </View>
        <ThemedText variant="caption" muted>
          Nutrients today
        </ThemedText>
        <ThemedText variant="bodySmall" style={styles.nutrientSummary} numberOfLines={3}>
          {nutrientSummary}
        </ThemedText>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  card: {
    flex: 1,
    gap: spacing.xs,
  },
  iconWrap: {
    marginBottom: spacing.xs,
  },
  stat: {
    letterSpacing: -0.2,
  },
  nutrientSummary: {
    color: colors.text,
    lineHeight: 18,
  },
});
