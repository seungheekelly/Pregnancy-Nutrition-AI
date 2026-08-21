import { getLocalDateKey } from '@/src/features/home/check-in-constants';
import { buildMealInsight, type MealNutrientAmount } from '@/src/features/home/meal-insights';
import {
  LABEL_TO_NUTRIENT_ID,
  MACRO_IDS,
  NUTRIENT_DEFINITIONS,
  TIER1_MICRO_IDS,
  getTrimesterHeroMicro,
  type NutrientId,
  type Tier1MicroId,
} from '@/src/features/meals/nutrient-reference';
import { parseNutrientValue, type NutrientAmount } from '@/src/features/meals/nutrient-analysis';
import {
  buildVitalSourceTags,
  filterNonVitalTags,
  type VitalSourceTag,
} from '@/src/features/meals/vital-nutrient-theme';
import type { MealLog, MealSlot, Trimester } from '@/src/types';

export type { MealSlot };

export const MEAL_SLOT_LABELS: Record<MealSlot, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
};

export const MEAL_SLOT_OPTIONS: MealSlot[] = ['breakfast', 'lunch', 'dinner', 'snack'];

const INGREDIENT_COLORS = ['#E8A598', '#7BAFD4', '#C5D86D', '#C7A78E', '#B8A9C9'];

const TIER2_IDS: NutrientId[] = ['vitaminD', 'vitaminB6', 'vitaminB12', 'vitaminC', 'zinc', 'magnesium'];

export interface IngredientInsight {
  name: string;
  color: string;
  nutrients: NutrientAmount[];
}

export interface MealEntryView {
  log: MealLog;
  slot: MealSlot;
  slotLabel: string;
  timeLabel: string;
  description: string;
  tags: string[];
  vitalSourceTags: VitalSourceTag[];
  otherTags: string[];
  nutrients: MealNutrientAmount[];
  macros: NutrientAmount[];
  heroMicros: NutrientAmount[];
  tier2Micros: NutrientAmount[];
  ingredients: IngredientInsight[];
}

/**
 * Time-of-day meal labels:
 * - Breakfast: 5am–10am
 * - Lunch: 11am–2pm
 * - Dinner: 5pm–9pm
 * - Snack: any other time
 */
export function inferMealSlot(loggedAt: string): MealSlot {
  const hour = new Date(loggedAt).getHours();
  if (hour >= 5 && hour <= 10) return 'breakfast';
  if (hour >= 11 && hour <= 14) return 'lunch';
  if (hour >= 17 && hour <= 21) return 'dinner';
  return 'snack';
}

export function resolveMealSlot(log: Pick<MealLog, 'loggedAt' | 'mealSlot'>): MealSlot {
  return log.mealSlot ?? inferMealSlot(log.loggedAt);
}

export function getMealsForDate(logs: MealLog[], date: Date): MealLog[] {
  const key = getLocalDateKey(date);
  return logs
    .filter((log) => log.loggedAt.startsWith(key))
    .sort((a, b) => a.loggedAt.localeCompare(b.loggedAt));
}

