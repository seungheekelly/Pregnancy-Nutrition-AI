import type { BioDigitalTwin, BioDigitalTwinInput } from '@/src/features/bio-twin/types';
import type { AppSettings, LabResult, MealLog, Prescription, SymptomLog } from '@/src/types';
import { getDatabase } from '@/src/lib/storage/database';

const DEFAULT_SETTINGS: AppSettings = {
  hydrationReminderEnabled: false,
  goodEnoughModeEnabled: false,
  partnerModeEnabled: false,
  onboardingComplete: false,
};

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function parseJson<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export async function getProfile(): Promise<BioDigitalTwin | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{
    id: string;
    trimester: number;
    due_date: string | null;
    week_of_pregnancy: number;
    phase: string;
    capacity_level: string;
    dietary_restrictions: string;
    settings: string;
    created_at: string;
    updated_at: string;
  }>('SELECT * FROM profiles LIMIT 1');

  if (!row) return null;

  const prescriptions = await db.getAllAsync<{
    id: string;
    name: string;
    dosage: string | null;
    notes: string | null;
  }>('SELECT id, name, dosage, notes FROM prescriptions WHERE profile_id = ?', [row.id]);

  const bloodWork = await db.getAllAsync<{
    id: string;
    name: string;
    value: string;
    unit: string | null;
    reference_range: string | null;
    date: string | null;
    plain_language_explanation: string | null;
  }>(
    'SELECT id, name, value, unit, reference_range, date, plain_language_explanation FROM lab_results WHERE profile_id = ?',
    [row.id]
  );

  const mealLogs = await db.getAllAsync<{
    id: string;
    source: string;
    inferred_items: string;
    symptom_notes: string | null;
    emotional_tone: string | null;
    logged_at: string;
  }>(
    'SELECT id, source, inferred_items, symptom_notes, emotional_tone, logged_at FROM meal_logs WHERE profile_id = ? ORDER BY logged_at DESC',
    [row.id]
  );

  const symptoms = await db.getAllAsync<{
    id: string;
    symptom: string;
    severity: string | null;
    logged_at: string;
  }>('SELECT id, symptom, severity, logged_at FROM symptom_logs WHERE profile_id = ? ORDER BY logged_at DESC', [
    row.id,
  ]);

  return {
    id: row.id,
    trimester: row.trimester as 1 | 2 | 3,
    dueDate: row.due_date ?? undefined,
    weekOfPregnancy: row.week_of_pregnancy,
    phase: row.phase as 'pregnancy' | 'postpartum',
    capacityLevel: row.capacity_level as BioDigitalTwin['capacityLevel'],
    dietaryRestrictions: parseJson<string[]>(row.dietary_restrictions, []),
    settings: { ...DEFAULT_SETTINGS, ...parseJson<AppSettings>(row.settings, DEFAULT_SETTINGS) },
    prescriptions: prescriptions.map((p) => ({
      id: p.id,
      name: p.name,
      dosage: p.dosage ?? undefined,
      notes: p.notes ?? undefined,
    })),
    bloodWork: bloodWork.map((l) => ({
      id: l.id,
      name: l.name,
      value: l.value,
      unit: l.unit ?? undefined,
      referenceRange: l.reference_range ?? undefined,
      date: l.date ?? undefined,
      plainLanguageExplanation: l.plain_language_explanation ?? undefined,
    })),
    mealLogs: mealLogs.map((m) => ({
      id: m.id,
      source: m.source as MealLog['source'],
      inferredItems: parseJson<string[]>(m.inferred_items, []),
      symptomNotes: m.symptom_notes ?? undefined,
      emotionalTone: m.emotional_tone ?? undefined,
      loggedAt: m.logged_at,
    })),
    symptoms: symptoms.map((s) => ({
      id: s.id,
      symptom: s.symptom,
      severity: (s.severity as SymptomLog['severity']) ?? undefined,
      loggedAt: s.logged_at,
    })),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function saveProfile(input: BioDigitalTwinInput): Promise<BioDigitalTwin> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const existing = await getProfile();
  const id = existing?.id ?? generateId();

  if (existing) {
    await db.runAsync(
      `UPDATE profiles SET
        trimester = ?, due_date = ?, week_of_pregnancy = ?, phase = ?,
        capacity_level = ?, dietary_restrictions = ?, settings = ?, updated_at = ?
      WHERE id = ?`,
      [
        input.trimester,
        input.dueDate ?? null,
        input.weekOfPregnancy,
        input.phase,
        input.capacityLevel,
        JSON.stringify(input.dietaryRestrictions),
        JSON.stringify(input.settings),
        now,
        id,
      ]
    );
    await db.runAsync('DELETE FROM prescriptions WHERE profile_id = ?', [id]);
    await db.runAsync('DELETE FROM lab_results WHERE profile_id = ?', [id]);
  } else {
    await db.runAsync(
      `INSERT INTO profiles (id, trimester, due_date, week_of_pregnancy, phase, capacity_level, dietary_restrictions, settings, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        input.trimester,
        input.dueDate ?? null,
        input.weekOfPregnancy,
        input.phase,
        input.capacityLevel,
        JSON.stringify(input.dietaryRestrictions),
        JSON.stringify(input.settings),
        now,
        now,
      ]
    );
  }

  for (const rx of input.prescriptions) {
    await db.runAsync(
      'INSERT INTO prescriptions (id, profile_id, name, dosage, notes) VALUES (?, ?, ?, ?, ?)',
      [rx.id || generateId(), id, rx.name, rx.dosage ?? null, rx.notes ?? null]
    );
  }

  for (const lab of input.bloodWork) {
    await db.runAsync(
      `INSERT INTO lab_results (id, profile_id, name, value, unit, reference_range, date, plain_language_explanation)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        lab.id || generateId(),
        id,
        lab.name,
        lab.value,
        lab.unit ?? null,
        lab.referenceRange ?? null,
        lab.date ?? null,
        lab.plainLanguageExplanation ?? null,
      ]
    );
  }

  const saved = await getProfile();
  if (!saved) throw new Error('Failed to save profile');
  return saved;
}

