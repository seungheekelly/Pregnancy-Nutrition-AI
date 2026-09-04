import { buildDayMealEntries, type MealEntryView } from '@/src/features/meals/day-log';
import {
    MACRO_IDS,
    NUTRIENT_DEFINITIONS,
    SHORTFALL_RATIO,
    SHORTFALL_SUGGESTIONS,
    TIER1_MICRO_IDS,
    parseNutrientValue,
    type MacroNutrientId,
    type NutrientAmount,
    type NutrientId,
    type NutrientSuggestion,
    type Tier1MicroId,
} from '@/src/features/meals/nutrient-reference';
import type { MealLog, Trimester } from '@/src/types';

export {
  isAbundantNutrient,
  normalizeNutrientAmountToTargetUnit,
  parseNutrientValue,
  type NutrientAmount,
} from '@/src/features/meals/nutrient-reference';

export type DayNutrientTotals = Partial<Record<NutrientId, NutrientAmount>>;

export function aggregateDayTotals(entries: MealEntryView[]): DayNutrientTotals {
  const totals: DayNutrientTotals = {};

  for (const entry of entries) {
    for (const nutrient of entry.nutrients) {
      const parsed = parseNutrientValue(nutrient.amount, nutrient.label);
      if (!parsed) continue;

      const existing = totals[parsed.id];
      if (existing && existing.unit === parsed.unit) {
        existing.value += parsed.value;
        existing.display = `${Math.round(existing.value * 10) / 10} ${existing.unit}`;
      } else if (!existing) {
        totals[parsed.id] = { ...parsed };
      }
    }
  }

  return totals;
}

export function formatNutrientLine(amount: NutrientAmount): string {
  const rounded = amount.value < 10 ? Math.round(amount.value * 10) / 10 : Math.round(amount.value);
  return `${amount.label} ~${rounded} ${amount.unit}`;
}

/** Atwater estimate from logged macro grams when explicit calories are unavailable. */
export function estimateCaloriesKcal(totals: DayNutrientTotals): number {
  const protein = totals.protein?.value ?? 0;
  const fat = totals.fat?.value ?? 0;
  const carbs = totals.carbs?.value ?? 0;
  return Math.round(protein * 4 + fat * 9 + carbs * 4);
}

export function formatIntakeAmount(value: number, unit: string): string {
  const rounded = value < 10 ? Math.round(value * 10) / 10 : Math.round(value);
  return `${rounded}${unit}`;
}

export function getNutrientsByTier(totals: DayNutrientTotals, ids: NutrientId[]): NutrientAmount[] {
  return ids
    .map((id) => totals[id])
    .filter((item): item is NutrientAmount => item != null && item.value > 0);
}

/** Heuristic: yesterday counts as a "full day" if at least 2 meals were logged. */
export function isFullDayLogged(entries: MealEntryView[]): boolean {
  return entries.length >= 2;
}

export function detectShortfalls(totals: DayNutrientTotals): (Tier1MicroId | MacroNutrientId)[] {
  const checkIds: (Tier1MicroId | MacroNutrientId)[] = [...TIER1_MICRO_IDS, ...MACRO_IDS];
  const shortfalls: (Tier1MicroId | MacroNutrientId)[] = [];

  for (const id of checkIds) {
    const def = NUTRIENT_DEFINITIONS[id];
    if (!def.dailyTarget) continue;

    const logged = totals[id]?.value ?? 0;
    if (logged < def.dailyTarget * SHORTFALL_RATIO) {
      shortfalls.push(id);
    }
  }

  return shortfalls;
}

export interface YesterdayShortfallResult {
  shortfalls: (Tier1MicroId | MacroNutrientId)[];
  suggestions: NutrientSuggestion[];
  headline: string;
}

export function buildYesterdayShortfallSuggestions(
  mealLogs: MealLog[],
  trimester: Trimester
): YesterdayShortfallResult | null {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const entries = buildDayMealEntries(mealLogs, yesterday, trimester);

  if (!isFullDayLogged(entries)) return null;

  const totals = aggregateDayTotals(entries);
  const shortfalls = detectShortfalls(totals);
  if (shortfalls.length === 0) return null;

  const heroMicro: Tier1MicroId = trimester === 1 ? 'folate' : trimester === 2 ? 'calcium' : 'choline';
  const prioritized = [
    ...shortfalls.filter((id) => id === 'iron'),
    ...shortfalls.filter((id) => id === heroMicro),
    ...shortfalls.filter((id) => id !== 'iron' && id !== heroMicro),
  ];

  const unique = [...new Set(prioritized)].slice(0, 2);
  const suggestions = unique.map((id) => SHORTFALL_SUGGESTIONS[id]);

  const labels = unique.map((id) => NUTRIENT_DEFINITIONS[id].label.toLowerCase());
  const headline =
    labels.length === 1
      ? `Yesterday ran a little light on ${labels[0]} — here's an easy way today.`
      : `Yesterday ran a little light on ${labels[0]} and ${labels[1]} — a few gentle ideas for today.`;

  return { shortfalls: unique, suggestions, headline };
}

/** Nutrients to gently emphasize today — yesterday's light spots plus flagged labs. */
export function getPriorityNutrientGaps(
  mealLogs: MealLog[],
  trimester: Trimester,
  lowIron = false
): NutrientId[] {
  const gaps: NutrientId[] = [];
  const yesterday = buildYesterdayShortfallSuggestions(mealLogs, trimester);
  if (yesterday) {
    for (const id of yesterday.shortfalls) {
      if (!gaps.includes(id)) gaps.push(id);
    }
  }
  if (lowIron && !gaps.includes('iron')) {
    gaps.unshift('iron');
  }
  return gaps.slice(0, 3);
}
