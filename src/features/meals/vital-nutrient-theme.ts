import type { SFSymbol } from 'expo-symbols';

import { isAbundantNutrient } from '@/src/features/meals/nutrient-analysis';
import type { VitalMicroId } from '@/src/features/meals/nutrient-reference';

/** Six vital micronutrients — equal HSL saturation (58%) and lightness (46%); hues spaced for distinction. */
export const VITAL_NUTRIENT_COLORS: Record<VitalMicroId, string> = {
  folate: '#36B931',
  iron: '#B93A31',
  calcium: '#313DB9',
  dha: '#31B9A7',
  vitaminD: '#DBBA24',
  choline: '#8731B9',
};

export const VITAL_NUTRIENT_BG: Record<VitalMicroId, string> = {
  folate: 'rgba(54, 185, 49, 0.14)',
  iron: 'rgba(185, 58, 49, 0.14)',
  calcium: 'rgba(49, 61, 185, 0.14)',
  dha: 'rgba(49, 185, 167, 0.14)',
  vitaminD: 'rgba(219, 186, 36, 0.14)',
  choline: 'rgba(135, 49, 185, 0.14)',
};

export const VITAL_NUTRIENT_BORDER: Record<VitalMicroId, string> = {
  folate: 'rgba(54, 185, 49, 0.28)',
  iron: 'rgba(185, 58, 49, 0.28)',
  calcium: 'rgba(49, 61, 185, 0.28)',
  dha: 'rgba(49, 185, 167, 0.28)',
  vitaminD: 'rgba(219, 186, 36, 0.28)',
  choline: 'rgba(135, 49, 185, 0.28)',
};

export type PlatformSymbol = {
  ios: SFSymbol;
  android: 'eco' | 'water_drop' | 'fitness_center' | 'wb_sunny' | 'psychology';
  web: 'eco' | 'water_drop' | 'fitness_center' | 'wb_sunny' | 'psychology';
};

export const VITAL_NUTRIENT_ICONS: Partial<Record<VitalMicroId, PlatformSymbol>> = {
  folate: { ios: 'leaf.fill', android: 'eco', web: 'eco' },
  iron: { ios: 'drop.fill', android: 'water_drop', web: 'water_drop' },
  calcium: { ios: 'figure.strengthtraining.traditional', android: 'fitness_center', web: 'fitness_center' },
  vitaminD: { ios: 'sun.max.fill', android: 'wb_sunny', web: 'wb_sunny' },
  choline: { ios: 'brain.head.profile', android: 'psychology', web: 'psychology' },
};

/** Card tag label when a meal is a good source (≥10% daily target). */
export const NUTRIENT_RICH_LABELS = {
  iron: 'Iron-rich',
  folate: 'Folate-rich',
  calcium: 'Calcium-rich',
  choline: 'Choline-rich',
  iodine: 'Iodine-rich',
  dha: 'DHA-rich',
  vitaminD: 'Vitamin D-rich',
  vitaminC: 'Vitamin C-rich',
  vitaminB6: 'Vitamin B6-rich',
  vitaminB12: 'Vitamin B12-rich',
  zinc: 'Zinc-rich',
  magnesium: 'Magnesium-rich',
  protein: 'Protein-rich',
  fiber: 'Fiber-rich',
} as const;

/** Short tag label shown on meal cards when a meal is a good source. */
export const VITAL_SOURCE_TAG_LABELS: Record<VitalMicroId, string> = {
  folate: NUTRIENT_RICH_LABELS.folate,
  iron: NUTRIENT_RICH_LABELS.iron,
  calcium: NUTRIENT_RICH_LABELS.calcium,
  dha: NUTRIENT_RICH_LABELS.dha,
  vitaminD: NUTRIENT_RICH_LABELS.vitaminD,
  choline: NUTRIENT_RICH_LABELS.choline,
};

const LEGACY_TAG_TO_VITAL: Record<string, VitalMicroId> = {
  'iron-rich': 'iron',
  'folate-rich': 'folate',
  'good folate source': 'folate',
  'calcium-rich': 'calcium',
  'calcium support': 'calcium',
  'omega-3 support': 'dha',
  'dha-rich': 'dha',
  'vitamin d-rich': 'vitaminD',
  'vitamin d source': 'vitaminD',
  'choline-rich': 'choline',
};

export interface VitalSourceTag {
  id: VitalMicroId;
  label: string;
  color: string;
  backgroundColor: string;
}

export function isRichVitalSource(id: VitalMicroId, mealAmount: number, unit = 'mg'): boolean {
  return isAbundantNutrient(id, mealAmount, unit);
}

export function buildVitalSourceTags(
  nutrients: Array<{ label: string; amount: string }>,
  parseValue: (amount: string, label: string) => { id: string; value: number; unit?: string } | null
): VitalSourceTag[] {
  const found = new Set<VitalMicroId>();

  for (const nutrient of nutrients) {
    const parsed = parseValue(nutrient.amount, nutrient.label);
    if (!parsed) continue;
    const id = parsed.id as VitalMicroId;
    if (!(id in VITAL_NUTRIENT_COLORS)) continue;
    if (isRichVitalSource(id, parsed.value, parsed.unit)) {
      found.add(id);
    }
  }

  return [...found].map((id) => ({
    id,
    label: VITAL_SOURCE_TAG_LABELS[id],
    color: VITAL_NUTRIENT_COLORS[id],
    backgroundColor: VITAL_NUTRIENT_BG[id],
  }));
}

function isVitalMicroId(id: string): id is VitalMicroId {
  return id in VITAL_NUTRIENT_COLORS;
}

function tagForVital(id: VitalMicroId): VitalSourceTag {
  return {
    id,
    label: VITAL_SOURCE_TAG_LABELS[id],
    color: VITAL_NUTRIENT_COLORS[id],
    backgroundColor: VITAL_NUTRIENT_BG[id],
  };
}

/** Short colored tags for a meal’s main vital nutrients (rich sources first). */
export function buildMainVitalTags(
  nutrients: Array<{ label: string; amount: string }>,
  parseValue: (amount: string, label: string) => { id: string; value: number; unit?: string } | null
): VitalSourceTag[] {
  const rich: VitalMicroId[] = [];

  for (const nutrient of nutrients) {
    const parsed = parseValue(nutrient.amount, nutrient.label);
    if (!parsed || !isVitalMicroId(parsed.id)) continue;
    if (rich.includes(parsed.id)) continue;
    if (isRichVitalSource(parsed.id, parsed.value, parsed.unit ?? 'mg')) rich.push(parsed.id);
  }

  return rich.slice(0, 3).map((id) => tagForVital(id));
}

/** Strip generic vital tags when we show structured nutrient badges. */
export function filterNonVitalTags(tags: string[], vitalIds: VitalMicroId[]): string[] {
  const vitalIdSet = new Set(vitalIds);
  const suppressed = new Set(
    Object.entries(LEGACY_TAG_TO_VITAL)
      .filter(([, id]) => vitalIdSet.has(id))
      .map(([tag]) => tag)
  );

  return tags.filter((tag) => !suppressed.has(tag.toLowerCase()));
}

export function vitalIdFromLegacyTag(tag: string): VitalMicroId | null {
  return LEGACY_TAG_TO_VITAL[tag.toLowerCase()] ?? null;
}
