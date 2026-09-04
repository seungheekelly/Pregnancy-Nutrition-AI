import type { NutrientId } from '@/src/features/meals/nutrient-reference';

export type NutrientTagIconName = {
  ios: string;
  android: string;
  web: string;
};

/** Icons for nutrient-rich tags beyond the six vital micro badges. */
export const NUTRIENT_TAG_ICONS: Partial<Record<NutrientId, NutrientTagIconName>> = {
  protein: { ios: 'fork.knife', android: 'restaurant', web: 'restaurant' },
  fiber: { ios: 'rectangle.stack.fill', android: 'layers', web: 'layers' },
  iodine: { ios: 'drop.circle.fill', android: 'water', web: 'water' },
  vitaminC: { ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' },
  vitaminB6: { ios: '6.circle.fill', android: 'looks_6', web: 'looks_6' },
  vitaminB12: { ios: 'capsule.fill', android: 'medication', web: 'medication' },
  zinc: { ios: 'shield.fill', android: 'shield', web: 'shield' },
  magnesium: { ios: 'bolt.fill', android: 'bolt', web: 'bolt' },
};
