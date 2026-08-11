export type Trimester = 1 | 2 | 3;

export type CapacityLevel = 'normal' | 'low' | 'nausea' | 'good-enough';

/** Check-in capacity spectrum — drives Full vs Calm mode for the day. Latest tap wins. */
export type DailyFeeling = 'good' | 'normal' | 'off' | 'rough';

export type CheckInSymptomTag =
  | 'nausea'
  | 'dizzy'
  | 'exhausted'
  | 'no-sleep'
  | 'headache'
  | 'heartburn'
  | 'cramping';

export interface DailyCheckIn {
  date: string;
  feeling: DailyFeeling;
  symptoms: CheckInSymptomTag[];
  completedAt: string;
}

export type PregnancyPhase = 'pregnancy' | 'postpartum';

export type LogSource = 'photo' | 'voice' | 'confirm' | 'manual';

export interface Citation {
  id: string;
  source: string;
  title: string;
  url?: string;
  quote?: string;
}

export interface Prescription {
  id: string;
  name: string;
  dosage?: string;
  notes?: string;
}

export interface LabResult {
  id: string;
  name: string;
  value: string;
  unit?: string;
  referenceRange?: string;
  flaggedAbnormal?: boolean;
  date?: string;
  plainLanguageExplanation?: string;
}

export type PregnancyType = 'singleton' | 'multiples';

export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active';

/** Item extracted from scan — requires explicit user confirmation before save. */
export interface ConfirmableItem {
  id: string;
  name: string;
  confirmed: boolean;
  fromScan: boolean;
}

export interface SymptomLog {
  id: string;
  symptom: string;
  severity?: 'mild' | 'moderate' | 'severe';
  loggedAt: string;
}

export interface MealLog {
  id: string;
  source: LogSource;
  inferredItems: string[];
  symptomNotes?: string;
  emotionalTone?: string;
  loggedAt: string;
}

export interface Recommendation {
  id: string;
  type: 'meal' | 'snack' | 'grocery' | 'hydration';
  title: string;
  description: string;
  plainLanguageWhy: string;
  citationIds: string[];
  symptomTags: string[];
  trimesterRange: [number, number];
  ingredients?: string[];
  prepTime?: string;
}

export interface AppSettings {
  hydrationReminderEnabled: boolean;
  goodEnoughModeEnabled: boolean;
  partnerModeEnabled: boolean;
  onboardingComplete: boolean;
  displayName?: string;
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  lmp?: string;
  weight?: string;
  height?: string;
  pregnancyType?: PregnancyType;
  activityLevel?: ActivityLevel;
  regionCuisine?: string;
  /** Serialized onboarding draft for resume (excludes scanned image data). */
  profileDraftJson?: string;
  /** Date-keyed check-ins (YYYY-MM-DD). Latest tap for each day overwrites the previous one. */
  dailyCheckIns?: Record<string, DailyCheckIn>;
  /** Date-keyed dismissed hydration reminder slot ids (YYYY-MM-DD). */
  hydrationDismissedSlots?: Record<string, string[]>;
}

export interface BioDigitalTwin {
  id: string;
  trimester: Trimester;
  dueDate?: string;
  weekOfPregnancy: number;
  phase: PregnancyPhase;
  prescriptions: Prescription[];
  bloodWork: LabResult[];
  dietaryRestrictions: string[];
  symptoms: SymptomLog[];
  mealLogs: MealLog[];
  capacityLevel: CapacityLevel;
  settings: AppSettings;
  createdAt: string;
  updatedAt: string;
}
