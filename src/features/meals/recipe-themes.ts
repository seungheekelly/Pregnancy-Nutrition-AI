import { parseNutrientValue } from '@/src/features/meals/nutrient-analysis';
import { getRecipeNutrients } from '@/src/features/meals/recipe-catalog';
import type { NutrientId } from '@/src/features/meals/nutrient-reference';
import type { Recommendation } from '@/src/types';

export type RecipeThemeId = 'easy' | 'fiber' | 'iron' | 'craving';

export type CravingTaste = 'salty' | 'sweet' | 'sour' | 'crunchy' | 'creamy' | 'spicy';

export const RECIPE_THEME_OPTIONS: {
  id: RecipeThemeId;
  recipeId: string;
}[] = [
  { id: 'easy', recipeId: 'rec-3' },
  { id: 'fiber', recipeId: 'rec-17' },
  { id: 'iron', recipeId: 'lib-61' },
  { id: 'craving', recipeId: 'lib-30' },
];

export const CRAVING_TASTE_OPTIONS: { id: CravingTaste; label: string }[] = [
  { id: 'salty', label: 'Salty' },
  { id: 'sweet', label: 'Sweet' },
  { id: 'sour', label: 'Sour' },
  { id: 'crunchy', label: 'Crunchy' },
  { id: 'creamy', label: 'Creamy' },
  { id: 'spicy', label: 'Spicy' },
];

const IRON_FOODS =
  /iron|spinach|kale|lentil|beans|chickpea|edamame|tofu|beef|steak|mussel|liver|quinoa|pumpkin seed/i;

const CRAVING_TASTES: Record<CravingTaste, RegExp> = {
  salty: /salt|soy|miso|edamame|olive|feta|parmesan|cheese|tuna|cracker|hummus|pickle|broth/i,
  sweet: /berry|berries|mango|banana|honey|date|chocolate|grape|apple|cinnamon|yogurt bark|compote|maple/i,
  sour: /lemon|lime|pineapple|yogurt|pickle|citrus|tamarind|vinegar|kimchi/i,
  crunchy: /cracker|toast|carrot|apple|chickpea|walnut|almond|granola|cucumber|rice cake|nut|seed|crisp/i,
  creamy: /yogurt|avocado|smoothie|pudding|oatmeal|cottage|ricotta|hummus|banana|labneh|cream/i,
  spicy: /ginger|curry|chilli|chili|pepper|spicy|miso|kimchi|cumin|tamarind|sriracha|cayenne/i,
};

function nutrientAmount(rec: Recommendation, id: NutrientId): number {
  for (const item of getRecipeNutrients(rec)) {
    const parsed = parseNutrientValue(item.amount, item.label);
    if (parsed?.id === id) return parsed.value;
  }
  return 0;
}

function prepMinutes(rec: Recommendation): number | null {
  const match = rec.prepTime?.match(/(\d+)/);
  return match ? Number(match[1]) : null;
}

function recipeHaystack(rec: Recommendation): string {
  return [rec.title, rec.description, ...(rec.ingredients ?? [])].join(' ');
}

export function isRecipeThemeId(value: string | undefined): value is RecipeThemeId {
  return RECIPE_THEME_OPTIONS.some((theme) => theme.id === value);
}

export function recipeCravingTastes(rec: Recommendation): CravingTaste[] {
  const haystack = recipeHaystack(rec);
  return (Object.keys(CRAVING_TASTES) as CravingTaste[]).filter((taste) =>
    CRAVING_TASTES[taste].test(haystack)
  );
}

export function recipeMatchesCraving(rec: Recommendation, taste: CravingTaste | 'all'): boolean {
  const tastes = recipeCravingTastes(rec);
  if (taste === 'all') return tastes.length > 0;
  return tastes.includes(taste);
}

export function recipeMatchesTheme(rec: Recommendation, theme: RecipeThemeId): boolean {
  if (theme === 'fiber') return nutrientAmount(rec, 'fiber') >= 6;
  if (theme === 'iron') {
    return nutrientAmount(rec, 'iron') >= 2 || IRON_FOODS.test(recipeHaystack(rec));
  }
  if (theme === 'craving') return recipeMatchesCraving(rec, 'all');

  const minutes = prepMinutes(rec);
  if (minutes != null && minutes <= 8) return true;
  return rec.type === 'snack' && (minutes == null || minutes <= 12);
}
