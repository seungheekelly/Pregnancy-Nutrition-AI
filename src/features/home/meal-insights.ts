import type { LogSource, MealLog } from '@/src/types';
import { parseNutrientValue } from '@/src/features/meals/nutrient-reference';

export interface MealNutrientAmount {
  label: string;
  amount: string;
}

export interface MealInsight {
  description: string;
  sourceLabel: string;
  nutrients: MealNutrientAmount[];
  tags: string[];
}

interface FoodProfile {
  keywords: string[];
  nutrients: MealNutrientAmount[];
  tags: string[];
}

/** Stub food knowledge — swap for guideline dataset / vision model output later. */
const FOOD_PROFILES: FoodProfile[] = [
  {
    keywords: ['egg', 'scrambled', 'omelette', 'omelet'],
    nutrients: [
      { label: 'Protein', amount: '~12 g' },
      { label: 'Fat', amount: '~10 g' },
      { label: 'Iron', amount: '~1.5 mg' },
      { label: 'Choline', amount: '~150 mg' },
      { label: 'Vitamin B12', amount: '~0.6 mcg' },
    ],
    tags: ['protein boost', 'gentle on the stomach'],
  },
  {
    keywords: ['toast', 'sourdough', 'bread', 'cracker', 'whole grain'],
    nutrients: [
      { label: 'Carbs', amount: '~30 g' },
      { label: 'Fiber', amount: '~4 g' },
      { label: 'Fat', amount: '~2 g' },
    ],
    tags: ['gentle on the stomach', 'steady energy'],
  },
  {
    keywords: ['tortilla', 'wrap', 'flatbread'],
    nutrients: [
      { label: 'Carbs', amount: '~24 g' },
      { label: 'Protein', amount: '~4 g' },
      { label: 'Fat', amount: '~3 g' },
    ],
    tags: ['steady energy'],
  },
  {
    keywords: ['orange', 'citrus'],
    nutrients: [
      { label: 'Vitamin C', amount: '~70 mg' },
      { label: 'Carbs', amount: '~15 g' },
      { label: 'Folate', amount: '~40 mcg' },
    ],
    tags: ['folate-rich', 'helps iron absorption'],
  },
  {
    keywords: ['ginger', 'tea'],
    nutrients: [{ label: 'Hydration', amount: '1 cup' }],
    tags: ['gentle on the stomach', 'nausea-friendly'],
  },
  {
    keywords: ['spinach', 'kale', 'leafy', 'greens', 'salad'],
    nutrients: [
      { label: 'Iron', amount: '~3 mg' },
      { label: 'Folate', amount: '~130 mcg' },
    ],
    tags: ['iron-rich', 'folate-rich'],
  },
  {
    keywords: ['bean', 'lentil', 'chickpea', 'hummus'],
    nutrients: [
      { label: 'Iron', amount: '~3.5 mg' },
      { label: 'Protein', amount: '~15 g' },
      { label: 'Fiber', amount: '~8 g' },
      { label: 'Fat', amount: '~2 g' },
    ],
    tags: ['iron-rich', 'protein boost', 'gentle on the stomach'],
  },
  {
    keywords: ['yogurt', 'greek'],
    nutrients: [
      { label: 'Protein', amount: '~15 g' },
      { label: 'Fat', amount: '~4 g' },
      { label: 'Calcium', amount: '~300 mg' },
      { label: 'Iodine', amount: '~75 mcg' },
    ],
    tags: ['protein boost', 'calcium support', 'gentle on the stomach'],
  },
  {
    keywords: ['salmon', 'fish'],
    nutrients: [
      { label: 'Protein', amount: '~22 g' },
      { label: 'Fat', amount: '~12 g' },
      { label: 'DHA', amount: '~500 mg' },
      { label: 'Iodine', amount: '~35 mcg' },
    ],
    tags: ['omega-3 support', 'protein boost'],
  },
  {
    keywords: ['avocado'],
    nutrients: [
      { label: 'Folate', amount: '~80 mcg' },
      { label: 'Fat', amount: '~15 g' },
    ],
    tags: ['good folate source', 'satisfying fats'],
  },
  {
    keywords: ['banana'],
    nutrients: [
      { label: 'Potassium', amount: '~400 mg' },
      { label: 'Carbs', amount: '~27 g' },
    ],
    tags: ['gentle on the stomach', 'quick energy'],
  },
  {
    keywords: ['chicken', 'turkey', 'lean meat'],
    nutrients: [
      { label: 'Protein', amount: '~25 g' },
      { label: 'Fat', amount: '~5 g' },
      { label: 'Iron', amount: '~1.5 mg' },
    ],
    tags: ['protein boost', 'iron-rich'],
  },
  {
    keywords: ['snack', 'light'],
    nutrients: [{ label: 'Energy', amount: 'light portion' }],
    tags: ['gentle on the stomach', 'low-pressure day'],
  },
];

const SOURCE_LABELS: Record<LogSource, string> = {
  photo: 'Photo',
  voice: 'Voice',
  confirm: 'Confirmed',
  manual: 'Manual',
};

const GARNISH_PATTERN = /^(cilantro|chives?|mint(?:\s+leaves?)?|parsley|basil|salt|pepper|garnish|herb)/i;
const TOAST_PATTERN = /toast|sourdough|bread|bagel|english muffin/i;
const AVOCADO_PATTERN = /avocado/i;
const EGG_PATTERN = /egg/i;
const FRUIT_PATTERN = /orange|berr|banana|apple|fruit|grapefruit|mango|melon|kiwi|peach|grape/i;

