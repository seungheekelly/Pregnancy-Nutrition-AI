import type { Trimester } from '@/src/types';

/** Nutrient IDs aligned to ACOG / NHS / CDC / FDA pregnancy guidance — data reference layer. */
export type MacroNutrientId = 'protein' | 'fat' | 'carbs' | 'fiber';
export type Tier1MicroId = 'iron' | 'folate' | 'calcium' | 'choline' | 'iodine' | 'dha';
export type Tier2MicroId = 'vitaminD' | 'vitaminB6' | 'vitaminB12' | 'vitaminC' | 'zinc' | 'magnesium';
export type CautionNutrientId = 'vitaminA';

export type NutrientId = MacroNutrientId | Tier1MicroId | Tier2MicroId | CautionNutrientId;

export interface NutrientDefinition {
  id: NutrientId;
  label: string;
  unit: string;
  dailyTarget: number | null;
  tier: 'macro' | 'tier1' | 'tier2' | 'caution';
  whyItMatters?: string;
  /** Citations from NHS, ACOG, FDA, or CDC only. */
  citationIds: string[];
}

export const NUTRIENT_DEFINITIONS: Record<NutrientId, NutrientDefinition> = {
  protein: {
    id: 'protein',
    label: 'Protein',
    unit: 'g',
    dailyTarget: 71,
    tier: 'macro',
    whyItMatters: 'Builds fetal tissue and supports increased maternal blood volume.',
    citationIds: ['protein_acog', 'nutrition_overview_acog'],
  },
  fat: {
    id: 'fat',
    label: 'Fat',
    unit: 'g',
    dailyTarget: 70,
    tier: 'macro',
    whyItMatters: 'Supports hormone production and absorption of fat-soluble vitamins — personalized from calorie needs when possible.',
    citationIds: ['fat_acog'],
  },
  carbs: {
    id: 'carbs',
    label: 'Carbs',
    unit: 'g',
    dailyTarget: 175,
    tier: 'macro',
    whyItMatters: 'Primary energy — whole grains and fiber quality matter more than hitting the number precisely.',
    citationIds: ['carbs_acog'],
  },
  fiber: {
    id: 'fiber',
    label: 'Fiber',
    unit: 'g',
    dailyTarget: 28,
    tier: 'macro',
    whyItMatters: 'Directly tied to constipation, a very common pregnancy symptom.',
    citationIds: ['fiber_nhs'],
  },
  iron: {
    id: 'iron',
    label: 'Iron',
    unit: 'mg',
    dailyTarget: 27,
    tier: 'tier1',
    whyItMatters: 'Supports the ~40–50% increase in blood volume; most commonly inadequate in pregnancy.',
    citationIds: ['iron_acog', 'blood_volume'],
  },
  folate: {
    id: 'folate',
    label: 'Folate',
    unit: 'mcg',
    dailyTarget: 600,
    tier: 'tier1',
    whyItMatters: 'Neural tube development and ongoing cell division.',
    citationIds: ['folate_cdc', 'folate_nhs'],
  },
  calcium: {
    id: 'calcium',
    label: 'Calcium',
    unit: 'mg',
    dailyTarget: 1000,
    tier: 'tier1',
    whyItMatters: 'Fetal bone development and maternal bone density.',
    citationIds: ['calcium_acog'],
  },
  choline: {
    id: 'choline',
    label: 'Choline',
    unit: 'mg',
    dailyTarget: 450,
    tier: 'tier1',
    whyItMatters: 'Fetal brain development — often overlooked in prenatal vitamins.',
    citationIds: ['choline_acog'],
  },
  iodine: {
    id: 'iodine',
    label: 'Iodine',
    unit: 'mcg',
    dailyTarget: 220,
    tier: 'tier1',
    whyItMatters: 'Thyroid function and fetal brain development.',
    citationIds: ['iodine_acog'],
  },
  dha: {
    id: 'dha',
    label: 'DHA',
    unit: 'mg',
    dailyTarget: 200,
    tier: 'tier1',
    whyItMatters: 'Fetal brain and eye development — the fat subtype worth tracking.',
    citationIds: ['dha_acog', 'dha_fda'],
  },
  vitaminD: {
    id: 'vitaminD',
    label: 'Vitamin D',
    unit: 'IU',
    dailyTarget: 600,
    tier: 'tier2',
    citationIds: ['vitamin_d_nhs', 'vitamin_d_acog'],
  },
  vitaminB6: {
    id: 'vitaminB6',
    label: 'Vitamin B6',
    unit: 'mg',
    dailyTarget: 1.9,
    tier: 'tier2',
    citationIds: ['b6_doxylamine', 'nutrition_overview_acog'],
  },
  vitaminB12: {
    id: 'vitaminB12',
    label: 'Vitamin B12',
    unit: 'mcg',
    dailyTarget: 2.6,
    tier: 'tier2',
    citationIds: ['nutrition_overview_acog'],
  },
  vitaminC: {
    id: 'vitaminC',
    label: 'Vitamin C',
    unit: 'mg',
    dailyTarget: 85,
    tier: 'tier2',
    citationIds: ['nutrition_overview_acog', 'iron_acog'],
  },
  zinc: {
    id: 'zinc',
    label: 'Zinc',
    unit: 'mg',
    dailyTarget: 11,
    tier: 'tier2',
    citationIds: ['nutrition_overview_acog'],
  },
  magnesium: {
    id: 'magnesium',
    label: 'Magnesium',
    unit: 'mg',
    dailyTarget: 350,
    tier: 'tier2',
    citationIds: ['nutrition_overview_acog'],
  },
  vitaminA: {
    id: 'vitaminA',
    label: 'Vitamin A',
    unit: 'mcg',
    dailyTarget: null,
    tier: 'caution',
    whyItMatters: 'Food-based and beta-carotene sources only — excess preformed vitamin A is teratogenic.',
    citationIds: ['vitamin_a_nhs', 'vitamin_a_fda'],
  },
};

