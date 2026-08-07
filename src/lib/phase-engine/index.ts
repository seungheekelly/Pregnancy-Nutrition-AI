import type { BioDigitalTwin } from '@/src/features/bio-twin/types';
import type { CapacityLevel, Recommendation } from '@/src/types';
import { copy } from '@/src/constants/copy';
import { getRecommendationsForProfile } from '@/src/features/recommendations/service';

export interface HomeState {
  capacityLevel: CapacityLevel;
  stateLabel: string;
  primaryHint: string;
  primaryRecommendation: Recommendation | null;
  secondaryRecommendations: Recommendation[];
  showDetailedSuggestions: boolean;
  isGoodEnoughMode: boolean;
}

export function resolveCapacityLevel(profile: BioDigitalTwin): CapacityLevel {
  if (profile.settings.goodEnoughModeEnabled) return 'good-enough';
  return profile.capacityLevel;
}

export function getHomeState(profile: BioDigitalTwin): HomeState {
  const capacityLevel = resolveCapacityLevel(profile);
  const recommendations = getRecommendationsForProfile(profile);
  const isGoodEnoughMode = capacityLevel === 'good-enough';

  const primaryRecommendation = isGoodEnoughMode ? null : recommendations[0] ?? null;
  const secondaryRecommendations = isGoodEnoughMode ? [] : recommendations.slice(1, 3);

  const hintMap: Record<CapacityLevel, string> = {
    normal: copy.hints.default,
    low: copy.hints.iron,
    nausea: 'Gentle, bland options may sit better today — no pressure to eat more.',
    'good-enough': copy.goodEnough.body,
  };

  return {
    capacityLevel,
    stateLabel: copy.capacityStates[capacityLevel],
    primaryHint: hintMap[capacityLevel],
    primaryRecommendation,
    secondaryRecommendations,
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

  if (state.isGoodEnoughMode) {
    return {
      headline: 'She\'s having a low-capacity day',
      suggestions: ['Offer water without asking how much she\'s had', 'Keep bland snacks nearby — crackers, toast, ginger tea'],
      moodNote: 'She\'s in good-enough mode — affirming whatever she eats is enough.',
    };
  }

  if (state.capacityLevel === 'nausea') {
    return {
      headline: 'Nausea day — gentle support helps',
      suggestions: ['Cold foods often sit better than hot meals', 'Ginger tea or crackers may help', 'Avoid strong smells in the kitchen'],
      moodNote: 'Low appetite is common — not a sign she\'s failing.',
    };
  }

  if (state.capacityLevel === 'low') {
    return {
      headline: 'Low appetite today',
      suggestions: state.secondaryRecommendations.map((r) => r.title).slice(0, 2),
      moodNote: 'Small, nutrient-dense options work better than big meals.',
    };
  }

  return {
    headline: 'Steady day — light support is enough',
    suggestions: state.primaryRecommendation ? [state.primaryRecommendation.title] : ['Hydration and balanced meals'],
    moodNote: 'She\'s doing well — offer help, not monitoring.',
  };
}