export async function updateProfileSettings(settings: Partial<AppSettings>): Promise<BioDigitalTwin | null> {
  const profile = await getProfile();
  if (!profile) return null;
  return saveProfile({
    ...profile,
    settings: { ...profile.settings, ...settings },
  });
}

export async function updateCapacityLevel(level: BioDigitalTwin['capacityLevel']): Promise<BioDigitalTwin | null> {
  const profile = await getProfile();
  if (!profile) return null;
  return saveProfile({ ...profile, capacityLevel: level });
}

export async function addMealLog(log: Omit<MealLog, 'id'>): Promise<BioDigitalTwin | null> {
  const profile = await getProfile();
  if (!profile) return null;

  const db = await getDatabase();
  const id = generateId();
  await db.runAsync(
    `INSERT INTO meal_logs (id, profile_id, source, inferred_items, symptom_notes, emotional_tone, logged_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      profile.id,
      log.source,
      JSON.stringify(log.inferredItems),
      log.symptomNotes ?? null,
      log.emotionalTone ?? null,
      log.loggedAt,
    ]
  );
  return getProfile();
}

export async function addPrescription(prescription: Omit<Prescription, 'id'>): Promise<BioDigitalTwin | null> {
  const profile = await getProfile();
  if (!profile) return null;
  return saveProfile({
    ...profile,
    prescriptions: [...profile.prescriptions, { ...prescription, id: generateId() }],
  });
}

export async function addLabResult(lab: Omit<LabResult, 'id'>): Promise<BioDigitalTwin | null> {
  const profile = await getProfile();
  if (!profile) return null;
  return saveProfile({
    ...profile,
    bloodWork: [...profile.bloodWork, { ...lab, id: generateId() }],
  });
}
