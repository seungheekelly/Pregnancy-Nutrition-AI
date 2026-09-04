import { getLocalDateKey, SYMPTOM_LABELS } from '@/src/features/home/check-in-constants';
import {
    bestIndicationFor,
    getFeelingContext,
    rankedNeedKeys,
    type NeedKey,
} from '@/src/features/home/feeling-context';
import { buildMealInsight, type MealNutrientAmount } from '@/src/features/home/meal-insights';
import { MEAL_SLOT_OPTIONS, type MealSlot } from '@/src/features/meals/day-log';
import { getPriorityNutrientGaps } from '@/src/features/meals/nutrient-analysis';
import {
    LABEL_TO_NUTRIENT_ID,
    NUTRIENT_DEFINITIONS,
    type NutrientId,
} from '@/src/features/meals/nutrient-reference';
import { libraryRecipes } from '@/src/features/meals/recipe-library';
import {
    annotateRecommendation,
    fitsDietaryNeeds,
    getRecommendationById,
    mockRecommendations,
} from '@/src/features/recommendations/service';
import type { BioDigitalTwin, MealPlanItem, Recommendation, SavedMeal } from '@/src/types';

const RECIPE_SLOTS: Record<string, MealSlot[]> = {
  'rec-1': ['snack'],
  'rec-2': ['lunch', 'dinner'],
  'rec-3': ['snack'],
  'rec-6': ['dinner'],
  'rec-10': ['lunch', 'dinner'],
  'rec-11': ['breakfast', 'snack'],
  'rec-13': ['breakfast'],
  'rec-14': ['lunch', 'dinner'],
};

const RECIPE_INGREDIENTS: Record<string, string[]> = {
  'rec-1': ['~1 cup Greek yogurt', '~½ cup berries'],
  'rec-3': ['~6 crackers', '1 cup ginger tea'],
};

export function allRecipeRecords(): Recommendation[] {
  return [...mockRecommendations, ...libraryRecipes];
}

export function getHydratedRecipeById(
  id: string,
  profile?: BioDigitalTwin,
  need?: string | null
): Recommendation | undefined {
  const fromCore = getRecommendationById(id, profile, need);
  const rec = fromCore ?? libraryRecipes.find((item) => item.id === id);
  if (!rec || !isRecipe(rec)) return rec;
  const hydrated = hydrateRecipe(rec);
  if (fromCore || !profile) return hydrated;
  return annotateRecommendation(hydrated, getFeelingContext(profile));
}

export function isRecipe(rec: Recommendation): boolean {
  return rec.type === 'meal' || rec.type === 'snack';
}

export function recipeSlots(rec: Recommendation): MealSlot[] {
  if (rec.mealSlots && rec.mealSlots.length > 0) return rec.mealSlots;
  if (RECIPE_SLOTS[rec.id]) return RECIPE_SLOTS[rec.id];
  if (rec.type === 'snack') return ['snack'];
  if (rec.type === 'meal') return ['lunch', 'dinner'];
  return [];
}

export function defaultSlotForRecipe(rec: Recommendation): MealSlot {
  return recipeSlots(rec)[0] ?? 'lunch';
}

export function hydrateRecipe(rec: Recommendation): Recommendation {
  return {
    ...rec,
    mealSlots: recipeSlots(rec),
    ingredients: rec.ingredients ?? RECIPE_INGREDIENTS[rec.id],
  };
}

export function getRecipeNutrients(rec: Recommendation): MealNutrientAmount[] {
  const ingredients = rec.ingredients ?? RECIPE_INGREDIENTS[rec.id] ?? [];
  if (ingredients.length > 0) {
    return buildMealInsight({
      id: rec.id,
      source: 'manual',
      inferredItems: ingredients,
      loggedAt: new Date().toISOString(),
      title: rec.title,
    }).nutrients;
  }
  return rec.nutrients ?? [];
}

function statusNutrientGaps(profile: BioDigitalTwin): NutrientId[] {
  const context = getFeelingContext(profile);
  return getPriorityNutrientGaps(profile.mealLogs, profile.trimester, context.lowIron);
}

