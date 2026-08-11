import type { LogSource, MealLog } from '@/src/types';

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
    keywords: ['egg', 'scrambled'],
    nutrients: [
      { label: 'Protein', amount: '~12 g' },
      { label: 'Iron', amount: '~1.5 mg' },
      { label: 'Choline', amount: '~150 mg' },
    ],
    tags: ['protein boost', 'gentle on the stomach'],
  },
  {
    keywords: ['toast', 'bread', 'cracker', 'whole grain'],
    nutrients: [
      { label: 'Carbs', amount: '~30 g' },
      { label: 'Fiber', amount: '~4 g' },
    ],
    tags: ['gentle on the stomach', 'steady energy'],
  },
  {
    keywords: ['orange', 'citrus'],
    nutrients: [
      { label: 'Vitamin C', amount: '~70 mg' },
      { label: 'Folate', amount: '~40 mcg' },
    ],
    tags: ['good folate source', 'helps iron absorption'],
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
    tags: ['iron-rich', 'good folate source'],
  },
  {
    keywords: ['bean', 'lentil', 'chickpea', 'hummus'],
    nutrients: [
      { label: 'Iron', amount: '~3.5 mg' },
      { label: 'Protein', amount: '~15 g' },
      { label: 'Fiber', amount: '~8 g' },
    ],
    tags: ['iron-rich', 'protein boost', 'gentle on the stomach'],
  },
  {
    keywords: ['yogurt', 'greek'],
    nutrients: [
      { label: 'Protein', amount: '~15 g' },
      { label: 'Calcium', amount: '~300 mg' },
    ],
    tags: ['protein boost', 'calcium support', 'gentle on the stomach'],
  },
  {
    keywords: ['salmon', 'fish'],
    nutrients: [
      { label: 'Protein', amount: '~22 g' },
      { label: 'DHA', amount: '~500 mg' },
    ],
    tags: ['omega-3 support', 'protein boost'],
  },
  {
    keywords: ['avocado'],
    nutrients: [
      { label: 'Folate', amount: '~80 mcg' },
      { label: 'Healthy fats', amount: '~15 g' },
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

function matchesFood(item: string, keywords: string[]): boolean {
  const lower = item.toLowerCase();
  return keywords.some((keyword) => lower.includes(keyword));
}

function mergeNutrients(existing: MealNutrientAmount[], incoming: MealNutrientAmount[]): MealNutrientAmount[] {
  const merged = [...existing];
  for (const nutrient of incoming) {
    const found = merged.find((entry) => entry.label === nutrient.label);
    if (!found) {
      merged.push({ ...nutrient });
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
    nutrients: nutrients.slice(0, 4),
    tags: [...tagSet].slice(0, 4),
  };
}

export function buildMealInsight(log: MealLog): MealInsight {
  const description = log.inferredItems.join(', ') || 'Meal logged';
  const { nutrients, tags } = deriveFromItems(log.inferredItems);

  if (log.symptomNotes?.toLowerCase().includes('nausea')) {
    tags.unshift('nausea-friendly');
  }

  return {
    description,
    sourceLabel: SOURCE_LABELS[log.source],
    nutrients,
    tags: [...new Set(tags)].slice(0, 4),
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
