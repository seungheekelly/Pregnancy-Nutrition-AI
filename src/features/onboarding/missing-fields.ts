export type MissingField = 'displayName' | 'dateOfBirth' | 'trimester';

export interface OnboardingDraftSnapshot {
  displayName: string;
  dateOfBirth: string;
  documentsScanned: boolean;
}

export function getMissingFields(draft: OnboardingDraftSnapshot): MissingField[] {
  const missing: MissingField[] = [];
  if (!draft.displayName.trim()) missing.push('displayName');
  if (!draft.dateOfBirth.trim()) missing.push('dateOfBirth');
  if (!draft.documentsScanned) missing.push('trimester');
  return missing;
}

export function hasMissingFields(draft: OnboardingDraftSnapshot): boolean {
  return getMissingFields(draft).length > 0;
}
