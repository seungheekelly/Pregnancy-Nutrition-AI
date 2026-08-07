export const DIETARY_RESTRICTIONS = [
  'Vegetarian',
  'Vegan',
  'Gluten-free',
  'Dairy-free',
  'Nut allergy',
  'Low sodium',
  'Gestational diabetes',
  'Halal',
  'Kosher',
] as const;

export type DietaryRestriction = (typeof DIETARY_RESTRICTIONS)[number];
