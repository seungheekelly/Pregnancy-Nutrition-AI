import { StyleSheet, View } from 'react-native';

import { NutrientTagIcon } from '@/src/components/meals/NutrientTagIcon';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { radius, spacing } from '@/src/constants/design';
import type { RecipeNutrientTag } from '@/src/features/meals/recipe-card-tags';

interface NutrientSourceBadgeProps {
  tag: RecipeNutrientTag;
  compact?: boolean;
  dense?: boolean;
  /** Shifts label up 1px with extra bottom padding — logged meal cards only. */
  nudgeText?: boolean;
}

export function NutrientSourceBadge({ tag, compact = false, dense = false, nudgeText = false }: NutrientSourceBadgeProps) {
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
      <NutrientTagIcon id={tag.id} size={iconSize} color={tag.color} />
      <ThemedText
        variant="label"
        style={[dense && styles.denseText, nudgeText && styles.nudgeText, { color: tag.color }]}
      >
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
  nudgeText: {
    marginTop: -1,
    paddingBottom: 1,
  },
});