export const MACRO_IDS: MacroNutrientId[] = ['protein', 'fat', 'carbs', 'fiber'];
/** Circle UI macros on Nutrition calendar / meal scan. */
export const CIRCLE_MACRO_IDS: Array<'protein' | 'fat' | 'carbs'> = ['protein', 'fat', 'carbs'];
export const TIER1_MICRO_IDS: Tier1MicroId[] = ['iron', 'folate', 'calcium', 'choline', 'iodine', 'dha'];

/** Fixed 3×2 “vital micronutrients” grid on Nutrients today. */
export const VITAL_MICRO_IDS = [
  'folate',
  'iron',
  'calcium',
  'dha',
  'vitaminD',
  'choline',
] as const satisfies ReadonlyArray<NutrientId>;

export type VitalMicroId = (typeof VITAL_MICRO_IDS)[number];

/** Iron is always highlighted; second hero micro rotates by trimester. */
export function getTrimesterHeroMicro(trimester: Trimester): Tier1MicroId {
  if (trimester === 1) return 'folate';
  if (trimester === 2) return 'calcium';
  return 'choline';
}

/** Map legacy / display labels from food inference to nutrient IDs. */
export const LABEL_TO_NUTRIENT_ID: Record<string, NutrientId> = {
  Protein: 'protein',
  Fat: 'fat',
  Fats: 'fat',
  'Healthy fats': 'fat',
  Carbs: 'carbs',
  Fiber: 'fiber',
  Iron: 'iron',
  Folate: 'folate',
  Calcium: 'calcium',
  Choline: 'choline',
  Iodine: 'iodine',
  DHA: 'dha',
  'Omega-3': 'dha',
  'Omega-3 DHA': 'dha',
  'Vitamin D': 'vitaminD',
  'Vitamin B6': 'vitaminB6',
  'Vitamin B12': 'vitaminB12',
  'Vitamin C': 'vitaminC',
  Zinc: 'zinc',
  Magnesium: 'magnesium',
  'Vitamin A': 'vitaminA',
};

export interface NutrientAmount {
  id: NutrientId;
  label: string;
  value: number;
  unit: string;
  display: string;
}

export function parseNutrientValue(amount: string, label: string): NutrientAmount | null {
  const match = amount.match(/~?\s*([\d.]+)\s*(\S+)/);
  if (!match) return null;

  const nutrientId = LABEL_TO_NUTRIENT_ID[label];
  if (!nutrientId) return null;

  const def = NUTRIENT_DEFINITIONS[nutrientId];
  return {
    id: nutrientId,
    label: def.label,
    value: parseFloat(match[1]),
    unit: match[2],
    display: `${match[1]} ${match[2]}`,
  };
}

/** Convert parsed amount into the same unit as the nutrient daily target. */
export function normalizeNutrientAmountToTargetUnit(
  id: NutrientId,
  value: number,
  unit: string
): number {
  const normalizedUnit = unit.toLowerCase();
  if (id === 'dha' && normalizedUnit === 'g') return value * 1000;
  return value;
}

