import { getLocalDateKey } from '@/src/features/home/check-in-constants';
import type { BioDigitalTwin, HydrationLogEntry, HydrationLogSource } from '@/src/types';

/** ACOG 8–12 cups/day; ~10 cups × 240 ml as a gentle daily beverage target. */
export const DAILY_HYDRATION_TARGET_ML = 2400;

export const HYDRATION_LOG_PRESETS = [
  { id: 'sip' as const, label: 'Sip', ml: 50 },
  { id: 'glass' as const, label: 'Glass', ml: 200 },
  { id: 'bottle' as const, label: 'Bottle', ml: 500 },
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
  const key = getLocalDateKey(date);
  const logs = profile.settings.hydrationLogs?.[key];
  if (logs && logs.length > 0) {
    return logs.reduce((sum, entry) => sum + entry.ml, 0);
  }
  return profile.settings.hydrationIntakeMl?.[key] ?? 0;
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

export function formatHydrationLogTime(loggedAt: string): string {
  return new Date(loggedAt).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function sumHydrationLogs(logs: HydrationLogEntry[]): number {
  return logs.reduce((sum, entry) => sum + entry.ml, 0);
}
