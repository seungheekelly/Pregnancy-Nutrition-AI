import { useMemo } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';

import { mealPlannerThumb5 } from '@/src/assets/images';
import { SuggestionPhoto } from '@/src/components/home/SuggestionCard';
import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, spacing } from '@/src/constants/design';
import { getHydratedRecipeById, getMealPlanItems } from '@/src/features/meals/recipe-catalog';
import type { BioDigitalTwin } from '@/src/types';

const thumbSource = Platform.OS === 'web' ? { uri: '/meal-planner-thumb5.jpg' } : mealPlannerThumb5;

interface MealPlannerCardProps {
  profile: BioDigitalTwin;
}

export function MealPlannerCard({ profile }: MealPlannerCardProps) {
  const planItems = useMemo(() => getMealPlanItems(profile), [profile]);
  const previews = useMemo(() => {
    const seen = new Set<string>();
    const recipes = [];
    for (const item of planItems) {
      if (!item.recipeId || seen.has(item.recipeId)) continue;
      const recipe = getHydratedRecipeById(item.recipeId, profile);
      if (!recipe) continue;
      seen.add(item.recipeId);
      recipes.push(recipe);
      if (recipes.length >= 3) break;
    }
    return recipes;
  }, [planItems, profile]);

  const summary =
    planItems.length > 0
      ? `${planItems.length} ${planItems.length === 1 ? 'meal' : 'meals'} planned today`
      : '';

  return (
    <Card
      variant="muted"
      style={styles.card}
      onPress={() => router.push('/meal-plan')}
      accessibilityRole="button"
      accessibilityLabel={`${copy.curatedMeals.plannerTitle}. ${copy.curatedMeals.cardHeadline}`}
    >
      <Image source={thumbSource} style={StyleSheet.absoluteFill} contentFit="cover" />
      <View style={styles.content}>
        <View style={styles.copy}>
          <ThemedText variant="subtitle">{copy.curatedMeals.cardHeadline}</ThemedText>
          {summary ? (
            <ThemedText variant="bodySmall" muted>
              {summary}
            </ThemedText>
          ) : null}
        </View>

        {previews.length > 0 ? (
          <View style={styles.previews}>
            {previews.map((meal) => (
              <SuggestionPhoto key={meal.id} recommendation={meal} size={56} />
            ))}
          </View>
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 0,
    overflow: 'hidden',
    backgroundColor: colors.backgroundWarm,
  },
  content: {
    padding: spacing.md,
    gap: spacing.sm,
    minHeight: 168,
    justifyContent: 'space-between',
  },
  copy: {
    gap: 2,
  },
  previews: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
});
