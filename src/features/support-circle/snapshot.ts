import {
  SYMPTOM_TAG_OPTIONS,
  formatSymptomLabel,
  getLocalDateKey,
  normalizeCheckInSymptoms,
  resolveCheckInSymptomTag,
} from '@/src/features/home/check-in-constants';
import { getProfileFirstName } from '@/src/features/home/greeting';
import { getTodayHydrationLogs, getTodayHydrationMl, formatHydrationMl } from '@/src/features/hydration/intake';
import { getMealsForDate, MEAL_SLOT_LABELS, resolveMealSlot } from '@/src/features/meals/day-log';
import { getHydratedRecipeById, getMealPlanItems, sortPlanItemsBySlot } from '@/src/features/meals/recipe-catalog';
import { DEFAULT_FEATURE_ACCESS, SUPPORT_CIRCLE_RELATIONSHIPS } from '@/src/features/support-circle/constants';
import type {
  BioDigitalTwin,
  CapacityLevel,
  CheckInSymptomTag,
  DailyFeeling,
  HydrationLogSource,
  MealLog,
  MealPlanItem,
  MealSlot,
  SavedMeal,
  SupportCircleFeatureAccess,
  SupportCircleFeatureId,
  SupportCircleMember,
  SymptomSeverity,
} from '@/src/types';

export interface CompanionSnapshotLine {
  id: string;
  title: string;
}

export interface CompanionSymptomLine {
  id: string;
  tag?: string;
  label: string;
  severity: string;
  loggedAt?: string;
  note?: string;
}

export interface CompanionMealLine extends CompanionSnapshotLine {
  slotLabel: string;
  recipeId?: string;
  loggedAt?: string;
}

export interface CompanionHydrationLine {
  id: string;
  ml: number;
  loggedAt: string;
  source: string;
}

/** Shareable companion view only — never prescriptions, labs, or photos. */
export interface CompanionSnapshot {
  firstName: string;
  companionName: string;
  relationshipLabel: string;
  access: SupportCircleFeatureAccess;
  dateKey: string;
  symptoms: CompanionSymptomLine[];
  meals: CompanionMealLine[];
  planItems: CompanionMealLine[];
  hydrationMl: number;
  hydrationLabel: string;
  hydrationLogs?: CompanionHydrationLine[];
  weekOfPregnancy?: number;
  trimester?: 1 | 2 | 3;
  feeling?: DailyFeeling;
  capacityLevel?: CapacityLevel;
}

function text(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return trimmed || fallback;
}

function snapshotAccess(member: SupportCircleMember): SupportCircleFeatureAccess {
  return {
    meals: member.access?.meals ?? DEFAULT_FEATURE_ACCESS.meals,
    mealPlan: member.access?.mealPlan ?? DEFAULT_FEATURE_ACCESS.mealPlan,
    hydration: member.access?.hydration ?? DEFAULT_FEATURE_ACCESS.hydration,
    symptoms: member.access?.symptoms ?? DEFAULT_FEATURE_ACCESS.symptoms,
  };
}

function isVisible(access: SupportCircleFeatureAccess, featureId: SupportCircleFeatureId): boolean {
  return access[featureId] !== 'hidden';
}

function snapshotRelationshipLabel(member: SupportCircleMember): string {
  if (member.relationship === 'other' && member.customRelationship) {
    return text(member.customRelationship, 'Support person');
  }
  return SUPPORT_CIRCLE_RELATIONSHIPS.find((item) => item.id === member.relationship)?.label ?? 'Support person';
}

