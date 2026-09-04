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
  /** True when the user picked a meal type in the log sheet. */
  mealSlotSpecified?: boolean;
  description: string;
  imageUri?: string;
}

type MealSlotLogRef = Pick<MealLog, 'loggedAt' | 'mealSlot'>;

export function defaultManualMealSlot(
  logDate: Date = new Date(),
  existingLogs: MealSlotLogRef[] = []
): MealSlot {
  const now = new Date();
  const merged = new Date(logDate);
  merged.setHours(now.getHours(), now.getMinutes(), now.getSeconds(), 0);
  const loggedAt =
    merged.getTime() > now.getTime() ? now.toISOString() : merged.toISOString();
  return inferMealSlot(loggedAt, existingLogs);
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
  logDate: Date,
  existingLogs: MealSlotLogRef[] = []
): Omit<MealLog, 'id'> {
  const loggedAt = mergeLogDateWithNow(logDate);
  return {
    source: 'manual',
    title: draft.mealName.trim(),
    inferredItems: buildInferredItems(draft),
    loggedAt,
    mealSlot: draft.mealSlotSpecified
      ? draft.mealSlot
      : inferMealSlot(loggedAt, existingLogs),
    imageUri: draft.imageUri,
  };
}
