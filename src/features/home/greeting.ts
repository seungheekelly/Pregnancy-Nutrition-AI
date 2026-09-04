import type { BioDigitalTwin } from '@/src/features/bio-twin/types';
import { combineName, splitDisplayName } from '@/src/features/onboarding/name-utils';

export function getTimeOfDayGreeting(referenceDate = new Date()): 'morning' | 'afternoon' | 'evening' {
  const hour = referenceDate.getHours();
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}

/** Companion dashboard greeting: Hi [companion], [mom] is */
export function getCompanionViewGreeting(mainUserFirstName: string, companionName?: string): string {
  const mom = mainUserFirstName.trim() || 'there';
  const companion = splitDisplayName(companionName ?? '').firstName;
  if (companion) return `Hi ${companion}, ${mom} is`;
  return `Hi, ${mom} is`;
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

export function getProfileDisplayName(profile: BioDigitalTwin): string {
  const { settings } = profile;
  const combined = combineName(settings.firstName ?? '', settings.lastName ?? '');
  if (combined) return combined;
  if (settings.displayName?.trim()) return settings.displayName.trim();
  return 'Your profile';
}

export function getProfileInitials(profile: BioDigitalTwin): string {
  const { settings } = profile;
  const first = settings.firstName?.trim() || splitDisplayName(settings.displayName ?? '').firstName;
  const last = settings.lastName?.trim() || splitDisplayName(settings.displayName ?? '').lastName;
  const letters = `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
  if (letters.trim()) return letters;
  return 'M';
}
