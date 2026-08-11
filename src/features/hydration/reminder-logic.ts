import { getLocalDateKey } from '@/src/features/home/check-in-constants';
import { getTodayCheckIn } from '@/src/features/home/daily-banner';
import {
  CONDITION_HYDRATION_TIPS,
  HYDRATION_QUESTIONS,
  HYDRATION_SCHEDULE,
  MORNING_SICKNESS_HYDRATION_TIPS,
  TRIMESTER_HYDRATION_TIPS,
  type HydrationSlot,
} from '@/src/features/hydration/schedule';
import type { BioDigitalTwin, CheckInSymptomTag, Trimester } from '@/src/types';

export interface ActiveHydrationReminder {
  slot: HydrationSlot;
  question: string;
  tip: string;
}

function slotMinutes(slot: HydrationSlot): number {
  return slot.hour * 60 + slot.minute;
}

function nowMinutes(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

function dayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export function getDismissedHydrationSlots(profile: BioDigitalTwin, date = new Date()): string[] {
  const key = getLocalDateKey(date);
  return profile.settings.hydrationDismissedSlots?.[key] ?? [];
}

function hasMorningSickness(profile: BioDigitalTwin): boolean {
  if (profile.capacityLevel === 'nausea') return true;
  const checkIn = getTodayCheckIn(profile);
  if (!checkIn) return false;
  return checkIn.symptoms.includes('nausea');
}

function pickConditionTip(symptoms: CheckInSymptomTag[], date: Date): string | null {
  for (const symptom of symptoms) {
    if (CONDITION_HYDRATION_TIPS[symptom]) {
      return CONDITION_HYDRATION_TIPS[symptom];
    }
  }
  if (symptoms.length === 0) return null;
  const index = dayOfYear(date) % symptoms.length;
  return CONDITION_HYDRATION_TIPS[symptoms[index]] ?? null;
}

function pickQuestion(slot: HydrationSlot, date: Date): string {
  const index = (dayOfYear(date) * 11 + slotMinutes(slot)) % HYDRATION_QUESTIONS.length;
  return HYDRATION_QUESTIONS[index];
}

function pickMorningSicknessTip(date: Date): string {
  const index = dayOfYear(date) % MORNING_SICKNESS_HYDRATION_TIPS.length;
  return MORNING_SICKNESS_HYDRATION_TIPS[index];
}

function buildTip(profile: BioDigitalTwin, slot: HydrationSlot, date: Date): string {
  const trimester = profile.trimester as Trimester;
  const checkIn = getTodayCheckIn(profile);
  const symptoms = checkIn?.symptoms ?? [];

  const conditionTip = pickConditionTip(symptoms, date);
  if (conditionTip) return conditionTip;

  if (hasMorningSickness(profile)) {
    return pickMorningSicknessTip(date);
  }

  if (slot.id === 'pre-bed' && trimester === 3) {
    return 'Third trimester: just a small sip — taper before bed for easier sleep.';
  }

  if (trimester === 2 && ['mid-morning', 'mid-afternoon', 'post-lunch'].includes(slot.id)) {
    return `${slot.tip} ${TRIMESTER_HYDRATION_TIPS[2]}`;
  }

  if (trimester === 1 && ['wake', 'post-breakfast', 'mid-morning'].includes(slot.id)) {
    return `${slot.tip} ${TRIMESTER_HYDRATION_TIPS[1]}`;
  }

  if (trimester === 3 && ['late-afternoon', 'pre-dinner', 'post-dinner', 'pre-bed'].includes(slot.id)) {
    return `${slot.tip} ${TRIMESTER_HYDRATION_TIPS[3]}`;
  }

  return slot.tip;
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
    question: pickQuestion(slot, date),
    tip: buildTip(profile, slot, date),
  };
}

export function getNextHydrationSlot(date = new Date()): HydrationSlot | null {
  const current = nowMinutes(date);
  return HYDRATION_SCHEDULE.find((slot) => slotMinutes(slot) > current) ?? null;
}