export function buildCompanionSnapshot(
  profile: BioDigitalTwin,
  member: SupportCircleMember
): CompanionSnapshot {
  const access = snapshotAccess(member);
  const dateKey = getLocalDateKey();
  const checkIn = profile.settings.dailyCheckIns?.[dateKey];
  const symptoms = isVisible(access, 'symptoms')
    ? normalizeCheckInSymptoms(checkIn?.symptoms).map((entry, index) => ({
        id: text(entry.id, `symptom-${index}`),
        tag: entry.tag,
        label: text(formatSymptomLabel(entry), 'Symptom'),
        severity: text(entry.severity, 'moderate'),
        loggedAt: text(entry.loggedAt, dateKey),
        note: entry.note?.trim() || undefined,
      }))
    : [];
  const meals = isVisible(access, 'meals')
    ? getMealsForDate(profile.mealLogs ?? [], new Date()).map((meal, index) => {
        const inferred = Array.isArray(meal.inferredItems) ? meal.inferredItems.filter(Boolean).join(', ') : '';
        return {
          id: text(meal.id, `meal-${index}`),
          slotLabel: MEAL_SLOT_LABELS[resolveMealSlot(meal)] ?? 'Meal',
          title: text(meal.title, inferred || 'A meal'),
          loggedAt: meal.loggedAt,
        };
      })
    : [];
  const planItems = isVisible(access, 'mealPlan')
    ? sortPlanItemsBySlot(getMealPlanItems(profile)).map((item, index) => ({
        id: text(item.id, `plan-${index}`),
        slotLabel: MEAL_SLOT_LABELS[item.slot] ?? 'Meal',
        title: text(
          item.customTitle,
          getHydratedRecipeById(item.recipeId ?? '', profile)?.title || 'A meal'
        ),
        recipeId: item.recipeId,
      }))
    : [];
  const hydrationLogs = isVisible(access, 'hydration')
    ? getTodayHydrationLogs(profile).map((entry, index) => ({
        id: text(entry.id, `hydration-${index}`),
        ml: entry.ml,
        loggedAt: text(entry.loggedAt, dateKey),
        source: entry.source,
      }))
    : [];
  const rawHydration = isVisible(access, 'hydration') ? getTodayHydrationMl(profile) : 0;
  const hydrationMl = typeof rawHydration === 'number' && Number.isFinite(rawHydration) ? rawHydration : 0;

  return {
    firstName: text(getProfileFirstName(profile), 'there'),
    companionName: text(member.name, snapshotRelationshipLabel(member)),
    relationshipLabel: snapshotRelationshipLabel(member),
    access,
    dateKey,
    symptoms,
    meals,
    planItems,
    hydrationMl,
    hydrationLabel:
      hydrationMl > 0 ? `${formatHydrationMl(hydrationMl)} logged today` : 'Nothing logged yet today',
    hydrationLogs,
    weekOfPregnancy: profile.weekOfPregnancy,
    trimester: profile.trimester,
    feeling: checkIn?.feeling,
    capacityLevel: profile.capacityLevel,
  };
}

const SLOT_FROM_LABEL: Record<string, MealSlot> = {
  Breakfast: 'breakfast',
  Lunch: 'lunch',
  Dinner: 'dinner',
  Snack: 'snack',
};

function asHydrationSource(value: string): HydrationLogSource {
  if (value === 'sip' || value === 'glass' || value === 'bottle' || value === 'custom') return value;
  return 'custom';
}

function asFeeling(value: string | undefined): DailyFeeling {
  if (value === 'good' || value === 'normal' || value === 'off' || value === 'rough') return value;
  return 'normal';
}

function asCapacity(value: CapacityLevel | undefined): CapacityLevel {
  if (value === 'low' || value === 'nausea' || value === 'good-enough') return value;
  return 'normal';
}

function asSeverity(value: string): SymptomSeverity {
  if (value === 'mild' || value === 'severe') return value;
  return 'moderate';
}

function asSymptomTag(entry: CompanionSymptomLine): CheckInSymptomTag {
  const fromTag = entry.tag ? resolveCheckInSymptomTag(entry.tag) : null;
  if (fromTag) return fromTag;
  const label = entry.label.trim().toLowerCase();
  const fromLabel = SYMPTOM_TAG_OPTIONS.find((option) => option.label.toLowerCase() === label);
  return fromLabel?.value ?? 'other';
}

