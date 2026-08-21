import type { BioDigitalTwin, CapacityLevel, CheckInSymptomEntry, DailyCheckIn, DailyFeeling } from '@/src/types';

import { checkInSymptomTags, getLocalDateKey, normalizeCheckInSymptoms } from './check-in-constants';
import { buildFeelingBanner } from './feeling-context';

export interface DailyBannerContent {
  headline: string;
  suggestion: string;
}

export function buildDailyBanner(profile: BioDigitalTwin): DailyBannerContent {
  return buildFeelingBanner(profile);
}

export function resolveCapacityFromCheckIn(
  feeling: DailyFeeling,
  symptoms: CheckInSymptomEntry[]
): { capacityLevel: CapacityLevel; goodEnoughModeEnabled: boolean } {
  if (feeling === 'good' || feeling === 'normal') {
    return { capacityLevel: 'normal', goodEnoughModeEnabled: false };
  }

  const tags = checkInSymptomTags(symptoms);

  if (tags.includes('nausea')) {
    return { capacityLevel: 'nausea', goodEnoughModeEnabled: false };
  }

  if (feeling === 'rough') {
    return { capacityLevel: 'good-enough', goodEnoughModeEnabled: true };
  }

  if (tags.includes('fatigue') || tags.includes('insomnia')) {
    return { capacityLevel: 'low', goodEnoughModeEnabled: false };
  }

  return { capacityLevel: 'low', goodEnoughModeEnabled: false };
}

export function getTodayCheckIn(profile: BioDigitalTwin): DailyCheckIn | null {
  const checkIn = profile.settings.dailyCheckIns?.[getLocalDateKey()] ?? null;
  if (!checkIn) return null;
  return { ...checkIn, symptoms: normalizeCheckInSymptoms(checkIn.symptoms) };
}
