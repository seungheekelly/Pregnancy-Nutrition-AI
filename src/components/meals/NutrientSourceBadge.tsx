import { StyleSheet, View } from 'react-native';

import { VitalNutrientIcon } from '@/src/components/meals/VitalNutrientIcon';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { radius, spacing } from '@/src/constants/design';
import type { RecipeNutrientTag } from '@/src/features/meals/recipe-card-tags';
import { VITAL_MICRO_IDS, type VitalMicroId } from '@/src/features/meals/nutrient-reference';

interface NutrientSourceBadgeProps {
  tag: RecipeNutrientTag;
  compact?: boolean;
  dense?: boolean;
}

function isVitalMicroId(id: string): id is VitalMicroId {
  return (VITAL_MICRO_IDS as readonly string[]).includes(id);
}

export function NutrientSourceBadge({ tag, compact = false, dense = false }: NutrientSourceBadgeProps) {
  const iconSize = dense ? 9 : compact ? 11 : 12;

  return (
    <View
      style={[
        styles.badge,
        compact && styles.compact,
        dense && styles.dense,
        {
          backgroundColor: tag.backgroundColor,
          borderColor: tag.color,
        },
      ]}
    >
      {isVitalMicroId(tag.id) ? (
        <VitalNutrientIcon id={tag.id} size={iconSize} color={tag.color} />
      ) : null}
      <ThemedText variant="label" style={[dense && styles.denseText, { color: tag.color }]}>
        {tag.label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  compact: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  dense: {
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 0.75,
  },
  denseText: {
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 0.1,
  },
});
