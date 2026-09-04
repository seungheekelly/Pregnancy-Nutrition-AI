import { mergeLogDateWithNow } from '@/src/features/meals/manual-meal-log';
import { inferMealSlot } from '@/src/features/meals/day-log';
import { getHydratedRecipeById, isCustomPlanItem } from '@/src/features/meals/recipe-catalog';
import type { BioDigitalTwin, MealLog, MealPlanItem, SavedMeal } from '@/src/types';

type MealSlotLogRef = Pick<MealLog, 'loggedAt' | 'mealSlot'>;

function buildRecipeMealLog(
  profile: BioDigitalTwin,
  recipeId: string,
  loggedAt: string,
  existingLogs: MealSlotLogRef[]
): Omit<MealLog, 'id'> | null {
  const recipe = getHydratedRecipeById(recipeId, profile);
  if (!recipe) return null;

  const inferredItems =
    recipe.ingredients && recipe.ingredients.length > 0 ? recipe.ingredients : [recipe.title];

  return {
    source: 'manual',
    loggedAt,
    mealSlot: inferMealSlot(loggedAt, existingLogs),
    title: recipe.title,
    inferredItems,
    recipeId,
  };
}

export function buildMealLogFromPlanItem(
  item: MealPlanItem,
  profile: BioDigitalTwin,
  logDate: Date,
  existingLogs: MealSlotLogRef[] = []
): Omit<MealLog, 'id'> | null {
  const loggedAt = mergeLogDateWithNow(logDate);
  const mealSlot = inferMealSlot(loggedAt, existingLogs);
  const base = {
    source: 'manual' as const,
    loggedAt,
    mealSlot,
  };

  if (isCustomPlanItem(item) && item.customTitle) {
    return {
      ...base,
      title: item.customTitle,
      inferredItems: [item.customTitle],
    };
  }

  if (!item.recipeId) return null;
  return buildRecipeMealLog(profile, item.recipeId, loggedAt, existingLogs);
}

export function buildMealLogFromSavedMeal(
  meal: SavedMeal,
  profile: BioDigitalTwin,
  logDate: Date,
  existingLogs: MealSlotLogRef[] = []
): Omit<MealLog, 'id'> | null {
  const loggedAt = mergeLogDateWithNow(logDate);
  const mealSlot = inferMealSlot(loggedAt, existingLogs);

  if (meal.customTitle && !meal.recipeId) {
    return {
      source: 'manual',
      loggedAt,
      mealSlot,
      title: meal.customTitle,
      inferredItems: [meal.customTitle],
    };
  }

  if (!meal.recipeId) return null;
  return buildRecipeMealLog(profile, meal.recipeId, loggedAt, existingLogs);
}
