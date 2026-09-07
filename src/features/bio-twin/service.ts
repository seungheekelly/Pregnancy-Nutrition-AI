import type { BioDigitalTwin, BioDigitalTwinInput } from '@/src/features/bio-twin/types';
import { withCurrentPregnancyTiming } from '@/src/features/bio-twin/pregnancy-timing';
import type { AppSettings, CheckInSymptomEntry, DailyFeeling, HydrationLogSource, LabResult, MealLog, MealSlot, Prescription, SymptomLog, SymptomLogDraft } from '@/src/types';
import { resolveCapacityFromCheckIn } from '@/src/features/home/daily-banner';
import { feelingFromSymptoms, formatSymptomLabel, getLocalDateKey, normalizeCheckInSymptoms } from '@/src/features/home/check-in-constants';
import { getActiveHydrationReminder, mergeDismissedHydrationSlots } from '@/src/features/hydration/reminder-logic';
import { addCustomItemToMealPlans, addItemToMealPlans, addSavedMeal, removeItemFromMealPlans, removeSavedMeal, updateMealPlanItemSlot } from '@/src/features/meals/recipe-catalog';
import { persistMealLogImageForStorage } from '@/src/features/onboarding/image-utils';
import { getDatabase } from '@/src/lib/storage/database';

const DEFAULT_SETTINGS: AppSettings = {
  hydrationReminderEnabled: true,
  goodEnoughModeEnabled: false,
  partnerModeEnabled: false,
  onboardingComplete: false,
};

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function parseJson<T>(value: string | null | undefined, fallback: T): T {
  if (value == null || value === '') return fallback;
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
    meal_slot: string | null;
    image_uri: string | null;
    macros_json: string | null;
    title: string | null;
    recipe_id: string | null;
    nutrients_json: string | null;
  }>(
    'SELECT id, source, inferred_items, symptom_notes, emotional_tone, logged_at, meal_slot, image_uri, macros_json, title, recipe_id, nutrients_json FROM meal_logs WHERE profile_id = ? ORDER BY logged_at DESC',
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

  return withCurrentPregnancyTiming({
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
      title: m.title?.trim() ? m.title.trim() : undefined,
      symptomNotes: m.symptom_notes ?? undefined,
      emotionalTone: m.emotional_tone ?? undefined,
      loggedAt: m.logged_at,
      mealSlot: (m.meal_slot as MealLog['mealSlot']) ?? undefined,
      imageUri: m.image_uri ?? undefined,
      recipeId: m.recipe_id ?? undefined,
      fdcNutrients: parseJson<MealLog['fdcNutrients']>(m.nutrients_json, null) ?? undefined,
      macros: parseJson<MealLog['macros'] | null>(m.macros_json, null) ?? undefined,
    })),
    symptoms: symptoms.map((s) => ({
      id: s.id,
      symptom: s.symptom,
      severity: (s.severity as SymptomLog['severity']) ?? undefined,
      loggedAt: s.logged_at,
    })),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  });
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

export async function addMealPlanItem(
  recipeId: string,
  slot: MealSlot,
  date = new Date()
): Promise<BioDigitalTwin | null> {
  const profile = await getProfile();
  if (!profile) return null;
  return saveProfile({
    ...profile,
    settings: {
      ...profile.settings,
      mealPlans: addItemToMealPlans(profile.settings.mealPlans, recipeId, slot, date),
    },
  });
}

export async function addCustomMealPlanItem(
  title: string,
  slot: MealSlot,
  date = new Date()
): Promise<BioDigitalTwin | null> {
  const profile = await getProfile();
  if (!profile) return null;
  return saveProfile({
    ...profile,
    settings: {
      ...profile.settings,
      mealPlans: addCustomItemToMealPlans(profile.settings.mealPlans, title, slot, date),
    },
  });
}

export async function removeMealPlanItem(itemId: string): Promise<BioDigitalTwin | null> {
  const profile = await getProfile();
  if (!profile) return null;
  return saveProfile({
    ...profile,
    settings: {
      ...profile.settings,
      mealPlans: removeItemFromMealPlans(profile.settings.mealPlans, itemId),
    },
  });
}

