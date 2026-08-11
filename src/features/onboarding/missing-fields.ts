export type MissingField = 'firstName' | 'lastName' | 'dateOfBirth' | 'trimester';

export interface OnboardingDraftSnapshot {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  documentsScanned: boolean;
}

export function getMissingFields(draft: OnboardingDraftSnapshot): MissingField[] {
  const missing: MissingField[] = [];
  if (!draft.firstName.trim()) missing.push('firstName');
  if (!draft.lastName.trim()) missing.push('lastName');
  if (!draft.dateOfBirth.trim()) missing.push('dateOfBirth');
  if (!draft.documentsScanned) missing.push('trimester');
  return missing;
}

export function hasMissingFields(draft: OnboardingDraftSnapshot): boolean {
  return getMissingFields(draft).length > 0;
}
