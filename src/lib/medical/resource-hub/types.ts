import type { CredibleSource } from '@/src/types';

/** Sources that may appear in user-facing citations. */
export type CiteableAuthority = CredibleSource;

/** Internal-only references — never shown as citations in the UI. */
export type InternalReferenceId = 'lamaze_nutrition' | 'hopkins_nutrition';

export type ResourceRole = 'citeable' | 'internal_reference';

export type ResourceTopic =
  | 'hydration'
  | 'nausea'
  | 'nutrients'
  | 'food_safety'
  | 'fish_seafood'
  | 'folic_acid'
  | 'healthy_diet'
  | 'caffeine'
  | 'general_pregnancy';

export interface ResourceSource {
  id: string;
  title: string;
  url: string;
  role: ResourceRole;
  /** Present only when role is citeable. */
  authority?: CiteableAuthority;
  topics: ResourceTopic[];
  notes?: string;
}

export type FoodSafetyVerdict = 'safer' | 'limit' | 'avoid' | 'cook_first' | 'ask_provider';

export interface FoodSafetyEntry {
  id: string;
  /** Lowercase match terms for scan / chat lookup. */
  keywords: string[];
  label: string;
  verdict: FoodSafetyVerdict;
  plainLanguage: string;
  saferAlternative?: string;
  citationIds: string[];
}

export interface NutrientGuidance {
  id: string;
  label: string;
  dailyAmount?: string;
  whyItMatters: string;
  foodSources: string[];
  citationIds: string[];
}