export async function updateMealPlanItemSlotForProfile(
  itemId: string,
  slot: MealSlot
): Promise<BioDigitalTwin | null> {
  const profile = await getProfile();
  if (!profile) return null;
  return saveProfile({
    ...profile,
    settings: {
      ...profile.settings,
      mealPlans: updateMealPlanItemSlot(profile.settings.mealPlans, itemId, slot),
    },
  });
}

export async function saveMeal(
  recipeId: string,
  defaultSlot: MealSlot
): Promise<BioDigitalTwin | null> {
  const profile = await getProfile();
  if (!profile) return null;
  return saveProfile({
    ...profile,
    settings: {
      ...profile.settings,
      savedMeals: addSavedMeal(profile.settings.savedMeals, recipeId, defaultSlot),
    },
  });
}

export async function unsaveMeal(recipeId: string): Promise<BioDigitalTwin | null> {
  const profile = await getProfile();
  if (!profile) return null;
  return saveProfile({
    ...profile,
    settings: {
      ...profile.settings,
      savedMeals: removeSavedMeal(profile.settings.savedMeals, recipeId),
    },
  });
}

export async function updateCapacityLevel(level: BioDigitalTwin['capacityLevel']): Promise<BioDigitalTwin | null> {
  const profile = await getProfile();
  if (!profile) return null;
  return saveProfile({ ...profile, capacityLevel: level });
}