function lowerFirst(value: string): string {
  if (!value) return value;
  return value.charAt(0).toLowerCase() + value.slice(1);
}

function pickHeroIngredients(items: string[]): string[] {
  const avocado = items.find((item) => AVOCADO_PATTERN.test(item));
  const toast = items.find((item) => TOAST_PATTERN.test(item));
  const eggs = items.find((item) => EGG_PATTERN.test(item));
  const fruit = items.find((item) => FRUIT_PATTERN.test(item));

  if (avocado && toast) {
    const extras = [eggs, fruit].filter((item): item is string => Boolean(item));
    return ['Avocado toast', ...extras].slice(0, 3);
  }

  const mains = items.filter((item) => !GARNISH_PATTERN.test(item));
  const pool = mains.length > 0 ? mains : items;
  if (pool.length <= 3) return pool;
  return [pool[0], pool[1], pool[pool.length - 1]];
}

/** Short menu-style dish name from ingredient list (for cards; details stay in expand). */
export function formatMealMenuName(items: string[]): string {
  const cleaned = items.map((item) => item.trim()).filter(Boolean);
  if (cleaned.length === 0) return 'Meal logged';
  if (cleaned.length === 1) return cleaned[0];

  const heroes = pickHeroIngredients(cleaned);
  if (heroes.length === 1) return heroes[0];
  if (heroes.length === 2) return `${heroes[0]} with ${lowerFirst(heroes[1])}`;
  return `${heroes[0]} with ${lowerFirst(heroes[1])} and ${heroes[2]}`;
}

export function resolveMealTitle(log: Pick<MealLog, 'title' | 'inferredItems'>): string {
  const stored = log.title?.trim();
  if (stored) return stored;
  return formatMealMenuName(log.inferredItems);
}

function matchesFood(item: string, keywords: string[]): boolean {
  const lower = item.toLowerCase();
  return keywords.some((keyword) => lower.includes(keyword));
}

function mergeNutrients(existing: MealNutrientAmount[], incoming: MealNutrientAmount[]): MealNutrientAmount[] {
  const merged = existing.map((entry) => ({ ...entry }));

  for (const nutrient of incoming) {
    const found = merged.find((entry) => entry.label === nutrient.label);
    if (!found) {
      merged.push({ ...nutrient });
      continue;
    }

    const existingParsed = parseNutrientValue(found.amount, found.label);
    const incomingParsed = parseNutrientValue(nutrient.amount, nutrient.label);
    if (existingParsed && incomingParsed && existingParsed.unit === incomingParsed.unit) {
      const total = existingParsed.value + incomingParsed.value;
      const rounded = total < 10 ? Math.round(total * 10) / 10 : Math.round(total);
      found.amount = `~${rounded} ${existingParsed.unit}`;
    }
  }

  return merged;
}

function deriveFromItems(items: string[]): Pick<MealInsight, 'nutrients' | 'tags'> {
  let nutrients: MealNutrientAmount[] = [];
  const tagSet = new Set<string>();

  for (const item of items) {
    for (const profile of FOOD_PROFILES) {
      if (matchesFood(item, profile.keywords)) {
        nutrients = mergeNutrients(nutrients, profile.nutrients);
        profile.tags.forEach((tag) => tagSet.add(tag));
      }
    }
  }

  if (nutrients.length === 0 && items.length > 0) {
    nutrients = [{ label: 'Logged', amount: 'approximate' }];
    tagSet.add('logged for you');
  }

  return {
    nutrients,
    tags: [...tagSet],
  };
}

export function buildMealInsight(log: MealLog): MealInsight {
  const description = resolveMealTitle(log);
  const { nutrients, tags } = deriveFromItems(log.inferredItems);

  if (log.symptomNotes?.toLowerCase().includes('nausea')) {
    tags.unshift('nausea-friendly');
  }

  if (log.fdcNutrients?.length) {
    return {
      description,
      sourceLabel: 'USDA FoodData Central',
      nutrients: log.fdcNutrients,
      tags: [...new Set(tags)],
    };
  }

  if (log.macros) {
    const fromScan: MealNutrientAmount[] = [
      { label: 'Protein', amount: `~${Math.round(log.macros.proteinG)} g` },
      { label: 'Fat', amount: `~${Math.round(log.macros.fatsG)} g` },
      { label: 'Carbs', amount: `~${Math.round(log.macros.carbsG)} g` },
    ];
    const withoutMacros = nutrients.filter(
      (n) => !['Protein', 'Fat', 'Fats', 'Healthy fats', 'Carbs'].includes(n.label)
    );
    return {
      description,
      sourceLabel: SOURCE_LABELS[log.source],
      nutrients: [...fromScan, ...withoutMacros],
      tags: [...new Set(tags)],
    };
  }

  return {
    description,
    sourceLabel: SOURCE_LABELS[log.source],
    nutrients,
    tags: [...new Set(tags)],
  };
}

export function formatMealTime(loggedAt: string): string {
  const date = new Date(loggedAt);
  return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export function getTodayMealLogs(logs: MealLog[]): MealLog[] {
  const today = new Date();
  const key = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  return logs.filter((log) => log.loggedAt.startsWith(key));
}
