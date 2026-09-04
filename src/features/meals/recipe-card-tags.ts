import { isCheckInSymptomTag } from '@/src/features/home/check-in-constants';
import { isAbundantNutrient, parseNutrientValue } from '@/src/features/meals/nutrient-analysis';
import {
  NUTRIENT_DEFINITIONS,
  type NutrientId,
  TIER1_MICRO_IDS,
  VITAL_MICRO_IDS,
  type VitalMicroId,
} from '@/src/features/meals/nutrient-reference';
import {
  NUTRIENT_RICH_LABELS,
  VITAL_NUTRIENT_BG,
  VITAL_NUTRIENT_COLORS,
  VITAL_SOURCE_TAG_LABELS,
} from '@/src/features/meals/vital-nutrient-theme';
import { macroTagStyle } from '@/src/features/meals/macro-nutrient-theme';
import type { CheckInSymptomTag, Recommendation } from '@/src/types';

export interface RecipeNutrientTag {
  id: NutrientId;
  label: string;
  color: string;
  backgroundColor: string;
}

const NUTRIENT_TAG_COLORS: Partial<
  Record<NutrientId, { color: string; backgroundColor: string }>
> = {
  fiber: { color: '#5A7A32', backgroundColor: 'rgba(90, 122, 50, 0.14)' },
  iodine: { color: '#2E6B8A', backgroundColor: 'rgba(46, 107, 138, 0.14)' },
  vitaminC: { color: '#C46A31', backgroundColor: 'rgba(196, 106, 49, 0.14)' },
  zinc: { color: '#8A7340', backgroundColor: 'rgba(138, 115, 64, 0.14)' },
  magnesium: { color: '#5A6A8A', backgroundColor: 'rgba(90, 106, 138, 0.14)' },
  vitaminB6: { color: '#8A4A9A', backgroundColor: 'rgba(138, 74, 154, 0.14)' },
  vitaminB12: { color: '#4A6A9A', backgroundColor: 'rgba(74, 106, 154, 0.14)' },
};

/** Prefer primary indications first, then other supported symptoms. */
export function buildSymptomHelpTags(recipe: Recommendation, max = 2): CheckInSymptomTag[] {
  const primary = recipe.primaryTags ?? [];
  const ordered = [
    ...primary,
    ...recipe.symptomTags.filter((tag) => !primary.includes(tag)),
  ];

  return ordered
    .filter(isCheckInSymptomTag)
    .filter((tag) => tag !== 'other')
    .slice(0, max);
}

function nutrientRichLabel(id: NutrientId): string | null {
  if (id in NUTRIENT_RICH_LABELS) {
    return NUTRIENT_RICH_LABELS[id as keyof typeof NUTRIENT_RICH_LABELS];
  }
  return null;
}

function nutrientTagStyle(id: NutrientId): RecipeNutrientTag | null {
  const label = nutrientRichLabel(id);
  if (!label) return null;

  if (id in VITAL_NUTRIENT_COLORS) {
    const vitalId = id as VitalMicroId;
    return {
      id,
      label: VITAL_SOURCE_TAG_LABELS[vitalId],
      color: VITAL_NUTRIENT_COLORS[vitalId],
      backgroundColor: VITAL_NUTRIENT_BG[vitalId],
    };
  }

  const macroStyle = macroTagStyle(id);
  if (macroStyle) {
    const label = nutrientRichLabel(id);
    if (!label) return null;
    return { id, label, ...macroStyle };
  }

  const colors = NUTRIENT_TAG_COLORS[id];
  if (!colors) return null;
  return { id, label, ...colors };
}

function nutrientPriority(id: NutrientId): number {
  const tier1 = TIER1_MICRO_IDS.indexOf(id as (typeof TIER1_MICRO_IDS)[number]);
  if (tier1 >= 0) return tier1;
  if (id === 'protein') return 10;
  if (id === 'fiber') return 11;
  const vital = VITAL_MICRO_IDS.indexOf(id as VitalMicroId);
  if (vital >= 0) return vital;
  return 20;
}

/** Tags for nutrients this recipe meaningfully contributes (≥10% of daily target). */
export function buildAbundantNutrientTags(
  nutrients: Array<{ label: string; amount: string }>,
  max = 2
): RecipeNutrientTag[] {
  const abundant = new Map<NutrientId, number>();

  for (const nutrient of nutrients) {
    const parsed = parseNutrientValue(nutrient.amount, nutrient.label);
    if (!parsed) continue;
    if (!isAbundantNutrient(parsed.id, parsed.value, parsed.unit)) continue;

    const style = nutrientTagStyle(parsed.id);
    if (!style) continue;

    const richness = parsed.value / (NUTRIENT_DEFINITIONS[parsed.id].dailyTarget ?? 1);
    const existing = abundant.get(parsed.id);
    if (existing == null || richness > existing) {
      abundant.set(parsed.id, richness);
    }
  }

  return [...abundant.entries()]
    .sort((a, b) => nutrientPriority(a[0]) - nutrientPriority(b[0]) || b[1] - a[1])
    .slice(0, max)
    .map(([id]) => nutrientTagStyle(id)!)
    .filter(Boolean);
}