export function formatMealTimeShort(loggedAt: string): string {
  return new Date(loggedAt).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export function countMealsAndSnacks(entries: Pick<MealEntryView, 'slot'>[]): {
  mealCount: number;
  snackCount: number;
} {
  let mealCount = 0;
  let snackCount = 0;
  for (const entry of entries) {
    if (entry.slot === 'snack') snackCount += 1;
    else mealCount += 1;
  }
  return { mealCount, snackCount };
}

export function formatMealSnackLoggedLabel(mealCount: number, snackCount: number): string {
  const parts: string[] = [];
  if (mealCount > 0) {
    parts.push(`${mealCount} ${mealCount === 1 ? 'meal' : 'meals'}`);
  }
  if (snackCount > 0) {
    parts.push(`${snackCount} ${snackCount === 1 ? 'snack' : 'snacks'}`);
  }
  if (parts.length === 0) return '0 meals logged';
  return `${parts.join(' · ')} logged`;
}

function buildIngredientInsights(items: string[]): IngredientInsight[] {
  return items.map((name, index) => {
    const insight = buildMealInsight({
      id: 'temp',
      source: 'manual',
      inferredItems: [name],
      loggedAt: new Date().toISOString(),
    });

    const nutrients = insight.nutrients
      .map((n) => parseNutrientValue(n.amount, n.label))
      .filter((n): n is NutrientAmount => n != null);

    return {
      name,
      color: INGREDIENT_COLORS[index % INGREDIENT_COLORS.length],
      nutrients,
    };
  });
}

function categorizeNutrients(
  nutrients: MealNutrientAmount[],
  trimester: Trimester
): Pick<MealEntryView, 'macros' | 'heroMicros' | 'tier2Micros'> {
  const parsed = nutrients
    .map((n) => parseNutrientValue(n.amount, n.label))
    .filter((n): n is NutrientAmount => n != null);

  const heroId = getTrimesterHeroMicro(trimester);
  const heroIds: Tier1MicroId[] = ['iron', heroId];

  const macros = parsed.filter((n) => MACRO_IDS.includes(n.id as (typeof MACRO_IDS)[number]));
  const heroMicros = heroIds
    .map((id) => parsed.find((n) => n.id === id))
    .filter((n): n is NutrientAmount => n != null);
  const tier2Micros = parsed.filter((n) => TIER2_IDS.includes(n.id));

  // Include other tier-1 micros not in hero in tier2 expand if present
  const otherTier1 = parsed.filter(
    (n) =>
      TIER1_MICRO_IDS.includes(n.id as (typeof TIER1_MICRO_IDS)[number]) &&
      !heroIds.includes(n.id as Tier1MicroId)
  );

  return {
    macros,
    heroMicros,
    tier2Micros: [...tier2Micros, ...otherTier1],
  };
}

export function buildMealEntryView(log: MealLog, trimester: Trimester): MealEntryView {
  const insight = buildMealInsight(log);
  const slot = resolveMealSlot(log);
  const { macros, heroMicros, tier2Micros } = categorizeNutrients(insight.nutrients, trimester);

  const vitalSourceTags = buildVitalSourceTags(insight.nutrients, (amount, label) => {
    const parsed = parseNutrientValue(amount, label);
    return parsed ? { id: parsed.id, value: parsed.value, unit: parsed.unit } : null;
  });
  const otherTags = filterNonVitalTags(
    insight.tags,
    vitalSourceTags.map((tag) => tag.id)
  );

  return {
    log,
    slot,
    slotLabel: MEAL_SLOT_LABELS[slot],
    timeLabel: formatMealTimeShort(log.loggedAt),
    description: insight.description,
    tags: insight.tags,
    vitalSourceTags,
    otherTags,
    nutrients: insight.nutrients,
    macros,
    heroMicros,
    tier2Micros,
    ingredients: buildIngredientInsights(log.inferredItems),
  };
}

export function buildDayMealEntries(logs: MealLog[], date: Date, trimester: Trimester): MealEntryView[] {
  return getMealsForDate(logs, date).map((log) => buildMealEntryView(log, trimester));
}

/** Five visible days: two before, selected, two after. */
export function buildFiveDayStrip(center: Date): Date[] {
  return [-2, -1, 0, 1, 2].map((offset) => shiftDate(center, offset));
}

/** Nine days for a 7-day swipe window (one extra on each side). */
export function buildSwipeDayStrip(center: Date): Date[] {
  return [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((offset) => shiftDate(center, offset));
}

export function formatMonthYear(date: Date): string {
  return date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

export function formatDayPlanHeading(date: Date): string {
  if (isSameDay(date, new Date())) return "Today's plan";
  if (isSameDay(date, shiftDate(new Date(), 1))) return "Tomorrow's plan";
  return date.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
}

export function isSameDay(a: Date, b: Date): boolean {
  return getLocalDateKey(a) === getLocalDateKey(b);
}

export function dayOffset(from: Date, to: Date): number {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const end = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((end.getTime() - start.getTime()) / 86400000);
}

export function shiftDate(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(date.getDate() + days);
  return next;
}

export function shiftMonth(date: Date, months: number): Date {
  const next = new Date(date);
  next.setMonth(date.getMonth() + months);
  return next;
}

export function nutrientDisplayLabel(id: NutrientId): string {
  return NUTRIENT_DEFINITIONS[id]?.label ?? id;
}

export { LABEL_TO_NUTRIENT_ID };
