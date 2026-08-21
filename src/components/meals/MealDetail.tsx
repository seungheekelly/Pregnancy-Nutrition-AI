import { StyleSheet, View } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { SuggestionPhoto } from '@/src/components/home/SuggestionCard';
import { RecipeTags } from '@/src/components/meals/RecipeTags';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Disclaimer } from '@/src/components/ui/Disclaimer';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, spacing } from '@/src/constants/design';
import { MEAL_SLOT_LABELS } from '@/src/features/meals/day-log';
import { getRecipeNutrients, isRecipe, recipeSlots } from '@/src/features/meals/recipe-catalog';
import type { MealSlot, Recommendation, RecommendationWhyHelps } from '@/src/types';

interface MealDetailProps {
  rec: Recommendation;
  why: RecommendationWhyHelps | null;
  canPlan: boolean;
  plannedSlots: MealSlot[];
  saved: boolean;
  onAddToPlan: () => void;
  onToggleSave: () => void;
}

export function MealDetail({
  rec,
  why,
  canPlan,
  plannedSlots,
  saved,
  onAddToPlan,
  onToggleSave,
}: MealDetailProps) {
  const slots = recipeSlots(rec);
  const nutrients = getRecipeNutrients(rec);
  const ingredients = rec.ingredients ?? [];
  const recipeSteps = rec.recipeSteps ?? [];
  const showIngredients = isRecipe(rec) && ingredients.length > 0;
  const showRecipe = isRecipe(rec) && recipeSteps.length > 0;

  return (
    <>
      <SuggestionPhoto recommendation={rec} variant="hero" />

      <View style={styles.body}>
        <ThemedText variant="hero" style={styles.title}>
          {rec.title}
        </ThemedText>
        <RecipeTags recipe={rec} compact />
        {rec.prepTime ? (
          <View style={styles.timeRow}>
            <SymbolView
              name={{ ios: 'clock', android: 'schedule', web: 'schedule' }}
              size={14}
              tintColor={colors.textMuted}
            />
            <ThemedText variant="bodySmall" muted>
              {rec.prepTime}
            </ThemedText>
          </View>
        ) : null}
        {slots.length > 0 ? (
          <ThemedText variant="bodySmall" muted>
            {slots.map((slot) => MEAL_SLOT_LABELS[slot]).join(' · ')}
          </ThemedText>
        ) : null}

        {canPlan ? (
          <>
            <Button
              title={
                plannedSlots.length > 0
                  ? `${copy.curatedMeals.inPlan} · ${plannedSlots.map((slot) => MEAL_SLOT_LABELS[slot]).join(', ')}`
                  : copy.curatedMeals.addToPlan
              }
              variant={plannedSlots.length > 0 ? 'soft' : 'primary'}
              onPress={onAddToPlan}
              style={styles.planButton}
            />
            <Button
              title={saved ? copy.curatedMeals.savedMeal : copy.curatedMeals.saveMeal}
              variant={saved ? 'soft' : 'secondary'}
              onPress={onToggleSave}
              style={styles.saveButton}
            />
          </>
        ) : null}

        {showIngredients ? (
          <Card style={styles.block}>
            <ThemedText variant="subtitle">{copy.curatedMeals.ingredients}</ThemedText>
            <ThemedText variant="caption" muted>
              {copy.curatedMeals.ingredientsNote}
            </ThemedText>
            <View style={styles.ingredientList}>
              {ingredients.map((item) => (
                <ThemedText key={item} variant="bodySmall">
                  · {item}
                </ThemedText>
              ))}
            </View>
          </Card>
        ) : null}

        {showRecipe ? (
          <Card style={styles.block}>
            <ThemedText variant="subtitle">{copy.curatedMeals.recipe}</ThemedText>
            <View style={styles.recipeSteps}>
              {recipeSteps.map((step, index) => (
                <View key={step} style={styles.recipeStep}>
                  <ThemedText variant="bodySmall" muted style={styles.recipeStepNum}>
                    {index + 1}
                  </ThemedText>
                  <ThemedText variant="body" style={styles.recipeStepText}>
                    {step}
                  </ThemedText>
                </View>
              ))}
            </View>
          </Card>
        ) : null}

        <Card style={styles.block}>
          <ThemedText variant="subtitle">{copy.curatedMeals.aboutThisFood}</ThemedText>
          <ThemedText variant="body">{why?.body ?? rec.plainLanguageWhy}</ThemedText>
          {why?.nutrients.map((nutrient) => (
            <View key={nutrient.name} style={styles.nutrient}>
              <ThemedText variant="labelMd">{nutrient.name}</ThemedText>
              <ThemedText variant="bodySmall" muted>
                {nutrient.role}
              </ThemedText>
            </View>
          ))}
        </Card>

        {nutrients.length > 0 ? (
          <Card style={styles.block}>
            <ThemedText variant="subtitle">{copy.curatedMeals.nutrients}</ThemedText>
            {nutrients.map((item) => (
              <View key={item.label} style={styles.nutrientRow}>
                <ThemedText variant="bodySmall">{item.label}</ThemedText>
                <ThemedText variant="bodySmall" muted>
                  {item.amount}
                </ThemedText>
              </View>
            ))}
          </Card>
        ) : null}

        <Disclaimer />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    gap: spacing.xs,
  },
  title: {
    marginBottom: 2,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.xs,
  },
  planButton: {
    marginTop: spacing.md,
    alignSelf: 'stretch',
  },
  saveButton: {
    marginTop: spacing.sm,
    alignSelf: 'stretch',
  },
  block: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  ingredientList: {
    gap: 4,
  },
  recipeSteps: {
    gap: spacing.sm,
  },
  recipeStep: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  recipeStepNum: {
    width: 16,
    marginTop: 1,
  },
  recipeStepText: {
    flex: 1,
  },
  nutrient: {
    gap: 2,
    paddingTop: spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  nutrientRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
});
