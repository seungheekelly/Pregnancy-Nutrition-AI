/** Confidence for a scanned field — low means treat as empty on review. */
export type FieldConfidence = 'high' | 'low';

export type PregnancyType = 'singleton' | 'multiples';

export interface ExtractedLabValue {
  name: string;
  value: string;
  unit?: string;
  referenceRange?: string;
  flaggedAbnormal?: boolean;
}

export interface ExtractedPrescription {
  name: string;
  dosage?: string;
}

/** Raw extraction from a single document — before merge. */
export interface MedicalDocumentExtraction {
  firstName?: string;
  lastName?: string;
  displayName?: string;
  dateOfBirth?: string;
  trimester?: 1 | 2 | 3;
  weekOfPregnancy?: number;
  dueDate?: string;
  lmp?: string;
  weight?: string;
  height?: string;
  pregnancyType?: PregnancyType;
  prescriptions: ExtractedPrescription[];
  medicalConditions: string[];
  allergies: string[];
  labValues: ExtractedLabValue[];
  /** Legacy — kept for OpenAI fallback normalization */
  bloodWork: ExtractedLabValue[];
  /** Not a scan target — only populated by cloud fallback; ignored on merge */
  dietaryRestrictions: string[];
}

/** Per-field metadata after merging documents for the review screen. */
export interface FieldMeta {
  confidence: FieldConfidence;
  fromScan: boolean;
}

export interface MergedExtraction {
  data: MedicalDocumentExtraction;
  fieldMeta: {
    firstName?: FieldMeta;
    lastName?: FieldMeta;
    displayName?: FieldMeta;
    dueDate?: FieldMeta;
    lmp?: FieldMeta;
    weight?: FieldMeta;
    height?: FieldMeta;
    pregnancyType?: FieldMeta;
    weekOfPregnancy?: FieldMeta;
    trimester?: FieldMeta;
    prescriptions?: FieldMeta;
    medicalConditions?: FieldMeta;
    allergies?: FieldMeta;
    labValues?: FieldMeta;
  };
}

export const EMPTY_EXTRACTION: MedicalDocumentExtraction = {
  prescriptions: [],
  medicalConditions: [],
  allergies: [],
  labValues: [],
  bloodWork: [],
  dietaryRestrictions: [],
};
