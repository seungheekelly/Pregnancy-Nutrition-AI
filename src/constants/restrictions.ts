export const DIETARY_PREFERENCES = [
  'None',
  'Vegetarian',
  'Vegan',
  'Pescatarian',
  'Gluten-free',
  'Dairy-free',
  'Lactose intolerance',
  'Keto',
  'Low carb',
  'Nut allergy',
  'Low sodium',
  'Gestational diabetes',
  'Halal',
  'Kosher',
] as const;

/** @deprecated Use DIETARY_PREFERENCES */
export const DIETARY_RESTRICTIONS = DIETARY_PREFERENCES;

export type DietaryPreference = (typeof DIETARY_PREFERENCES)[number];
export type DietaryRestriction = DietaryPreference;
