import type { MedicalDocumentExtraction } from '@/src/lib/ai/extraction-types';
import { EMPTY_EXTRACTION } from '@/src/lib/ai/extraction-types';
import { resolvePatientNames } from '@/src/features/onboarding/name-utils';
import type { Trimester } from '@/src/types';

export const MEDICAL_PARSE_SYSTEM_PROMPT = `You extract structured health information from photos of medical documents (prescriptions, lab results, pregnancy charts, intake forms).

Rules:
- ONLY include information you can clearly read in the image(s).
- If a field is not visible or unclear, omit it — never guess or invent values.
- Do NOT extract dietary preferences, activity level, or region/cuisine — those are entered manually.
- trimester must be 1, 2, or 3 if inferable from gestational age or document text.
- weekOfPregnancy must be a plausible pregnancy week (1–42) if readable.
- pregnancyType must be "singleton" or "multiples" if stated.
- labValues / bloodWork: extract any lab test name and value you can read, with unit and reference range when visible.
- Patient name: look for labels like "Patient Name", "Name", or the name at the top of intake forms and lab reports.
- firstName and lastName: split the patient's name when both parts are clearly readable. If only a full name is visible, use displayName instead.
- Return JSON matching this shape exactly:
{
  "firstName": string | omitted,
  "lastName": string | omitted,
  "displayName": string | omitted,
  "dateOfBirth": string | omitted,
  "trimester": 1 | 2 | 3 | omitted,
  "weekOfPregnancy": number | omitted,
  "dueDate": string | omitted,
  "lmp": string | omitted,
  "weight": string | omitted,
  "height": string | omitted,
  "pregnancyType": "singleton" | "multiples" | omitted,
  "prescriptions": [{ "name": string, "dosage": string | omitted }],
  "medicalConditions": string[],
  "allergies": string[],
  "labValues": [{ "name": string, "value": string, "unit": string | omitted, "referenceRange": string | omitted, "flaggedAbnormal": boolean | omitted }],
  "bloodWork": same as labValues,
  "dietaryRestrictions": []
}`;

function normalizeLabArray(raw: unknown): MedicalDocumentExtraction['labValues'] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => !!item && typeof item === 'object')
    .map((item) => ({
      name: String(item.name ?? '').trim(),
      value: String(item.value ?? '').trim(),
      unit: typeof item.unit === 'string' ? item.unit.trim() : undefined,
      referenceRange: typeof item.referenceRange === 'string' ? item.referenceRange.trim() : undefined,
      flaggedAbnormal: item.flaggedAbnormal === true,
    }))
    .filter((item) => item.name.length > 0 && item.value.length > 0);
}

function normalizeStringArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

export function normalizeMedicalExtraction(raw: unknown): MedicalDocumentExtraction {
  const data = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;

  const trimester = data.trimester;
  const week = data.weekOfPregnancy;
  const pregnancyType = data.pregnancyType;

  const labValues = normalizeLabArray(data.labValues ?? data.bloodWork);
  const names = resolvePatientNames(data);

  return {
    firstName: names.firstName,
    lastName: names.lastName,
    displayName: names.displayName,
    dateOfBirth: typeof data.dateOfBirth === 'string' ? data.dateOfBirth.trim() : undefined,
    trimester: trimester === 1 || trimester === 2 || trimester === 3 ? (trimester as Trimester) : undefined,
    weekOfPregnancy: typeof week === 'number' && week >= 1 && week <= 42 ? Math.round(week) : undefined,
    dueDate: typeof data.dueDate === 'string' ? data.dueDate.trim() : undefined,
    lmp: typeof data.lmp === 'string' ? data.lmp.trim() : undefined,
    weight: typeof data.weight === 'string' ? data.weight.trim() : undefined,
    height: typeof data.height === 'string' ? data.height.trim() : undefined,
    pregnancyType: pregnancyType === 'singleton' || pregnancyType === 'multiples' ? pregnancyType : undefined,
    prescriptions: Array.isArray(data.prescriptions)
      ? data.prescriptions
          .filter((item): item is Record<string, unknown> => !!item && typeof item === 'object')
          .map((item) => ({
            name: String(item.name ?? '').trim(),
            dosage: typeof item.dosage === 'string' ? item.dosage.trim() : undefined,
          }))
          .filter((item) => item.name.length > 0)
      : [],
    medicalConditions: normalizeStringArray(data.medicalConditions),
    allergies: normalizeStringArray(data.allergies),
    labValues,
    bloodWork: labValues,
    dietaryRestrictions: [],
  };
}

export function isExtractionEmpty(data: MedicalDocumentExtraction): boolean {
  return (
    !data.firstName &&
    !data.lastName &&
    !data.displayName &&
    !data.dateOfBirth &&
    !data.trimester &&
    !data.weekOfPregnancy &&
    !data.dueDate &&
    !data.lmp &&
    !data.weight &&
    !data.height &&
    !data.pregnancyType &&
    data.prescriptions.length === 0 &&
    data.medicalConditions.length === 0 &&
    data.allergies.length === 0 &&
    data.labValues.length === 0 &&
    data.bloodWork.length === 0
  );
}

export function emptyExtraction(): MedicalDocumentExtraction {
  return { ...EMPTY_EXTRACTION };
}
