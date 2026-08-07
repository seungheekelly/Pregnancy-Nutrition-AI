export type Trimester = 1 | 2 | 3;

export type CapacityLevel = 'normal' | 'low' | 'nausea' | 'good-enough';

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
  dateOfBirth?: string;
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
