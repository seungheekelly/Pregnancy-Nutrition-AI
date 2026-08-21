import type { BioDigitalTwin } from '@/src/features/bio-twin/types';
import { resolveCurrentPregnancyTiming } from '@/src/features/onboarding/pregnancy-dates';

/** Recompute gestational week and trimester from LMP or due date when available. */
export function withCurrentPregnancyTiming(
  profile: BioDigitalTwin,
  referenceDate = new Date()
): BioDigitalTwin {
  const timing = resolveCurrentPregnancyTiming(
    {
      lmp: profile.settings.lmp,
      dueDate: profile.dueDate,
      weekOfPregnancy: profile.weekOfPregnancy,
      trimester: profile.trimester,
    },
    referenceDate
  );

  if (
    timing.weekOfPregnancy === profile.weekOfPregnancy &&
    timing.trimester === profile.trimester
  ) {
    return profile;
  }

  return {
    ...profile,
    weekOfPregnancy: timing.weekOfPregnancy,
    trimester: timing.trimester,
  };
}
