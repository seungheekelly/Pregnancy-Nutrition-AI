import { getLocalDateKey } from '@/src/features/home/check-in-constants';
import { HYDRATION_SCHEDULE, type HydrationSlot } from '@/src/features/hydration/schedule';
import type { BioDigitalTwin } from '@/src/types';

export interface ActiveHydrationReminder {
  slot: HydrationSlot;
  tip: string;
}

function slotMinutes(slot: HydrationSlot): number {
  return slot.hour * 60 + slot.minute;
}

function nowMinutes(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

export function getDismissedHydrationSlots(profile: BioDigitalTwin, date = new Date()): string[] {
  const key = getLocalDateKey(date);
  return profile.settings.hydrationDismissedSlots?.[key] ?? [];
}

/** Slot ids at or before the acknowledged slot, merged with already-dismissed ids. */
export function mergeDismissedHydrationSlots(existing: string[], slotId: string): string[] {
  const acknowledgedSlot = HYDRATION_SCHEDULE.find((slot) => slot.id === slotId);
  if (!acknowledgedSlot) return existing;

  const acknowledgedMinutes = slotMinutes(acknowledgedSlot);
  const slotsToDismiss = HYDRATION_SCHEDULE.filter((slot) => slotMinutes(slot) <= acknowledgedMinutes).map(
    (slot) => slot.id
  );
  return [...new Set([...existing, ...slotsToDismiss])];
}

export function getActiveHydrationReminder(
  profile: BioDigitalTwin,
  date = new Date()
): ActiveHydrationReminder | null {
  if (!profile.settings.hydrationReminderEnabled) return null;

  const dismissed = getDismissedHydrationSlots(profile, date);
  const current = nowMinutes(date);

  const eligible = HYDRATION_SCHEDULE.filter((slot) => {
    if (dismissed.includes(slot.id)) return false;
    return slotMinutes(slot) <= current;
  });

  if (eligible.length === 0) return null;

  const slot = eligible[eligible.length - 1];
  return {
    slot,
    tip: slot.tip,
  };
}

export function getNextHydrationSlot(date = new Date()): HydrationSlot | null {
  const current = nowMinutes(date);
  return HYDRATION_SCHEDULE.find((slot) => slotMinutes(slot) > current) ?? null;
}