function recipeNutrientIds(rec: Recommendation): NutrientId[] {
  const ids: NutrientId[] = [];
  for (const item of getRecipeNutrients(rec)) {
    const id = LABEL_TO_NUTRIENT_ID[item.label];
    if (id && !ids.includes(id)) ids.push(id);
  }
  return ids;
}

function seededRandom(seed: string): () => number {
  let state = 0;
  for (let i = 0; i < seed.length; i++) {
    state = (Math.imul(31, state) + seed.charCodeAt(i)) | 0;
  }
  return () => {
    state = Math.imul(state ^ (state >>> 16), 2246822507);
    state = Math.imul(state ^ (state >>> 13), 3266489909);
    state ^= state >>> 16;
    return (state >>> 0) / 4294967296;
  };
}

function shuffleRecipes(recipes: Recommendation[], seed: string): Recommendation[] {
  const rand = seededRandom(seed);
  const shuffled = [...recipes];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function annotateForStatus(
  rec: Recommendation,
  context: ReturnType<typeof getFeelingContext>,
  gaps: NutrientId[]
): Recommendation {
  const annotated = annotateRecommendation(rec, context);
  const indication = bestIndicationFor(rec, context);
  if (indication) return annotated;

  const matched = gaps.find((id) => recipeNutrientIds(rec).includes(id));
  if (!matched) return annotated;
  return {
    ...annotated,
    contextLabel: `For a little more ${NUTRIENT_DEFINITIONS[matched].label.toLowerCase()} today`,
  };
}

function eligibleRecipes(profile: BioDigitalTwin): Recommendation[] {
  const week = profile.weekOfPregnancy;
  const context = getFeelingContext(profile);
  const gaps = getPriorityNutrientGaps(profile.mealLogs, profile.trimester, context.lowIron);

  return allRecipeRecords()
    .filter(isRecipe)
    .map(hydrateRecipe)
    .filter((rec) => week >= rec.trimesterRange[0] && week <= rec.trimesterRange[1])
    .filter((rec) => fitsDietaryNeeds(rec, profile.dietaryRestrictions))
    .map((rec) => annotateForStatus(rec, context, gaps));
}

function rankRecipes(profile: BioDigitalTwin, recipes: Recommendation[]): Recommendation[] {
  const seed = `${profile.id}:${getLocalDateKey(new Date())}`;
  return shuffleRecipes(recipes, seed);
}

export function describeCuratedMealsReason(profile: BioDigitalTwin): string {
  const context = getFeelingContext(profile);
  const need = rankedNeedKeys(context)[0];
  const gap = statusNutrientGaps(profile)[0];
  const needLabel =
    need && need !== 'hydration'
      ? SYMPTOM_LABELS[need as Exclude<NeedKey, 'hydration'>]?.toLowerCase()
      : need === 'hydration'
        ? 'hydration'
        : null;
  const nutrientLabel = gap ? NUTRIENT_DEFINITIONS[gap].label.toLowerCase() : null;

  if (needLabel && nutrientLabel) {
    return `Picked for today's ${needLabel}, and a little more ${nutrientLabel}.`;
  }
  if (needLabel) return `Picked for today's ${needLabel}.`;
  if (nutrientLabel) return `Picked for a little more ${nutrientLabel} today.`;
  return 'Picked for this week of pregnancy and how you eat.';
}

export function getRecipeCatalog(profile: BioDigitalTwin): Recommendation[] {
  const eligible = eligibleRecipes(profile);
  if (eligible.length > 0) return rankRecipes(profile, eligible);
  return rankRecipes(
    profile,
    allRecipeRecords().filter(isRecipe).map(hydrateRecipe)
  );
}

export function getRecipesForSlot(profile: BioDigitalTwin, slot: MealSlot): Recommendation[] {
  return rankRecipes(
    profile,
    eligibleRecipes(profile).filter((rec) => recipeSlots(rec).includes(slot))
  );
}

export type RecipeSearchField = 'all' | 'name' | 'symptoms' | 'ingredients' | 'nutrients';

function recipeSearchHaystack(rec: Recommendation, field: RecipeSearchField): string {
  const symptomLabels = [...rec.symptomTags, ...(rec.primaryTags ?? [])].map(
    (tag) => SYMPTOM_LABELS[tag as keyof typeof SYMPTOM_LABELS] ?? tag
  );
  const nutrients = getRecipeNutrients(rec).flatMap((item) => [item.label, item.amount]);
  const name = [rec.title, rec.description];
  const ingredients = rec.ingredients ?? [];
  const recipe = rec.recipeSteps ?? [];

  const parts =
    field === 'name'
      ? name
      : field === 'symptoms'
        ? symptomLabels
        : field === 'ingredients'
          ? ingredients
          : field === 'nutrients'
            ? nutrients
            : [...name, ...ingredients, ...recipe, ...recipeSlots(rec), ...symptomLabels, ...nutrients];

  return parts.join(' ').toLowerCase();
}

export function filterRecipesByQuery(
  recipes: Recommendation[],
  query: string,
  field: RecipeSearchField = 'all'
): Recommendation[] {
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return recipes;
  return recipes.filter((rec) => {
    const haystack = recipeSearchHaystack(rec, field);
    return tokens.every((token) => haystack.includes(token));
  });
}

export function searchRecipes(
  profile: BioDigitalTwin,
  query: string,
  slot?: MealSlot | 'all',
  field: RecipeSearchField = 'all'
): Recommendation[] {
  const pool =
    slot && slot !== 'all' ? getRecipesForSlot(profile, slot) : getRecipeCatalog(profile);
  return filterRecipesByQuery(pool, query, field);
}

export function getCuratedMealsBySlot(
  profile: BioDigitalTwin
): Record<MealSlot, Recommendation[]> {
  const catalog = getRecipeCatalog(profile);
  const context = getFeelingContext(profile);
  const used = new Set<string>();
  const coveredNeeds = new Set<string>();
  const result = {
    breakfast: [] as Recommendation[],
    lunch: [] as Recommendation[],
    dinner: [] as Recommendation[],
    snack: [] as Recommendation[],
  };

  for (const slot of MEAL_SLOT_OPTIONS) {
    const matches = catalog.filter(
      (rec) => recipeSlots(rec).includes(slot) && !used.has(rec.id)
    );
    const preferred = matches.filter((rec) =>
      (rec.primaryTags ?? rec.symptomTags).some(
        (tag) => (context.needScores[tag as NeedKey] ?? 0) > 0 && !coveredNeeds.has(tag)
      )
    );
    const rest = matches.filter((rec) => !preferred.some((item) => item.id === rec.id));
    const pick = [...preferred, ...rest].slice(0, 2);
    result[slot] = pick;
    pick.forEach((rec) => {
      used.add(rec.id);
      (rec.primaryTags ?? []).forEach((tag) => coveredNeeds.add(tag));
    });
  }

  return result;
}

export function getCuratedMealPreview(
  profile: BioDigitalTwin,
  excludeId?: string | string[]
): Recommendation[] {
  const excluded = new Set(
    excludeId == null ? [] : Array.isArray(excludeId) ? excludeId : [excludeId]
  );
  const bySlot = getCuratedMealsBySlot(profile);
  const preview: Recommendation[] = [];
  for (const slot of MEAL_SLOT_OPTIONS) {
    for (const rec of bySlot[slot]) {
      if (excluded.has(rec.id)) continue;
      if (preview.some((item) => item.id === rec.id)) continue;
      preview.push(rec);
    }
  }
  return preview.slice(0, 4);
}

export function getMealPlanItems(profile: BioDigitalTwin, date = new Date()): MealPlanItem[] {
  const key = getLocalDateKey(date);
  return profile.settings.mealPlans?.[key] ?? [];
}

export function countMealPlansByDate(
  mealPlans: Record<string, MealPlanItem[]> | undefined
): Record<string, number> {
  const counts: Record<string, number> = {};
  if (!mealPlans) return counts;
  for (const [key, items] of Object.entries(mealPlans)) {
    if (items.length > 0) counts[key] = items.length;
  }
  return counts;
}

export function groupPlanBySlot(items: MealPlanItem[]): Record<MealSlot, MealPlanItem[]> {
  const grouped: Record<MealSlot, MealPlanItem[]> = {
    breakfast: [],
    lunch: [],
    dinner: [],
    snack: [],
  };
  for (const item of items) {
    grouped[item.slot].push(item);
  }
  return grouped;
}

export function sortPlanItemsBySlot(items: MealPlanItem[]): MealPlanItem[] {
  const order = Object.fromEntries(MEAL_SLOT_OPTIONS.map((slot, index) => [slot, index]));
  return [...items].sort(
    (a, b) => (order[a.slot] ?? 99) - (order[b.slot] ?? 99) || a.addedAt.localeCompare(b.addedAt)
  );
}

export function isRecipePlanned(items: MealPlanItem[], recipeId: string, slot?: MealSlot): boolean {
  return items.some((item) => item.recipeId === recipeId && (slot == null || item.slot === slot));
}

export function plannedSlotsForRecipe(items: MealPlanItem[], recipeId: string): MealSlot[] {
  return items.filter((item) => item.recipeId === recipeId).map((item) => item.slot);
}

export function isCustomPlanItem(item: MealPlanItem): boolean {
  return Boolean(item.customTitle) && !item.recipeId;
}

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function addItemToMealPlans(
  mealPlans: Record<string, MealPlanItem[]> | undefined,
  recipeId: string,
  slot: MealSlot,
  date = new Date()
): Record<string, MealPlanItem[]> {
  const key = getLocalDateKey(date);
  const current = mealPlans?.[key] ?? [];
  if (current.some((item) => item.recipeId === recipeId && item.slot === slot)) {
    return { ...mealPlans, [key]: current };
  }

  const next: MealPlanItem = {
    id: generateId(),
    recipeId,
    slot,
    date: key,
    addedAt: new Date().toISOString(),
  };

  return { ...mealPlans, [key]: [...current, next] };
}

export function addCustomItemToMealPlans(
  mealPlans: Record<string, MealPlanItem[]> | undefined,
  title: string,
  slot: MealSlot,
  date = new Date()
): Record<string, MealPlanItem[]> {
  const trimmed = title.trim();
  if (!trimmed) return { ...mealPlans };

  const key = getLocalDateKey(date);
  const current = mealPlans?.[key] ?? [];
  const next: MealPlanItem = {
    id: generateId(),
    customTitle: trimmed,
    slot,
    date: key,
    addedAt: new Date().toISOString(),
  };

  return { ...mealPlans, [key]: [...current, next] };
}

export function removeItemFromMealPlans(
  mealPlans: Record<string, MealPlanItem[]> | undefined,
  itemId: string
): Record<string, MealPlanItem[]> {
  const next: Record<string, MealPlanItem[]> = { ...mealPlans };
  for (const [key, items] of Object.entries(next)) {
    next[key] = items.filter((item) => item.id !== itemId);
    if (next[key].length === 0) delete next[key];
  }
  return next;
}

export function updateMealPlanItemSlot(
  mealPlans: Record<string, MealPlanItem[]> | undefined,
  itemId: string,
  slot: MealSlot
): Record<string, MealPlanItem[]> {
  const next: Record<string, MealPlanItem[]> = { ...mealPlans };
  for (const [key, items] of Object.entries(next)) {
    next[key] = items.map((item) => (item.id === itemId ? { ...item, slot } : item));
  }
  return next;
}

export function getSavedMeals(profile: BioDigitalTwin): SavedMeal[] {
  return [...(profile.settings.savedMeals ?? [])].sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}

export function isMealSaved(saved: SavedMeal[] | undefined, recipeId: string): boolean {
  return (saved ?? []).some((item) => item.recipeId === recipeId);
}

export function addSavedMeal(
  saved: SavedMeal[] | undefined,
  recipeId: string,
  defaultSlot: MealSlot
): SavedMeal[] {
  const current = saved ?? [];
  if (current.some((item) => item.recipeId === recipeId)) return current;
  return [
    ...current,
    {
      id: recipeId,
      recipeId,
      defaultSlot,
      savedAt: new Date().toISOString(),
    },
  ];
}

export function removeSavedMeal(saved: SavedMeal[] | undefined, recipeId: string): SavedMeal[] {
  return (saved ?? []).filter((item) => item.recipeId !== recipeId);
}
