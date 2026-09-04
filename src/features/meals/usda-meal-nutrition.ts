import { buildMealInsight, type MealNutrientAmount } from '@/src/features/home/meal-insights';
import { parseIngredientLine } from '@/src/features/meals/ingredient-portions';
import { NUTRIENT_DEFINITIONS, parseNutrientValue, type NutrientId } from '@/src/features/meals/nutrient-reference';
import {
  fdcMacrosFromNutrients,
  fdcNutrientsToAppTotals,
  isUsdaFdcConfigured,
  type FdcMappedNutrients,
} from '@/src/lib/nutrition/fdc';
import type { MealLog, MealMacros } from '@/src/types';

function formatNutrientAmount(id: NutrientId, value: number): MealNutrientAmount {
  const def = NUTRIENT_DEFINITIONS[id];
  const rounded = value < 10 ? Math.round(value * 10) / 10 : Math.round(value);
  return { label: def.label, amount: `~${rounded} ${def.unit}` };
}

export function formatFdcNutrientsAsMealLines(nutrients: FdcMappedNutrients): MealNutrientAmount[] {
  const totals = fdcNutrientsToAppTotals(nutrients);
  const macroOrder: NutrientId[] = ['protein', 'fat', 'carbs', 'fiber'];
  const microOrder: NutrientId[] = [
    'iron',
    'folate',
    'calcium',
    'choline',
    'iodine',
    'dha',
    'vitaminD',
    'vitaminB6',
    'vitaminB12',
    'vitaminC',
    'zinc',
    'magnesium',
  ];

  const lines: MealNutrientAmount[] = [];
  for (const id of [...macroOrder, ...microOrder]) {
    const value = totals[id];
    if (value == null || value <= 0) continue;
    lines.push(formatNutrientAmount(id, value));
  }
  return lines;
}

export function macrosFromFdcNutrients(nutrients: FdcMappedNutrients): MealMacros {
  const macros = fdcMacrosFromNutrients(nutrients);
  return {
    proteinG: macros.proteinG,
    fatsG: macros.fatsG,
    carbsG: macros.carbsG,
  };
}

async function getApi() {
  const { api } = await import('@/convex/_generated/api');
  return api;
}

let mealIngredientLookupSupported: boolean | null = null;

async function supportsMealIngredientLookup(): Promise<boolean> {
  if (mealIngredientLookupSupported != null) return mealIngredientLookupSupported;
  if (!(await isUsdaFdcConfigured())) {
    mealIngredientLookupSupported = false;
    return false;
  }

  const { getConvexClient } = await import('@/src/lib/convex/client');
  const convex = getConvexClient();
  if (!convex) {
    mealIngredientLookupSupported = false;
    return false;
  }

  try {
    const api = await getApi();
    const status = await convex.query(api.scanning.scanStatus, {});
    mealIngredientLookupSupported = status?.mealIngredientLookupSupported === true;
  } catch {
    mealIngredientLookupSupported = false;
  }

  return mealIngredientLookupSupported;
}

function macrosFromNutrientLines(nutrients: MealNutrientAmount[]): MealMacros | null {
  let proteinG = 0;
  let fatsG = 0;
  let carbsG = 0;
  let foundMacro = false;

  for (const nutrient of nutrients) {
    const parsed = parseNutrientValue(nutrient.amount, nutrient.label);
    if (!parsed) continue;
    if (parsed.id === 'protein') {
      proteinG += parsed.value;
      foundMacro = true;
    } else if (parsed.id === 'fat') {
      fatsG += parsed.value;
      foundMacro = true;
    } else if (parsed.id === 'carbs') {
      carbsG += parsed.value;
      foundMacro = true;
    }
  }

  if (!foundMacro) return null;

  return {
    proteinG: Math.round(proteinG * 10) / 10,
    fatsG: Math.round(fatsG * 10) / 10,
    carbsG: Math.round(carbsG * 10) / 10,
  };
}

/** Keyword-based fallback when USDA lookup is unavailable or returns nothing. */
export function enrichMealLogPatchFromLocal(
  inferredItems: string[]
): Pick<MealLog, 'macros'> | null {
  if (inferredItems.length === 0) return null;

  const insight = buildMealInsight({
    source: 'manual',
    loggedAt: new Date().toISOString(),
    mealSlot: 'lunch',
    title: inferredItems[0] ?? 'Meal',
    inferredItems,
  });

  const macros = macrosFromNutrientLines(insight.nutrients);
  return macros ? { macros } : null;
}

/** Sum USDA FoodData Central nutrients for a list of ingredient lines. */
export async function lookupMealIngredientsFromUsda(
  inferredItems: string[]
): Promise<{ nutrients: FdcMappedNutrients; mealLines: MealNutrientAmount[]; macros: MealMacros } | null> {
  if (!(await supportsMealIngredientLookup())) return null;

  const ingredients = inferredItems.map(parseIngredientLine).filter((item) => item.query.length > 0);
  if (ingredients.length === 0) return null;

  const { getConvexClient } = await import('@/src/lib/convex/client');
  const convex = getConvexClient();
  if (!convex) return null;

  try {
    const api = await getApi();
    const result = await convex.action(api.foodData.lookupMealIngredients, {
      ingredients: ingredients.map((item) => ({
        query: item.query,
        portionGrams: item.portionGrams,
      })),
    });

    if (!result?.nutrients || Object.keys(result.nutrients).length === 0) return null;

    const mealLines = formatFdcNutrientsAsMealLines(result.nutrients);
    if (mealLines.length === 0) return null;

    return {
      nutrients: result.nutrients,
      mealLines,
      macros: macrosFromFdcNutrients(result.nutrients),
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('Could not find public function')) {
      mealIngredientLookupSupported = false;
    }
    return null;
  }
}

export async function enrichMealLogPatchFromUsda(
  inferredItems: string[]
): Promise<Pick<MealLog, 'macros' | 'fdcNutrients'> | null> {
  const lookedUp = await lookupMealIngredientsFromUsda(inferredItems);
  if (!lookedUp) return null;
  return {
    macros: lookedUp.macros,
    fdcNutrients: lookedUp.mealLines,
  };
}

export async function applyUsdaNutritionToLoggedMeal(
  mealId: string,
  inferredItems: string[],
  updateMealLog: (
    id: string,
    patch: Pick<MealLog, 'macros' | 'fdcNutrients'>
  ) => Promise<void>
): Promise<void> {
  try {
    const usdaPatch = await enrichMealLogPatchFromUsda(inferredItems);
    if (usdaPatch) {
      await updateMealLog(mealId, usdaPatch);
      return;
    }
  } catch {
    // Fall through to local enrichment.
  }

  try {
    const localPatch = enrichMealLogPatchFromLocal(inferredItems);
    if (localPatch) await updateMealLog(mealId, localPatch);
  } catch {
    // Nutrition enrichment is best-effort.
  }
}

export function shouldEnrichMealLogWithUsda(log: Pick<MealLog, 'fdcNutrients' | 'macros' | 'inferredItems'>): boolean {
  return !log.fdcNutrients?.length && !log.macros && log.inferredItems.length > 0;
}
