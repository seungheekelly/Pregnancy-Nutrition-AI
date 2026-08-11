import { StyleSheet, View } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { StateBadge } from '@/src/components/ui/StateBadge';
import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, spacing } from '@/src/constants/design';
import { buildMealInsight, formatMealTime } from '@/src/features/home/meal-insights';
import type { MealLog } from '@/src/types';

interface MealLogCardProps {
  log: MealLog;
}

function SourceIcon({ source }: { source: MealLog['source'] }) {
  if (source === 'photo') {
    return <SymbolView name={{ ios: 'camera.fill', android: 'photo_camera', web: 'photo_camera' }} size={16} tintColor={colors.textMuted} />;
  }
  if (source === 'voice') {
    return <SymbolView name={{ ios: 'mic.fill', android: 'mic', web: 'mic' }} size={16} tintColor={colors.textMuted} />;
  }
  return <SymbolView name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }} size={16} tintColor={colors.textMuted} />;
}

export function MealLogCard({ log }: MealLogCardProps) {
  const insight = buildMealInsight(log);

  return (
    <Card variant="glass" style={styles.card}>
      <View style={styles.header}>
        <View style={styles.sourceRow}>
          <SourceIcon source={log.source} />
          <ThemedText variant="caption" muted>
            {insight.sourceLabel} · {formatMealTime(log.loggedAt)}
          </ThemedText>
        </View>
      </View>

      <ThemedText variant="body" style={styles.description}>
        {insight.description}
      </ThemedText>

      {insight.nutrients.length > 0 ? (
        <View style={styles.nutrients}>
          {insight.nutrients.map((nutrient) => (
            <View key={nutrient.label} style={styles.nutrient}>
              <ThemedText variant="caption" muted>
                {nutrient.label}
              </ThemedText>
              <ThemedText variant="bodySmall" style={styles.nutrientAmount}>
                {nutrient.amount}
              </ThemedText>
            </View>
          ))}
        </View>
      ) : null}

      {insight.tags.length > 0 ? (
        <View style={styles.tags}>
          {insight.tags.map((tag) => (
            <StateBadge key={tag} label={tag} variant="gentle" />
          ))}
        </View>
      ) : null}

      {log.symptomNotes ? (
        <ThemedText variant="caption" muted style={styles.symptomNote}>
          Noted: {log.symptomNotes}
        </ThemedText>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  description: {
    fontWeight: '500',
    letterSpacing: -0.1,
  },
  nutrients: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  nutrient: {
    minWidth: 72,
    gap: 2,
  },
  nutrientAmount: {
    fontWeight: '500',
    color: colors.text,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    paddingTop: spacing.xs,
  },
  symptomNote: {
    fontStyle: 'italic',
    paddingTop: spacing.xs,
  },
});
