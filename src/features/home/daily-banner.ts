import type { BioDigitalTwin, CapacityLevel, CheckInSymptomTag, DailyCheckIn, DailyFeeling } from '@/src/types';

import { getLocalDateKey, getYesterdayDateKey } from './check-in-constants';

export interface DailyBannerContent {
  headline: string;
  suggestion: string;
}

const SYMPTOM_LABELS: Record<CheckInSymptomTag, string> = {
  nausea: 'nausea',
  dizzy: 'dizziness',
  exhausted: 'fatigue',
  'no-sleep': 'poor sleep',
  headache: 'headaches',
  heartburn: 'heartburn',
  cramping: 'cramping',
};

function describeSymptoms(symptoms: CheckInSymptomTag[]): string {
  if (symptoms.length === 0) return '';
  return symptoms.map((tag) => SYMPTOM_LABELS[tag]).join(', ');
}

function getYesterdayCheckIn(profile: BioDigitalTwin): DailyCheckIn | null {
  const key = getYesterdayDateKey();
  return profile.settings.dailyCheckIns?.[key] ?? null;
}

function getYesterdayMealLogs(profile: BioDigitalTwin) {
  const key = getYesterdayDateKey();
  return profile.mealLogs.filter((log) => log.loggedAt.startsWith(key));
}

export function buildDailyBanner(profile: BioDigitalTwin): DailyBannerContent {
  const yesterday = getYesterdayCheckIn(profile);
  const yesterdayMeals = getYesterdayMealLogs(profile);

  if (!yesterday && yesterdayMeals.length === 0) {
    return {
      headline: 'Take today one step at a time.',
      suggestion: 'A few sips of water and something gentle when you are ready is enough to start.',
    };
  }

  if (yesterday?.feeling === 'rough') {
    const detail = describeSymptoms(yesterday.symptoms);
    return {
      headline: "Yesterday was a tough day — let's ease back in gently today.",
      suggestion: detail.includes('nausea')
        ? 'Keep bland snacks nearby — crackers or ginger tea may sit easier.'
        : detail.includes('no-sleep') || detail.includes('exhausted')
          ? 'Small, easy bites beat trying to catch up on meals all at once.'
          : 'One small nourishing choice is plenty for now — no pressure to do more.',
    };
  }

  if (yesterday?.feeling === 'off') {
    const detail = describeSymptoms(yesterday.symptoms);
    return {
      headline: 'Yesterday felt a little harder — go gently today.',
      suggestion: detail.includes('nausea')
        ? 'Cold or room-temperature foods often feel easier than hot meals.'
        : 'A light snack with protein may help you feel steadier this morning.',
    };
  }

  if (yesterday?.feeling === 'good' || yesterday?.feeling === 'normal') {
    return {
      headline: 'You showed up for yourself yesterday — keep that same steady pace today.',
      suggestion:
        yesterdayMeals.length === 0
          ? 'Logging even one meal today helps us tailor suggestions as you go.'
          : 'A glass of water now sets you up well for the rest of the day.',
    };
  }

  if (yesterdayMeals.some((meal) => meal.symptomNotes?.toLowerCase().includes('nausea'))) {
    return {
      headline: "Yesterday looked rough on the food front — let's keep today gentle.",
      suggestion: 'Plain carbs and hydration first — you can build from there when you feel ready.',
    };
  }

  return {
    headline: 'New day — meet yourself where you are.',
    suggestion: 'One small thing that sounds doable is a win today.',
  };
}

export function resolveCapacityFromCheckIn(
  feeling: DailyFeeling,
  symptoms: CheckInSymptomTag[]
): { capacityLevel: CapacityLevel; goodEnoughModeEnabled: boolean } {
  if (feeling === 'good' || feeling === 'normal') {
    return { capacityLevel: 'normal', goodEnoughModeEnabled: false };
  }

  if (symptoms.includes('nausea')) {
    return { capacityLevel: 'nausea', goodEnoughModeEnabled: false };
  }

  if (feeling === 'rough') {
    return { capacityLevel: 'good-enough', goodEnoughModeEnabled: true };
  }

  if (symptoms.includes('exhausted') || symptoms.includes('no-sleep')) {
    return { capacityLevel: 'low', goodEnoughModeEnabled: false };
  }

  return { capacityLevel: 'low', goodEnoughModeEnabled: false };
}

export function getTodayCheckIn(profile: BioDigitalTwin): DailyCheckIn | null {
  return profile.settings.dailyCheckIns?.[getLocalDateKey()] ?? null;
}
