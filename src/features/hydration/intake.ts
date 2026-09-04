import { getLocalDateKey } from '@/src/features/home/check-in-constants';
import type { BioDigitalTwin, HydrationLogEntry, HydrationLogSource } from '@/src/types';

/** ACOG 8–12 cups/day; ~10 cups × 240 ml as a gentle daily beverage target. */
export const DAILY_HYDRATION_TARGET_ML = 2400;

/** Goal options offered in the hydration sheet, spanning guidance for pregnancy through breastfeeding. */
export const HYDRATION_GOAL_OPTIONS_ML = [1800, 2000, 2400, 2800, 3000] as const;

export const HYDRATION_HISTORY_DAYS = 7;

export const HYDRATION_LOG_PRESETS: { id: HydrationLogSource; label: string; ml: number }[] = [
  { id: 'sip', label: 'Sip', ml: 50 },
  { id: 'glass', label: 'Glass', ml: 200 },
  { id: 'bottle', label: 'Bottle', ml: 500 },
];

export const HYDRATION_LOG_LABELS: Record<HydrationLogSource, string> = {
  sip: 'Sip',
  glass: 'Glass',
  bottle: 'Bottle',
  custom: 'Added',
};

export function getTodayHydrationLogs(profile: BioDigitalTwin, date = new Date()): HydrationLogEntry[] {
  const key = getLocalDateKey(date);
  const logs = profile.settings.hydrationLogs?.[key] ?? [];
  return [...logs].sort((a, b) => b.loggedAt.localeCompare(a.loggedAt));
}

export function getTodayHydrationMl(profile: BioDigitalTwin, date = new Date()): number {
  return getHydrationMlForDateKey(profile, getLocalDateKey(date));
}

function getHydrationMlForDateKey(profile: BioDigitalTwin, key: string): number {
  const logs = profile.settings.hydrationLogs?.[key];
  if (logs && logs.length > 0) {
    return logs.reduce((sum, entry) => sum + entry.ml, 0);
  }
  return profile.settings.hydrationIntakeMl?.[key] ?? 0;
}

export function getHydrationTargetMl(profile: BioDigitalTwin): number {
  const stored = profile.settings.hydrationTargetMl;
  return stored && stored > 0 ? stored : DAILY_HYDRATION_TARGET_ML;
}

export interface HydrationDayTotal {
  date: string;
  ml: number;
}

/** Daily totals ending today, newest first. Days with nothing logged are included as 0. */
export function getHydrationHistory(
  profile: BioDigitalTwin,
  days = HYDRATION_HISTORY_DAYS,
  from = new Date()
): HydrationDayTotal[] {
  const history: HydrationDayTotal[] = [];
  for (let offset = 0; offset < days; offset++) {
    const day = new Date(from);
    day.setDate(day.getDate() - offset);
    const key = getLocalDateKey(day);
    history.push({ date: key, ml: getHydrationMlForDateKey(profile, key) });
  }
  return history;
}

export function getHydrationFillRatio(ml: number, targetMl = DAILY_HYDRATION_TARGET_ML): number {
  if (targetMl <= 0) return 0;
  return Math.min(1, Math.max(0, ml / targetMl));
}

/** Water height for the wave graphic. 0 ml sits low; the daily target fills near the top. Resets each local day. */
export function getHydrationWaveFill(ml: number, targetMl = DAILY_HYDRATION_TARGET_ML): number {
  const MIN_WAVE = 0.16;
  const MAX_WAVE = 0.88;
  return MIN_WAVE + (MAX_WAVE - MIN_WAVE) * getHydrationFillRatio(ml, targetMl);
}

export function formatHydrationMl(ml: number): string {
  return `${ml.toLocaleString()} ml`;
}

export function formatHydrationLiters(ml: number): string {
  const liters = ml / 1000;
  const rounded = Math.round(liters * 10) / 10;
  return `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1)} L`;
}

/** 'Today', 'Yesterday', then weekday plus short date for older days. */
export function formatHydrationHistoryDay(dateKey: string, from = new Date()): string {
  if (dateKey === getLocalDateKey(from)) return 'Today';

  const yesterday = new Date(from);
  yesterday.setDate(yesterday.getDate() - 1);
  if (dateKey === getLocalDateKey(yesterday)) return 'Yesterday';

  const [year, month, day] = dateKey.split('-').map(Number);
  const date = new Date(year, (month ?? 1) - 1, day ?? 1);
  return date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

export function formatHydrationLogTime(loggedAt: string): string {
  return new Date(loggedAt).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function sumHydrationLogs(logs: HydrationLogEntry[]): number {
  return logs.reduce((sum, entry) => sum + entry.ml, 0);
}
