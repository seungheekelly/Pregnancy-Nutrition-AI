import type { MacroNutrientId } from '@/src/features/meals/nutrient-reference';

export type CircleMacroId = 'protein' | 'fat' | 'carbs';

/** Primary macro colors — tags, labels, and ring strokes on light backgrounds. */
export const MACRO_NUTRIENT_COLORS: Record<CircleMacroId, string> = {
  protein: '#CB30E0',
  fat: '#F5B87A',
  carbs: '#6D4832',
};

/** Ring strokes on dark or photo backgrounds (scan result). */
export const MACRO_NUTRIENT_RING_ON_DARK: Record<CircleMacroId, string> = {
  protein: '#EDA0F4',
  fat: '#F5B87A',
  carbs: '#BA9478',
};

export const MACRO_NUTRIENT_BG: Record<CircleMacroId, string> = {
  protein: 'rgba(203, 48, 224, 0.14)',
  fat: 'rgba(245, 184, 122, 0.14)',
  carbs: 'rgba(109, 72, 50, 0.14)',
};

/** Unfilled portion of macro rings on light backgrounds. */
export const MACRO_NUTRIENT_RING_TRACK: Record<CircleMacroId, string> = {
  protein: 'rgba(203, 48, 224, 0.22)',
  fat: 'rgba(245, 184, 122, 0.3)',
  carbs: 'rgba(109, 72, 50, 0.18)',
};

/** Unfilled portion of macro rings on dark / photo backgrounds. */
export const MACRO_NUTRIENT_RING_TRACK_ON_DARK: Record<CircleMacroId, string> = {
  protein: 'rgba(237, 160, 244, 0.38)',
  fat: 'rgba(245, 184, 122, 0.38)',
  carbs: 'rgba(186, 148, 120, 0.38)',
};

export function macroTagStyle(id: MacroNutrientId): { color: string; backgroundColor: string } | null {
  if (id === 'protein' || id === 'fat' || id === 'carbs') {
    return {
      color: MACRO_NUTRIENT_COLORS[id],
      backgroundColor: MACRO_NUTRIENT_BG[id],
    };
  }
  return null;
}
