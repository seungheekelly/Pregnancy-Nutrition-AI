import { inferMealSlot } from '@/src/features/meals/day-log';
import type { MealLog, MealSlot } from '@/src/types';

export const SERVING_UNITS = ['Plate', 'Bowl', 'Cup', 'Piece', 'Serving', 'Oz', 'G'] as const;
export type ServingUnit = (typeof SERVING_UNITS)[number];

export const DESCRIPTION_MAX_LENGTH = 300;

export interface ManualMealLogDraft {
  mealName: string;
  servingAmount: number;
  servingUnit: ServingUnit;
  mealSlot: MealSlot;
  description: string;
  imageUri?: string;
}

export function defaultManualMealSlot(): MealSlot {
  return inferMealSlot(new Date().toISOString());
}

export function mergeLogDateWithNow(date: Date): string {
  const now = new Date();
  const merged = new Date(date);
  merged.setHours(now.getHours(), now.getMinutes(), now.getSeconds(), 0);
  if (merged.getTime() > now.getTime()) {
    return now.toISOString();
  }
  return merged.toISOString();
}

function buildInferredItems(draft: ManualMealLogDraft): string[] {
  const name = draft.mealName.trim();
  const unitLabel = draft.servingAmount === 1 ? draft.servingUnit.toLowerCase() : `${draft.servingUnit.toLowerCase()}s`;
  const portion = `${draft.servingAmount} ${unitLabel}`;

  const fromDescription = draft.description
    .split(/,|\n/)
    .map((item) => item.trim())
    .filter(Boolean);

  if (fromDescription.length > 0) {
    return fromDescription;
  }

  return name ? [`${portion} ${name}`] : [portion];
}

export function buildManualMealLogPayload(
  draft: ManualMealLogDraft,
  logDate: Date
): Omit<MealLog, 'id'> {
  return {
    source: 'manual',
    title: draft.mealName.trim(),
    inferredItems: buildInferredItems(draft),
    loggedAt: mergeLogDateWithNow(logDate),
    mealSlot: draft.mealSlot,
    imageUri: draft.imageUri,
  };
}