export async function addMealLog(
  log: Omit<MealLog, 'id'>
): Promise<{ profile: BioDigitalTwin; id: string } | null> {
  const profile = await getProfile();
  if (!profile) return null;

  const db = await getDatabase();
  const id = generateId();
  const imageUri = await persistMealLogImageForStorage(log.imageUri, id);
  await db.runAsync(
    `INSERT INTO meal_logs (id, profile_id, source, inferred_items, symptom_notes, emotional_tone, logged_at, meal_slot, image_uri, macros_json, title, recipe_id, nutrients_json)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      profile.id,
      log.source,
      JSON.stringify(log.inferredItems),
      log.symptomNotes ?? null,
      log.emotionalTone ?? null,
      log.loggedAt,
      log.mealSlot ?? null,
      imageUri ?? null,
      log.macros ? JSON.stringify(log.macros) : null,
      log.title?.trim() ? log.title.trim() : null,
      log.recipeId ?? null,
      log.fdcNutrients ? JSON.stringify(log.fdcNutrients) : null,
    ]
  );
  const updated = await getProfile();
  if (!updated) return null;
  return { profile: updated, id };
}

export async function updateMealLogSlot(
  mealId: string,
  mealSlot: NonNullable<MealLog['mealSlot']>
): Promise<BioDigitalTwin | null> {
  return updateMealLog(mealId, { mealSlot });
}

export async function updateMealLog(
  mealId: string,
  patch: Partial<
    Pick<MealLog, 'mealSlot' | 'loggedAt' | 'inferredItems' | 'imageUri' | 'macros' | 'title' | 'fdcNutrients'>
  >
): Promise<BioDigitalTwin | null> {
  const profile = await getProfile();
  if (!profile) return null;

  const existing = profile.mealLogs.find((meal) => meal.id === mealId);
  if (!existing) return null;

  const db = await getDatabase();
  const next = {
    mealSlot: patch.mealSlot ?? existing.mealSlot ?? null,
    loggedAt: patch.loggedAt ?? existing.loggedAt,
    inferredItems: patch.inferredItems ?? existing.inferredItems,
    imageUri: patch.imageUri !== undefined ? patch.imageUri : existing.imageUri,
    macros: patch.macros !== undefined ? patch.macros : existing.macros,
    fdcNutrients: patch.fdcNutrients !== undefined ? patch.fdcNutrients : existing.fdcNutrients,
    title:
      patch.title !== undefined
        ? patch.title
        : patch.inferredItems
          ? null
          : existing.title,
  };

  await db.runAsync(
    `UPDATE meal_logs SET meal_slot = ?, logged_at = ?, inferred_items = ?, image_uri = ?, macros_json = ?, title = ?, nutrients_json = ?
     WHERE id = ?`,
    [
      next.mealSlot,
      next.loggedAt,
      JSON.stringify(next.inferredItems),
      next.imageUri ?? null,
      next.macros ? JSON.stringify(next.macros) : null,
      next.title?.trim() ? next.title.trim() : null,
      next.fdcNutrients ? JSON.stringify(next.fdcNutrients) : null,
      mealId,
    ]
  );
  return getProfile();
}

export async function deleteMealLog(mealId: string): Promise<BioDigitalTwin | null> {
  const profile = await getProfile();
  if (!profile) return null;

  const db = await getDatabase();
  await db.runAsync('DELETE FROM meal_logs WHERE id = ?', [mealId]);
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

export async function addSymptomLog(log: Omit<SymptomLog, 'id'>): Promise<BioDigitalTwin | null> {
  const profile = await getProfile();
  if (!profile) return null;

  const db = await getDatabase();
  const id = generateId();
  await db.runAsync(
    'INSERT INTO symptom_logs (id, profile_id, symptom, severity, logged_at) VALUES (?, ?, ?, ?, ?)',
    [id, profile.id, log.symptom, log.severity ?? null, log.loggedAt]
  );
  return getProfile();
}

export async function submitDailyCheckIn(
  feeling: DailyFeeling,
  symptoms: CheckInSymptomEntry[] = []
): Promise<BioDigitalTwin | null> {
  const profile = await getProfile();
  if (!profile) return null;

  const dateKey = getLocalDateKey();
  const now = new Date().toISOString();
  const checkIn = {
    date: dateKey,
    feeling,
    symptoms,
    completedAt: now,
  };

  const { capacityLevel, goodEnoughModeEnabled } = resolveCapacityFromCheckIn(feeling, symptoms);
  const dailyCheckIns = { ...(profile.settings.dailyCheckIns ?? {}), [dateKey]: checkIn };

  await saveProfile({
    ...profile,
    capacityLevel,
    settings: {
      ...profile.settings,
      goodEnoughModeEnabled,
      dailyCheckIns,
    },
  });

  const db = await getDatabase();
  for (const symptom of symptoms) {
    await db.runAsync(
      'INSERT INTO symptom_logs (id, profile_id, symptom, severity, logged_at) VALUES (?, ?, ?, ?, ?)',
      [symptom.id || generateId(), profile.id, formatSymptomLabel(symptom), symptom.severity, symptom.loggedAt || now]
    );
  }

  return getProfile();
}

async function persistDailySymptoms(
  profile: BioDigitalTwin,
  symptoms: CheckInSymptomEntry[]
): Promise<BioDigitalTwin> {
  const dateKey = getLocalDateKey();
  const now = new Date().toISOString();
  const feeling = feelingFromSymptoms(symptoms);
  const { capacityLevel, goodEnoughModeEnabled } = resolveCapacityFromCheckIn(feeling, symptoms);
  const existing = profile.settings.dailyCheckIns?.[dateKey];

  return saveProfile({
    ...profile,
    capacityLevel,
    settings: {
      ...profile.settings,
      goodEnoughModeEnabled,
      dailyCheckIns: {
        ...(profile.settings.dailyCheckIns ?? {}),
        [dateKey]: {
          date: dateKey,
          feeling,
          symptoms,
          completedAt: existing?.completedAt ?? now,
        },
      },
    },
  });
}

export async function logDailySymptom(draft: SymptomLogDraft): Promise<BioDigitalTwin | null> {
  const profile = await getProfile();
  if (!profile) return null;

  const now = new Date().toISOString();
  const id = generateId();
  const note = draft.note?.trim();
  const customLabel = draft.customLabel?.trim();
  const entry: CheckInSymptomEntry = {
    id,
    tag: draft.tag,
    severity: draft.severity,
    note: note || undefined,
    customLabel: customLabel || undefined,
    loggedAt: now,
  };

  const dateKey = getLocalDateKey();
  const current = normalizeCheckInSymptoms(profile.settings.dailyCheckIns?.[dateKey]?.symptoms);

  const db = await getDatabase();
  await db.runAsync(
    'INSERT INTO symptom_logs (id, profile_id, symptom, severity, logged_at) VALUES (?, ?, ?, ?, ?)',
    [id, profile.id, formatSymptomLabel(entry), entry.severity, now]
  );

  return persistDailySymptoms(profile, [...current, entry]);
}

export async function deleteDailySymptom(entryId: string): Promise<BioDigitalTwin | null> {
  const profile = await getProfile();
  if (!profile) return null;

  const dateKey = getLocalDateKey();
  const current = normalizeCheckInSymptoms(profile.settings.dailyCheckIns?.[dateKey]?.symptoms);

  const db = await getDatabase();
  await db.runAsync('DELETE FROM symptom_logs WHERE id = ?', [entryId]);

  return persistDailySymptoms(
    profile,
    current.filter((entry) => entry.id !== entryId)
  );
}

export async function dismissHydrationReminder(slotId: string): Promise<BioDigitalTwin | null> {
  const profile = await getProfile();
  if (!profile) return null;

  const dateKey = getLocalDateKey();
  const dismissedToday = profile.settings.hydrationDismissedSlots?.[dateKey] ?? [];

  return saveProfile({
    ...profile,
    settings: {
      ...profile.settings,
      hydrationDismissedSlots: {
        ...(profile.settings.hydrationDismissedSlots ?? {}),
        [dateKey]: mergeDismissedHydrationSlots(dismissedToday, slotId),
      },
    },
  });
}

export async function logHydrationIntake(
  amountMl: number,
  source: HydrationLogSource = 'custom'
): Promise<BioDigitalTwin | null> {
  const profile = await getProfile();
  if (!profile) return null;

  const rounded = Math.round(amountMl);
  if (!Number.isFinite(rounded) || rounded <= 0) return profile;

  const dateKey = getLocalDateKey();
  const todayLogs = profile.settings.hydrationLogs?.[dateKey] ?? [];
  const nextLogs = [
    ...todayLogs,
    {
      id: generateId(),
      ml: rounded,
      loggedAt: new Date().toISOString(),
      source,
    },
  ];
  const reminder = getActiveHydrationReminder(profile);
  const dismissedToday = profile.settings.hydrationDismissedSlots?.[dateKey] ?? [];

  return saveProfile({
    ...profile,
    settings: {
      ...profile.settings,
      hydrationLogs: {
        ...(profile.settings.hydrationLogs ?? {}),
        [dateKey]: nextLogs,
      },
      hydrationIntakeMl: {
        ...(profile.settings.hydrationIntakeMl ?? {}),
        [dateKey]: nextLogs.reduce((sum, entry) => sum + entry.ml, 0),
      },
      ...(reminder
        ? {
            hydrationDismissedSlots: {
              ...(profile.settings.hydrationDismissedSlots ?? {}),
              [dateKey]: mergeDismissedHydrationSlots(dismissedToday, reminder.slot.id),
            },
          }
        : {}),
    },
  });
}

export async function deleteHydrationIntake(entryId: string): Promise<BioDigitalTwin | null> {
  const profile = await getProfile();
  if (!profile) return null;

  const dateKey = getLocalDateKey();
  const todayLogs = profile.settings.hydrationLogs?.[dateKey] ?? [];
  const nextLogs = todayLogs.filter((entry) => entry.id !== entryId);

  return saveProfile({
    ...profile,
    settings: {
      ...profile.settings,
      hydrationLogs: {
        ...(profile.settings.hydrationLogs ?? {}),
        [dateKey]: nextLogs,
      },
      hydrationIntakeMl: {
        ...(profile.settings.hydrationIntakeMl ?? {}),
        [dateKey]: nextLogs.reduce((sum, entry) => sum + entry.ml, 0),
      },
    },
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
