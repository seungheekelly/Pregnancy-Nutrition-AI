import type { FieldMeta } from '@/src/lib/ai/extraction-types';

export type EssentialField =
  | 'dueDate'
  | 'weightHeight'
  | 'pregnancyType'
  | 'allergies'
  | 'dietaryRestrictions'
  | 'medications'
  | 'medicalConditions';

export interface ReviewDraftSnapshot {
  dueDate?: string;
  lmp?: string;
  weight?: string;
  height?: string;
  pregnancyType?: string;
  prescriptions: { length: number };
  medicalConditions: Array<{ confirmed: boolean }>;
  allergies: Array<{ confirmed: boolean }>;
  allergiesNoneConfirmed: boolean;
  conditionsNoneConfirmed: boolean;
  medicationsNoneConfirmed: boolean;
  documentsScanned?: boolean;
  extractionMeta: {
    dueDate?: FieldMeta;
    lmp?: FieldMeta;
    weight?: FieldMeta;
    height?: FieldMeta;
    pregnancyType?: FieldMeta;
  };
}

/** Show document values when we have them — not only when metadata says "high". */
export function showPrefilledDueDate(draft: ReviewDraftSnapshot): boolean {
  return !!(draft.dueDate?.trim() || draft.lmp?.trim());
}

export function showPrefilledWeightHeight(draft: ReviewDraftSnapshot): boolean {
  return !!(draft.weight?.trim() || draft.height?.trim());
}

export function showPrefilledPregnancyType(draft: ReviewDraftSnapshot): boolean {
  return !!draft.pregnancyType;
}

export function allergiesResolved(draft: ReviewDraftSnapshot): boolean {
  if (draft.allergiesNoneConfirmed) return true;
  if (draft.allergies.length === 0) return false;
  return draft.allergies.every((a) => a.confirmed);
}

export function conditionsResolved(draft: ReviewDraftSnapshot): boolean {
  if (draft.conditionsNoneConfirmed) return true;
  if (draft.medicalConditions.length === 0) return false;
  return draft.medicalConditions.every((c) => c.confirmed);
}

export function medicationsResolved(draft: ReviewDraftSnapshot): boolean {
  return draft.medicationsNoneConfirmed || draft.prescriptions.length > 0;
}

export function hasBlockingEssentials(draft: ReviewDraftSnapshot): boolean {
  if (!draft.dueDate?.trim() && !draft.lmp?.trim()) return true;
  if (!draft.weight?.trim() || !draft.height?.trim()) return true;
  if (!draft.pregnancyType) return true;
  if (!allergiesResolved(draft)) return true;
  if (!conditionsResolved(draft)) return true;
  if (!medicationsResolved(draft)) return true;
  return false;
}

export function countFilledEssentials(draft: ReviewDraftSnapshot): number {
  let count = 0;
  if (draft.dueDate?.trim() || draft.lmp?.trim()) count += 1;
  if (draft.weight?.trim() && draft.height?.trim()) count += 1;
  if (draft.pregnancyType) count += 1;
  if (allergiesResolved(draft)) count += 1;
  if (conditionsResolved(draft)) count += 1;
  if (medicationsResolved(draft)) count += 1;
  return count;
}
