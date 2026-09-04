export type Trimester = 1 | 2 | 3;

export type CapacityLevel = 'normal' | 'low' | 'nausea' | 'good-enough';

/** Check-in capacity spectrum — drives Full vs Calm mode for the day. Latest tap wins. */
export type DailyFeeling = 'good' | 'normal' | 'off' | 'rough';

export type CheckInSymptomTag =
  | 'nausea'
  | 'fatigue'
  | 'back-pain'
  | 'headache'
  | 'swelling'
  | 'heartburn'
  | 'insomnia'
  | 'cramping'
  | 'dizziness'
  | 'constipation'
  | 'braxton-hicks'
  | 'breathlessness'
  | 'mood-swings'
  | 'frequent-urination'
  | 'other';

export type SymptomSeverity = 'mild' | 'moderate' | 'severe';

export interface CheckInSymptomEntry {
  id: string;
  tag: CheckInSymptomTag;
  severity: SymptomSeverity;
  note?: string;
  customLabel?: string;
  loggedAt: string;
}

export type SymptomLogDraft = {
  tag: CheckInSymptomTag;
  severity: SymptomSeverity;
  note?: string;
  customLabel?: string;
};

export interface DailyCheckIn {
  date: string;
  feeling: DailyFeeling;
  symptoms: CheckInSymptomEntry[];
  completedAt: string;
}

export type PregnancyPhase = 'pregnancy' | 'postpartum';

export type LogSource = 'photo' | 'voice' | 'confirm' | 'manual';

/** Approved authorities for in-app medical citations (user-facing). */
export type CredibleSource = 'NHS' | 'ACOG' | 'FDA' | 'CDC' | 'PMC' | 'USDA';

export interface Citation {
  id: string;
  source: CredibleSource;
  title: string;
  url: string;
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
  severity?: SymptomSeverity;
  loggedAt: string;
}

export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface MealMacros {
  proteinG: number;
  fatsG: number;
  carbsG: number;
}

export interface MealLog {
  id: string;
  source: LogSource;
  inferredItems: string[];
  /** Short menu-style meal name (e.g. "Avocado toast with scrambled eggs"). */
  title?: string;
  symptomNotes?: string;
  emotionalTone?: string;
  loggedAt: string;
  /** User-selected or time-inferred meal label. */
  mealSlot?: MealSlot;
  /** Optional photo URI/data URI for the nutrition calendar thumbnail. */
  imageUri?: string;
  /** Catalog recipe this log came from (planner / saved meals). */
  recipeId?: string;
  /** Macro estimate from photo scan (preferred over keyword stubs when present). */
  macros?: MealMacros;
  /** Label or scan serving count used when logging (macros are stored scaled). */
  servingCount?: number;
  /** USDA FoodData Central nutrient lines for this log. */
  fdcNutrients?: Array<{ label: string; amount: string }>;
}

export interface RecipeNutrient {
  label: string;
  amount: string;
}

export interface Recommendation {
  id: string;
  type: 'meal' | 'snack' | 'grocery' | 'hydration';
  title: string;
  description: string;
  plainLanguageWhy: string;
  citationIds: string[];
  symptomTags: string[];
  /** Symptoms this food is a first-line pick for. Labels and ranking use these first. */
  primaryTags?: string[];
  /** Logged symptoms that make this a poor fit (e.g. extra fluids with insomnia). */
  avoidTags?: string[];
  trimesterRange: [number, number];
  ingredients?: string[];
  /** Step-by-step method for making this food. */
  recipeSteps?: string[];
  prepTime?: string;
  /** Breakfast / lunch / dinner / snack this recipe can fill. */
  mealSlots?: MealSlot[];
  /** Highlight nutrients for the recipe card and meal-plan page. */
  nutrients?: RecipeNutrient[];
  /** Concrete food/drink to photograph for the dashboard thumbnail. */
  imageSubject?: string;
  /** Label for today's context, set when ranking for a profile. */
  contextLabel?: string;
  /** The need this suggestion was picked for (symptom tag or hydration). */
  contextNeed?: string;
  /** Symptom-specific explanation plus nutrient roles for the detail page. */
  whyHelps?: Partial<Record<string, RecommendationWhyHelps>>;
}

/** A recipe the user saved onto a day's meal plan (not yet a logged meal). */
export interface MealPlanItem {
  id: string;
  recipeId?: string;
  /** Set when the user types a meal instead of picking a catalog recipe. */
  customTitle?: string;
  slot: MealSlot;
  date: string;
  addedAt: string;
}

/** A recipe or custom meal saved to reuse across days. */
export interface SavedMeal {
  id: string;
  recipeId?: string;
  customTitle?: string;
  defaultSlot: MealSlot;
  savedAt: string;
}

export interface NutrientRole {
  name: string;
  role: string;
}

export interface RecommendationWhyHelps {
  body: string;
  nutrients: NutrientRole[];
}

export type HydrationLogSource = 'sip' | 'glass' | 'bottle' | 'custom';

export interface HydrationLogEntry {
  id: string;
  ml: number;
  loggedAt: string;
  source: HydrationLogSource;
}

export type SupportCircleRelationship =
  | 'partner'
  | 'parent'
  | 'sibling'
  | 'friend'
  | 'other';

export type SupportCircleFeatureId = 'meals' | 'mealPlan' | 'hydration' | 'symptoms';

/** Hidden from this person, view-only, or they can make changes. */
export type SupportCircleAccessLevel = 'hidden' | 'view' | 'edit';

export type SupportCircleFeatureAccess = Record<SupportCircleFeatureId, SupportCircleAccessLevel>;

export type SupportCircleMemberStatus = 'pending' | 'accepted';

export interface SupportCircleMember {
  id: string;
  name: string;
  relationship: SupportCircleRelationship;
  customRelationship?: string;
  inviteCode: string;
  invitedAt: string;
  /** Pending invites stay off the circle list until they open companion view. */
  status?: SupportCircleMemberStatus;
  acceptedAt?: string;
  access: SupportCircleFeatureAccess;
}

export interface AppSettings {
  hydrationReminderEnabled: boolean;
  goodEnoughModeEnabled: boolean;
  partnerModeEnabled: boolean;
  /** People invited to a companion view, with per-person visibility and edit access. */
  supportCircle?: SupportCircleMember[];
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
  /** Date-keyed milliliters of logged water (YYYY-MM-DD). Kept in sync with hydrationLogs. */
  hydrationIntakeMl?: Record<string, number>;
  /** Date-keyed hydration log entries (YYYY-MM-DD). */
  hydrationLogs?: Record<string, HydrationLogEntry[]>;
  /** Chosen daily water goal in ml. Falls back to DAILY_HYDRATION_TARGET_ML when unset. */
  hydrationTargetMl?: number;
  /** Date-keyed planned recipes (YYYY-MM-DD). */
  mealPlans?: Record<string, MealPlanItem[]>;
  /** Meals saved to reuse on any day. */
  savedMeals?: SavedMeal[];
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