/** Meal contributes ≥10% of daily target — worth tagging on recipe cards. */
export function isAbundantNutrient(id: NutrientId, value: number, unit: string): boolean {
  const target = NUTRIENT_DEFINITIONS[id].dailyTarget;
  if (!target || target <= 0) return false;
  const normalized = normalizeNutrientAmountToTargetUnit(id, value, unit);
  return normalized >= target * 0.1;
}

export interface NutrientSuggestion {
  title: string;
  description: string;
  plainLanguageWhy: string;
  type: 'meal' | 'snack';
  highlights: string[];
  citationIds: string[];
}

/** Directional suggestions when yesterday fell short on a tier-1 nutrient. */
export const SHORTFALL_SUGGESTIONS: Record<Tier1MicroId | MacroNutrientId, NutrientSuggestion> = {
  iron: {
    title: 'Simple iron-rich bowl',
    description: 'Brown rice, black beans, spinach, and lemon.',
    plainLanguageWhy: 'A gentle way to add iron after a lighter day yesterday.',
    type: 'meal',
    highlights: ['Iron ~4 mg', 'Protein ~15 g'],
    citationIds: ['iron_acog'],
  },
  folate: {
    title: 'Avocado toast with eggs',
    description: 'Whole grain bread, mashed avocado, and scrambled eggs.',
    plainLanguageWhy: 'Folate from avocado and eggs — easy to assemble this morning.',
    type: 'meal',
    highlights: ['Folate ~120 mcg', 'Choline ~150 mg'],
    citationIds: ['folate_cdc', 'folate_nhs'],
  },
  calcium: {
    title: 'Greek yogurt with berries',
    description: 'Creamy, cold, and easy on the stomach.',
    plainLanguageWhy: 'A simple calcium boost without a heavy meal.',
    type: 'snack',
    highlights: ['Calcium ~300 mg', 'Protein ~15 g'],
    citationIds: ['calcium_acog'],
  },
  choline: {
    title: 'Hard-boiled eggs with avocado',
    description: 'Two eggs and half an avocado, lightly salted.',
    plainLanguageWhy: 'Eggs are one of the best choline sources — often missed in prenatals.',
    type: 'snack',
    highlights: ['Choline ~300 mg', 'Protein ~12 g'],
    citationIds: ['choline_acog'],
  },
  iodine: {
    title: 'Yogurt with strawberries',
    description: 'Dairy plus fruit — iodine from yogurt.',
    plainLanguageWhy: 'Dairy is an easy iodine source if seafood isn\'t appealing today.',
    type: 'snack',
    highlights: ['Iodine ~75 mcg', 'Calcium ~300 mg'],
    citationIds: ['iodine_acog'],
  },
  dha: {
    title: 'Salmon with roasted vegetables',
    description: 'Omega-3s and gentle roasted veggies.',
    plainLanguageWhy: 'DHA from salmon supports brain development — worth prioritizing today.',
    type: 'meal',
    highlights: ['DHA ~500 mg', 'Protein ~22 g'],
    citationIds: ['dha_acog', 'dha_fda'],
  },
  protein: {
    title: 'Greek yogurt with nut butter',
    description: 'Protein-dense and gentle.',
    plainLanguageWhy: 'A bit more protein today would help after yesterday ran light.',
    type: 'snack',
    highlights: ['Protein ~20 g'],
    citationIds: ['protein_acog'],
  },
  fat: {
    title: 'Avocado with olive oil drizzle',
    description: 'Satisfying fats that help absorb vitamins.',
    plainLanguageWhy: 'A little more healthy fat can support energy and nutrient absorption.',
    type: 'snack',
    highlights: ['Fat ~15 g', 'Folate ~80 mcg'],
    citationIds: ['fat_acog'],
  },
  carbs: {
    title: 'Whole grain toast with banana',
    description: 'Steady energy without heaviness.',
    plainLanguageWhy: 'Gentle carbs for energy if yesterday\'s intake was low.',
    type: 'snack',
    highlights: ['Carbs ~35 g', 'Fiber ~5 g'],
    citationIds: ['carbs_acog'],
  },
  fiber: {
    title: 'Lentil soup with whole grain bread',
    description: 'Warm, fiber-rich, and comforting.',
    plainLanguageWhy: 'Fiber helps when digestion felt sluggish yesterday.',
    type: 'meal',
    highlights: ['Fiber ~12 g', 'Iron ~3 mg'],
    citationIds: ['fiber_nhs'],
  },
};

/** Internal threshold — shortfall detection only, never shown as deficit framing. */
export const SHORTFALL_RATIO = 0.7;
