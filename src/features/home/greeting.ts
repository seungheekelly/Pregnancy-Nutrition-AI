import type { BioDigitalTwin } from '@/src/features/bio-twin/types';
import { splitDisplayName } from '@/src/features/onboarding/name-utils';

export function getTimeOfDayGreeting(referenceDate = new Date()): 'morning' | 'afternoon' | 'evening' {
  const hour = referenceDate.getHours();
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}

export function getProfileFirstName(profile: BioDigitalTwin): string {
  const { settings } = profile;
  if (settings.firstName?.trim()) return settings.firstName.trim();

  if (settings.displayName?.trim()) {
    const { firstName } = splitDisplayName(settings.displayName);
    if (firstName) return firstName;
    return settings.displayName.trim();
  }

  return 'there';
}
