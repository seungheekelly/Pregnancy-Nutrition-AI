/** USDA FoodData Central API — https://fdc.nal.usda.gov/api-guide */

export const FDC_API_BASE = 'https://api.nal.usda.gov/fdc/v1';

export type FdcDataType = 'Foundation' | 'SR Legacy' | 'Survey (FNDDS)' | 'Branded' | 'Experimental';

/** Prefer research-grade databases for generic meal ingredients. */
export const FDC_PREFERRED_DATA_TYPES: FdcDataType[] = ['Foundation', 'SR Legacy', 'Survey (FNDDS)'];

/**
 * FDC nutrientNumber → app nutrient field.
 * @see https://fdc.nal.usda.gov/ (nutrient definitions)
 */
export const FDC_NUTRIENT_NUMBER_MAP = {
  '208': 'energyKcal', // Energy
  '203': 'proteinG', // Protein
  '204': 'fatG', // Total lipid (fat)
  '205': 'carbsG', // Carbohydrate, by difference
  '291': 'fiberG', // Fiber, total dietary
  '303': 'ironMg', // Iron, Fe
  '301': 'calciumMg', // Calcium, Ca
  '417': 'folateMcg', // Folate, total
  '421': 'cholineMg', // Choline, total
  '314': 'iodineMcg', // Iodine, I
  '621': 'dhaMg', // DHA 22:6 n-3 (often reported as g — convert in mapper)
  '328': 'vitaminDIU', // Vitamin D (D2 + D3), IU
  '415': 'vitaminB6Mg', // Vitamin B-6
  '418': 'vitaminB12Mcg', // Vitamin B-12
  '401': 'vitaminCMg', // Vitamin C
  '309': 'zincMg', // Zinc, Zn
  '304': 'magnesiumMg', // Magnesium, Mg
  '320': 'vitaminAMcg', // Vitamin A, RAE
} as const;

export type FdcMappedNutrientKey = (typeof FDC_NUTRIENT_NUMBER_MAP)[keyof typeof FDC_NUTRIENT_NUMBER_MAP];

export type FdcMappedNutrients = Partial<Record<FdcMappedNutrientKey, number>>;

export interface FdcFoodNutrient {
  nutrientId?: number;
  nutrientNumber?: string | number;
  nutrientName?: string;
  unitName?: string;
  value?: number;
  /** Survey / Foundation detail payloads often use `amount` instead of `value`. */
  amount?: number;
  /** Some payloads nest nutrient metadata. */
  nutrient?: {
    id?: number;
    number?: string | number;
    name?: string;
    unitName?: string;
  };
}

export interface FdcSearchFood {
  fdcId: number;
  description: string;
  dataType?: string;
  brandOwner?: string;
  foodCategory?: string;
  score?: number;
}

export interface FdcFoodDetails extends FdcSearchFood {
  servingSize?: number;
  servingSizeUnit?: string;
  householdServingFullText?: string;
  foodNutrients?: FdcFoodNutrient[];
}

export function getFdcApiKey(): string | undefined {
  return process.env.USDA_FDC_API_KEY?.trim() || undefined;
}

export function buildFdcUrl(path: string, params?: Record<string, string | number | undefined>): string {
  const apiKey = getFdcApiKey();
  if (!apiKey) {
    throw new Error('USDA_FDC_API_KEY is not set in Convex environment variables.');
  }

  const url = new URL(`${FDC_API_BASE}${path.startsWith('/') ? path : `/${path}`}`);
  url.searchParams.set('api_key', apiKey);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

function nutrientNumberOf(entry: FdcFoodNutrient): string | null {
  const raw = entry.nutrientNumber ?? entry.nutrient?.number;
  if (raw == null) return null;
  return String(raw);
}

function nutrientValueOf(entry: FdcFoodNutrient): number | null {
  if (typeof entry.value === 'number' && Number.isFinite(entry.value)) return entry.value;
  if (typeof entry.amount === 'number' && Number.isFinite(entry.amount)) return entry.amount;
  return null;
}

function nutrientUnitOf(entry: FdcFoodNutrient): string {
  return (entry.unitName ?? entry.nutrient?.unitName ?? '').toUpperCase();
}

/** Map FDC foodNutrients array into app-friendly amounts (per 100 g for Foundation/SR unless branded). */
export function mapFdcNutrients(foodNutrients: FdcFoodNutrient[] | undefined): FdcMappedNutrients {
  const out: FdcMappedNutrients = {};
  if (!foodNutrients?.length) return out;

  for (const entry of foodNutrients) {
    const number = nutrientNumberOf(entry);
    const value = nutrientValueOf(entry);
    if (!number || value == null) continue;

    const key = FDC_NUTRIENT_NUMBER_MAP[number as keyof typeof FDC_NUTRIENT_NUMBER_MAP];
    if (!key) continue;

    // DHA is often in grams in FDC; store as mg for app targets.
    if (key === 'dhaMg') {
      const unit = nutrientUnitOf(entry);
      out.dhaMg = unit === 'G' || unit === 'GRAM' ? value * 1000 : value;
      continue;
    }

    out[key] = value;
  }

  return out;
}

/** Scale nutrients that are expressed per 100 g to a portion size in grams. */
export function scaleMappedNutrients(
  per100g: FdcMappedNutrients,
  portionGrams: number
): FdcMappedNutrients {
  if (!Number.isFinite(portionGrams) || portionGrams <= 0) return {};
  const factor = portionGrams / 100;
  const scaled: FdcMappedNutrients = {};
  for (const [key, value] of Object.entries(per100g) as Array<[FdcMappedNutrientKey, number]>) {
    if (typeof value === 'number' && Number.isFinite(value)) {
      scaled[key] = Math.round(value * factor * 100) / 100;
    }
  }
  return scaled;
}
