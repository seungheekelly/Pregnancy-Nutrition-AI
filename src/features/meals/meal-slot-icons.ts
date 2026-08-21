import type { SFSymbol } from 'expo-symbols';

import type { MealSlot } from '@/src/types';

export type MealSlotPlatformSymbol = {
  ios: SFSymbol;
  android: 'wb_sunny' | 'rice_bowl' | 'nightlight' | 'eco';
  web: 'wb_sunny' | 'rice_bowl' | 'nightlight' | 'eco';
};

/** Breakfast sun; lunch bowl; dinner moon; snack leaf. */
export const MEAL_SLOT_ICONS: Record<MealSlot, MealSlotPlatformSymbol> = {
  breakfast: { ios: 'sun.max.fill', android: 'wb_sunny', web: 'wb_sunny' },
  lunch: { ios: 'fork.knife', android: 'rice_bowl', web: 'rice_bowl' },
  dinner: { ios: 'moon.fill', android: 'nightlight', web: 'nightlight' },
  snack: { ios: 'leaf.fill', android: 'eco', web: 'eco' },
};

export function mealSlotIcon(slot: MealSlot): MealSlotPlatformSymbol {
  return MEAL_SLOT_ICONS[slot];
}
