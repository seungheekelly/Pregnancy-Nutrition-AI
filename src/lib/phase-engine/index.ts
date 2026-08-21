import type { BioDigitalTwin } from '@/src/features/bio-twin/types';
import { withCurrentPregnancyTiming } from '@/src/features/bio-twin/pregnancy-timing';
import type { CapacityLevel, Recommendation } from '@/src/types';
import { copy } from '@/src/constants/copy';
import { formatSymptomLabel } from '@/src/features/home/check-in-constants';
import {
  getFeelingContext,
  hydrationClause,
  suggestionLabelForContext,
  suggestionLabelForRecommendation,
} from '@/src/features/home/feeling-context';
import { getCuratedMealPreview } from '@/src/features/meals/recipe-catalog';
import { getRecommendationsForProfile } from '@/src/features/recommendations/service';

export interface HomeState {
  capacityLevel: CapacityLevel;
  stateLabel: string;
  primaryHint: string;
  suggestionLabel: string;
  primaryRecommendation: Recommendation | null;
  suggestions: Recommendation[];
  curatedMeals: Recommendation[];
  showDetailedSuggestions: boolean;
  isGoodEnoughMode: boolean;
}

export function resolveCapacityLevel(profile: BioDigitalTwin): CapacityLevel {
  if (profile.settings.goodEnoughModeEnabled) return 'good-enough';
  return profile.capacityLevel;
}

export function getHomeState(profile: BioDigitalTwin): HomeState {
  const currentProfile = withCurrentPregnancyTiming(profile);
  const capacityLevel = resolveCapacityLevel(currentProfile);
  const suggestions = getRecommendationsForProfile(currentProfile);
  const isGoodEnoughMode = capacityLevel === 'good-enough';
  const context = getFeelingContext(currentProfile);

  const primaryRecommendation = suggestions[0] ?? null;
  const curatedMeals = getCuratedMealPreview(currentProfile, primaryRecommendation?.id);

  const primaryHint =
    context.focus.kind === 'restore'
      ? `Short night. ${hydrationClause(context)}`
      : context.focus.kind === 'hydration'
        ? hydrationClause(context)
        : context.focus.kind === 'symptom'
          ? `${formatSymptomLabel(context.focus.entry)} today. ${hydrationClause(context)}`
          : hydrationClause(context);

  return {
    capacityLevel,
    stateLabel: copy.capacityStates[capacityLevel],
    primaryHint,
    suggestionLabel: primaryRecommendation
      ? suggestionLabelForRecommendation(primaryRecommendation, context)
      : suggestionLabelForContext(context),
    primaryRecommendation,
    suggestions,
    curatedMeals,
    showDetailedSuggestions: !isGoodEnoughMode && capacityLevel !== 'nausea',
    isGoodEnoughMode,
  };
}

export function getPartnerSummary(profile: BioDigitalTwin): {
  headline: string;
  suggestions: string[];
  moodNote: string;
} {
  const state = getHomeState(profile);
  const context = getFeelingContext(profile);
  const foodTitles =
    state.suggestions.length > 0
      ? state.suggestions.map((rec) => rec.title)
      : state.primaryRecommendation
        ? [state.primaryRecommendation.title]
        : [];

  if (context.focus.kind === 'restore') {
    return {
      headline: 'She had a short night. A steady day helps most',
      suggestions: [...(foodTitles.length > 0 ? foodTitles : ['Offer an easy iron-rich bite']), hydrationClause(context)],
      moodNote: `Last night's sleep is her current status. Today's support is food, fluids, and rest, not monitoring.`,
    };
  }

  if (context.focus.kind === 'hydration') {
    return {
      headline: 'Fluids matter most for her today',
      suggestions: [
        ...(foodTitles.length > 0 ? foodTitles : ["Offer water without asking how much she's had"]),
        hydrationClause(context),
      ],
      moodNote: `Symptoms and hydration together shape what will feel doable. Offer help, not monitoring.`,
    };
  }

  if (context.focus.kind === 'symptom') {
    const label = formatSymptomLabel(context.focus.entry).toLowerCase();
    return {
      headline: `She's logged ${label} today`,
      suggestions: [...(foodTitles.length > 0 ? foodTitles : ['Keep bland snacks nearby']), hydrationClause(context)],
      moodNote: `Symptoms and hydration together shape what will feel doable. Offer help, not monitoring.`,
    };
  }

  if (state.isGoodEnoughMode) {
    return {
      headline: "She's having a low-capacity day",
      suggestions: [
        "Offer water without asking how much she's had",
        'Keep bland snacks nearby: crackers, toast, ginger tea',
      ],
      moodNote: "She's in good-enough mode, affirming whatever she eats is enough.",
    };
  }

  return {
    headline: 'Steady day. Light support is enough',
    suggestions: foodTitles.length > 0 ? [...foodTitles, hydrationClause(context)] : [hydrationClause(context)],
    moodNote: "She's doing well. Offer help, not monitoring.",
  };
}