/** Build a dashboard profile from shared companion data only. */
export function profileFromCompanionSnapshot(snapshot: CompanionSnapshot): BioDigitalTwin {
  const localKey = getLocalDateKey();
  const dateKey = snapshot.dateKey || localKey;
  const dateKeys = dateKey === localKey ? [dateKey] : [dateKey, localKey];
  const keyed = <T,>(value: T): Record<string, T> =>
    Object.fromEntries(dateKeys.map((key) => [key, value]));
  const trimester = snapshot.trimester === 1 || snapshot.trimester === 3 ? snapshot.trimester : 2;
  const weekOfPregnancy =
    typeof snapshot.weekOfPregnancy === 'number' && snapshot.weekOfPregnancy > 0
      ? snapshot.weekOfPregnancy
      : 20;
  const symptoms = snapshot.symptoms.map((entry, index) => {
    const tag = asSymptomTag(entry);
    return {
      id: text(entry.id, `symptom-${index}`),
      tag,
      customLabel: tag === 'other' ? text(entry.label, 'Symptom') : undefined,
      severity: asSeverity(entry.severity),
      loggedAt: text(entry.loggedAt, dateKey),
      note: entry.note,
    };
  });
  const mealLogs: MealLog[] = snapshot.meals.map((meal, index) => ({
    id: text(meal.id, `meal-${index}`),
    source: 'manual' as const,
    inferredItems: [text(meal.title, 'A meal')],
    title: text(meal.title, 'A meal'),
    loggedAt: text(meal.loggedAt, `${dateKey}T12:00:00.000Z`),
    mealSlot: SLOT_FROM_LABEL[meal.slotLabel] ?? 'snack',
  }));
  const planItems: MealPlanItem[] = snapshot.planItems.map((item, index) => ({
    id: text(item.id, `plan-${index}`),
    recipeId: item.recipeId,
    customTitle: item.recipeId ? undefined : text(item.title, 'A meal'),
    slot: SLOT_FROM_LABEL[item.slotLabel] ?? 'snack',
    date: dateKey,
    addedAt: dateKey,
  }));
  const hydrationLogs = (snapshot.hydrationLogs ?? []).map((entry, index) => ({
    id: text(entry.id, `hydration-${index}`),
    ml: entry.ml,
    loggedAt: text(entry.loggedAt, dateKey),
    source: asHydrationSource(entry.source),
  }));
  const hydrationMl = snapshot.hydrationMl;
  const feeling = asFeeling(snapshot.feeling);
  const capacityLevel = asCapacity(snapshot.capacityLevel);

  return {
    id: 'companion-view',
    trimester,
    weekOfPregnancy,
    phase: 'pregnancy',
    prescriptions: [],
    bloodWork: [],
    dietaryRestrictions: [],
    symptoms: [],
    mealLogs,
    capacityLevel,
    settings: {
      hydrationReminderEnabled: true,
      goodEnoughModeEnabled: capacityLevel === 'good-enough',
      partnerModeEnabled: false,
      onboardingComplete: true,
      firstName: snapshot.firstName,
      dailyCheckIns: keyed({
        date: dateKey,
        feeling,
        symptoms,
        completedAt: dateKey,
      }),
      hydrationIntakeMl: keyed(hydrationMl),
      hydrationLogs: keyed(hydrationLogs),
      mealPlans: keyed(planItems),
    },
    createdAt: dateKey,
    updatedAt: dateKey,
  };
}

/** Companion-only edits that must never write the mom's on-device record. */
export interface CompanionOverlay {
  savedMeals: SavedMeal[];
  mealPlans: Record<string, MealPlanItem[]>;
  removedPlanItemIds: string[];
  mealLogs: MealLog[];
  removedMealLogIds: string[];
}

export function emptyCompanionOverlay(): CompanionOverlay {
  return {
    savedMeals: [],
    mealPlans: {},
    removedPlanItemIds: [],
    mealLogs: [],
    removedMealLogIds: [],
  };
}

export function applyCompanionOverlay(
  profile: BioDigitalTwin,
  overlay: CompanionOverlay
): BioDigitalTwin {
  const removedPlans = new Set(overlay.removedPlanItemIds);
  const removedLogs = new Set(overlay.removedMealLogIds);
  const dateKeys = new Set([
    ...Object.keys(profile.settings.mealPlans ?? {}),
    ...Object.keys(overlay.mealPlans),
  ]);
  const mealPlans: Record<string, MealPlanItem[]> = {};
  for (const key of dateKeys) {
    const items = [
      ...(profile.settings.mealPlans?.[key] ?? []).filter((item) => !removedPlans.has(item.id)),
      ...(overlay.mealPlans[key] ?? []),
    ];
    if (items.length > 0) mealPlans[key] = items;
  }

  return {
    ...profile,
    mealLogs: [
      ...profile.mealLogs.filter((meal) => !removedLogs.has(meal.id)),
      ...overlay.mealLogs,
    ],
    settings: {
      ...profile.settings,
      mealPlans,
      savedMeals: overlay.savedMeals,
    },
  };
}
