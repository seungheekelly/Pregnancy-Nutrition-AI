import { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { NutrientSourceBadge } from '@/src/components/meals/NutrientSourceBadge';
import { SymptomHelpBadge } from '@/src/components/meals/SymptomHelpBadge';
import { getRecipeNutrients } from '@/src/features/meals/recipe-catalog';
import {
  buildAbundantNutrientTags,
  buildSymptomHelpTags,
} from '@/src/features/meals/recipe-card-tags';
import type { Recommendation } from '@/src/types';

interface RecipeTagsProps {
  recipe: Recommendation;
  compact?: boolean;
  /** Extra-small tags for horizontal recipe list rows. */
  dense?: boolean;
  fallback?: ReactNode;
}

export function RecipeTags({
  recipe,
  compact = false,
  dense = false,
  fallback = null,
}: RecipeTagsProps) {
  const nutrients = getRecipeNutrients(recipe);
  const maxSymptoms = dense ? 2 : 3;
  const maxNutrients = dense ? 2 : 3;
  const helpTags = buildSymptomHelpTags(recipe, maxSymptoms);
  const nutrientTags = buildAbundantNutrientTags(nutrients, maxNutrients);

  if (helpTags.length === 0 && nutrientTags.length === 0) return fallback ?? null;

  return (
    <View style={[styles.tags, dense && styles.denseTags]}>
      {helpTags.map((tag) => (
        <SymptomHelpBadge key={tag} tag={tag} compact={compact} dense={dense} />
      ))}
      {nutrientTags.map((tag) => (
        <NutrientSourceBadge key={tag.id} tag={tag} compact={compact} dense={dense} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    paddingTop: 2,
  },
  denseTags: {
    gap: 3,
    paddingTop: 1,
  },
});
