import type { Trimester } from '@/src/types';

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const TYPICAL_GESTATION_DAYS = 280;

/** Parse common user-entered date strings (MM/DD/YYYY, M-D-YYYY, ISO). */
export function parseFlexibleDate(raw: string): Date | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const normalized = trimmed.replace(/\s+/g, ' ');
  const slashMatch = normalized.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/);
  if (slashMatch) {
    const month = Number(slashMatch[1]);
    const day = Number(slashMatch[2]);
    let year = Number(slashMatch[3]);
    if (year < 100) year += 2000;
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day) {
      return date;
    }
    return null;
  }

  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function daysBetween(start: Date, end: Date): number {
  return Math.round((startOfDay(end).getTime() - startOfDay(start).getTime()) / MS_PER_DAY);
}

export function gestationalWeekFromLmp(lmp: string, referenceDate = new Date()): number | null {
  const lmpDate = parseFlexibleDate(lmp);
  if (!lmpDate) return null;

  const days = daysBetween(lmpDate, referenceDate);
  if (days < 0) return null;

  const week = Math.floor(days / 7) + 1;
  return Math.min(Math.max(week, 1), 42);
}

export function gestationalWeekFromDueDate(dueDate: string, referenceDate = new Date()): number | null {
  const due = parseFlexibleDate(dueDate);
  if (!due) return null;

  const daysUntilDue = daysBetween(referenceDate, due);
  const daysElapsed = TYPICAL_GESTATION_DAYS - daysUntilDue;
  if (daysElapsed < 0) return null;

  const week = Math.floor(daysElapsed / 7) + 1;
  return Math.min(Math.max(week, 1), 42);
}

export function trimesterFromWeek(week: number): Trimester {
  if (week <= 13) return 1;
  if (week <= 27) return 2;
  return 3;
}

export function resolveCurrentPregnancyTiming(
  input: {
    lmp?: string;
    dueDate?: string;
    weekOfPregnancy: number;
    trimester: Trimester;
  },
  referenceDate = new Date()
): { weekOfPregnancy: number; trimester: Trimester } {
  const inferred = inferPregnancyTiming({
    lmp: input.lmp,
    dueDate: input.dueDate,
    referenceDate,
  });

  if (inferred) {
    return {
      weekOfPregnancy: inferred.weekOfPregnancy,
      trimester: inferred.trimester,
    };
  }

  return {
    weekOfPregnancy: input.weekOfPregnancy,
    trimester: input.trimester,
  };
}

export interface InferredPregnancyTiming {
  weekOfPregnancy: number;
  trimester: Trimester;
  source: 'lmp' | 'dueDate';
}

/** Prefer LMP when both are available — it is the direct gestational-age anchor. */
export function inferPregnancyTiming(input: {
  lmp?: string;
  dueDate?: string;
  referenceDate?: Date;
}): InferredPregnancyTiming | null {
  const referenceDate = input.referenceDate ?? new Date();
  const lmp = input.lmp?.trim();
  const dueDate = input.dueDate?.trim();

  if (lmp) {
    const weekOfPregnancy = gestationalWeekFromLmp(lmp, referenceDate);
    if (weekOfPregnancy) {
      return { weekOfPregnancy, trimester: trimesterFromWeek(weekOfPregnancy), source: 'lmp' };
    }
  }

  if (dueDate) {
    const weekOfPregnancy = gestationalWeekFromDueDate(dueDate, referenceDate);
    if (weekOfPregnancy) {
      return { weekOfPregnancy, trimester: trimesterFromWeek(weekOfPregnancy), source: 'dueDate' };
    }
  }

  return null;
}

export const TRIMESTER_OPTIONS: { value: Trimester; label: string; weeks: string }[] = [
  { value: 1, label: 'First trimester', weeks: 'Weeks 1 to 13' },
  { value: 2, label: 'Second trimester', weeks: 'Weeks 14 to 27' },
  { value: 3, label: 'Third trimester', weeks: 'Weeks 28 to 40' },
];

export function trimesterLabel(trimester: Trimester): string {
  return TRIMESTER_OPTIONS.find((option) => option.value === trimester)?.label ?? `Trimester ${trimester}`;
}
