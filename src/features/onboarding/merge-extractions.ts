import { combineName } from '@/src/features/onboarding/name-utils';
import type {
  ExtractedLabValue,
  ExtractedPrescription,
  FieldConfidence,
  FieldMeta,
  MedicalDocumentExtraction,
  MergedExtraction,
} from '@/src/lib/ai/extraction-types';
import { EMPTY_EXTRACTION } from '@/src/lib/ai/extraction-types';

function meta(confidence: FieldConfidence, fromScan: boolean): FieldMeta {
  return { confidence, fromScan };
}

function isPresent(value: string | undefined): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function dedupeStrings(items: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of items) {
    const key = item.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(item.trim());
  }
  return result;
}

function dedupePrescriptions(items: ExtractedPrescription[]): ExtractedPrescription[] {
  const map = new Map<string, ExtractedPrescription>();
  for (const rx of items) {
    const key = rx.name.trim().toLowerCase();
    if (!key) continue;
    if (!map.has(key)) map.set(key, rx);
  }
  return [...map.values()];
}

function dedupeLabValues(items: ExtractedLabValue[]): ExtractedLabValue[] {
  const map = new Map<string, ExtractedLabValue>();
  for (const lab of items) {
    const key = lab.name.trim().toLowerCase();
    if (!key || !lab.value.trim()) continue;
    const existing = map.get(key);
    if (!existing) {
      map.set(key, lab);
      continue;
    }
    // Prefer the entry with more detail (reference range or abnormal flag).
    const existingScore = (existing.referenceRange ? 1 : 0) + (existing.flaggedAbnormal ? 1 : 0);
    const incomingScore = (lab.referenceRange ? 1 : 0) + (lab.flaggedAbnormal ? 1 : 0);
    if (incomingScore > existingScore) map.set(key, lab);
  }
  return [...map.values()];
}

function firstScalar<T extends string | number>(
  extractions: MedicalDocumentExtraction[],
  pick: (e: MedicalDocumentExtraction) => T | undefined
): T | undefined {
  for (const extraction of extractions) {
    const value = pick(extraction);
    if (value !== undefined && value !== '') return value;
  }
  return undefined;
}

function scalarConfidence(value: string | undefined, minLength = 2): FieldConfidence {
  if (!isPresent(value)) return 'low';
  return value.trim().length >= minLength ? 'high' : 'low';
}

function collectLabValues(extractions: MedicalDocumentExtraction[]): ExtractedLabValue[] {
  const combined: ExtractedLabValue[] = [];
  for (const extraction of extractions) {
    combined.push(...extraction.labValues, ...extraction.bloodWork);
  }
  return dedupeLabValues(combined);
}

/**
 * Merge per-document extractions into one draft profile.
 * Field priority when combining: medications → conditions → due date/LMP →
 * weight/height → pregnancy type → lab values → allergies.
 */
export function mergeExtractions(extractions: MedicalDocumentExtraction[]): MergedExtraction {
  if (extractions.length === 0) {
    return { data: { ...EMPTY_EXTRACTION }, fieldMeta: {} };
  }

  const prescriptions = dedupePrescriptions(extractions.flatMap((e) => e.prescriptions));
  const medicalConditions = dedupeStrings(extractions.flatMap((e) => e.medicalConditions));
  const dueDate = firstScalar(extractions, (e) => e.dueDate);
  const lmp = firstScalar(extractions, (e) => e.lmp);
  const weight = firstScalar(extractions, (e) => e.weight);
  const height = firstScalar(extractions, (e) => e.height);
  const pregnancyType = firstScalar(extractions, (e) => e.pregnancyType);
  const labValues = collectLabValues(extractions);
  const allergies = dedupeStrings(extractions.flatMap((e) => e.allergies));

  const weekOfPregnancy = firstScalar(extractions, (e) => e.weekOfPregnancy);
  const trimester = firstScalar(extractions, (e) => e.trimester);
  const firstName = firstScalar(extractions, (e) => e.firstName);
  const lastName = firstScalar(extractions, (e) => e.lastName);
  const displayName =
    firstScalar(extractions, (e) => e.displayName) ??
    (firstName || lastName ? combineName(firstName ?? '', lastName ?? '') : undefined);
  const dateOfBirth = firstScalar(extractions, (e) => e.dateOfBirth);

  const data: MedicalDocumentExtraction = {
    firstName,
    lastName,
    displayName,
    dateOfBirth,
    trimester,
    weekOfPregnancy,
    dueDate,
    lmp,
    weight,
    height,
    pregnancyType,
    prescriptions,
    medicalConditions,
    allergies,
    labValues,
    bloodWork: labValues,
    dietaryRestrictions: [],
  };

  const fieldMeta: MergedExtraction['fieldMeta'] = {};

  if (prescriptions.length > 0) {
    fieldMeta.prescriptions = meta('high', true);
  }
  if (medicalConditions.length > 0) {
    fieldMeta.medicalConditions = meta('high', true);
  }
  if (isPresent(dueDate)) {
    fieldMeta.dueDate = meta(scalarConfidence(dueDate), true);
  }
  if (isPresent(lmp)) {
    fieldMeta.lmp = meta(scalarConfidence(lmp), true);
  }
  if (isPresent(weight)) {
    fieldMeta.weight = meta(scalarConfidence(weight), true);
  }
  if (isPresent(height)) {
    fieldMeta.height = meta(scalarConfidence(height), true);
  }
  if (pregnancyType) {
    fieldMeta.pregnancyType = meta('high', true);
  }
  if (labValues.length > 0) {
    fieldMeta.labValues = meta('high', true);
  }
  if (allergies.length > 0) {
    fieldMeta.allergies = meta('high', true);
  }
  if (weekOfPregnancy !== undefined) {
    fieldMeta.weekOfPregnancy = meta('high', true);
  }
  if (trimester !== undefined) {
    fieldMeta.trimester = meta('high', true);
  }
  if (isPresent(firstName)) {
    fieldMeta.firstName = meta(scalarConfidence(firstName), true);
  }
  if (isPresent(lastName)) {
    fieldMeta.lastName = meta(scalarConfidence(lastName), true);
  }
  if (isPresent(displayName)) {
    fieldMeta.displayName = meta(scalarConfidence(displayName), true);
  }

  return { data, fieldMeta };
}
