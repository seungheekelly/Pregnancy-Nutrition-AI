import { combineName } from '@/src/features/onboarding/name-utils';

export interface ScanReviewDraftSlice {
  firstName?: string;
  lastName?: string;
  displayName?: string;
  dueDate?: string;
  lmp?: string;
  weight?: string;
  height?: string;
  pregnancyType?: 'singleton' | 'multiples';
  prescriptions: unknown[];
  medicalConditions: unknown[];
  allergies: unknown[];
  bloodWork: unknown[];
  documentsScanned: boolean;
}

export function buildScanReviewSummary(draft: ScanReviewDraftSlice): string[] {
  if (!draft.documentsScanned) return [];

  const lines: string[] = [];
  const patientName =
    combineName(draft.firstName ?? '', draft.lastName ?? '') || draft.displayName;
  if (patientName) lines.push(`Name: ${patientName}`);
  if (draft.dueDate) lines.push(`Due date: ${draft.dueDate}`);
  if (draft.lmp) lines.push(`Last period: ${draft.lmp}`);
  if (draft.weight || draft.height) {
    lines.push(`Size: ${[draft.weight, draft.height].filter(Boolean).join(', ')}`);
  }
  if (draft.pregnancyType) {
    lines.push(draft.pregnancyType === 'multiples' ? 'Multiples pregnancy' : 'Singleton pregnancy');
  }
  if (draft.prescriptions.length > 0) {
    lines.push(`${draft.prescriptions.length} medication${draft.prescriptions.length === 1 ? '' : 's'}`);
  }
  if (draft.medicalConditions.length > 0) {
    lines.push(`${draft.medicalConditions.length} condition${draft.medicalConditions.length === 1 ? '' : 's'}`);
  }
  if (draft.allergies.length > 0) {
    lines.push(`${draft.allergies.length} ${draft.allergies.length === 1 ? 'allergy' : 'allergies'}`);
  }
  if (draft.bloodWork.length > 0) {
    lines.push(`${draft.bloodWork.length} lab result${draft.bloodWork.length === 1 ? '' : 's'}`);
  }

  return lines;
}
