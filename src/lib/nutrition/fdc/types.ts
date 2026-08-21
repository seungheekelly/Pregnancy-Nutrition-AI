import type { NutrientId } from '@/src/features/meals/nutrient-reference';

/** Keys returned by Convex FDC mappers. */
export type FdcMappedNutrientKey =
  | 'energyKcal'
  | 'proteinG'
  | 'fatG'
  | 'carbsG'
  | 'fiberG'
  | 'ironMg'
  | 'calciumMg'
  | 'folateMcg'
  | 'cholineMg'
  | 'iodineMcg'
  | 'dhaMg'
  | 'vitaminDIU'
  | 'vitaminB6Mg'
  | 'vitaminB12Mcg'
  | 'vitaminCMg'
  | 'zincMg'
  | 'magnesiumMg'
  | 'vitaminAMcg';

export type FdcMappedNutrients = Partial<Record<FdcMappedNutrientKey, number>>;

export interface FdcSearchFood {
  fdcId: number;
  description: string;
  dataType?: string;
  brandOwner?: string;
  foodCategory?: string;
  score?: number;
}

export interface FdcLookupResult {
  match: FdcSearchFood | null;
  nutrientsPer100g: FdcMappedNutrients;
  nutrientsForPortion: FdcMappedNutrients;
  portionGrams: number | null;
  source: 'USDA FoodData Central';
}

/** Map FDC fields onto the app’s NutrientId system (excludes energy). */
export const FDC_TO_APP_NUTRIENT: Partial<Record<FdcMappedNutrientKey, NutrientId>> = {
  proteinG: 'protein',
  fatG: 'fat',
  carbsG: 'carbs',
  fiberG: 'fiber',
  ironMg: 'iron',
  calciumMg: 'calcium',
  folateMcg: 'folate',
  cholineMg: 'choline',
  iodineMcg: 'iodine',
  dhaMg: 'dha',
  vitaminDIU: 'vitaminD',
  vitaminB6Mg: 'vitaminB6',
  vitaminB12Mcg: 'vitaminB12',
  vitaminCMg: 'vitaminC',
  zincMg: 'zinc',
  magnesiumMg: 'magnesium',
  vitaminAMcg: 'vitaminA',
};

export function fdcNutrientsToAppTotals(
  nutrients: FdcMappedNutrients
): Partial<Record<NutrientId, number>> {
  const out: Partial<Record<NutrientId, number>> = {};
  for (const [key, value] of Object.entries(nutrients) as Array<[FdcMappedNutrientKey, number]>) {
    if (typeof value !== 'number' || !Number.isFinite(value)) continue;
    const nutrientId = FDC_TO_APP_NUTRIENT[key];
    if (!nutrientId) continue;
    out[nutrientId] = (out[nutrientId] ?? 0) + value;
  }
  return out;
}

export function fdcMacrosFromNutrients(nutrients: FdcMappedNutrients): {
  proteinG: number;
  fatsG: number;
  carbsG: number;
  energyKcal: number;
} {
  return {
    proteinG: Math.round(nutrients.proteinG ?? 0),
    fatsG: Math.round(nutrients.fatG ?? 0),
    carbsG: Math.round(nutrients.carbsG ?? 0),
    energyKcal: Math.round(nutrients.energyKcal ?? 0),
  };
}
