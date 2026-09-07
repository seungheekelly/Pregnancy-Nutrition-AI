import {
  resolveMealLogThumbnail,
  saveMealScanThumbnailFromPayload,
  scanPayloadFromStoredUri,
  type ScanImagePayload,
  urisToScanPayloads,
} from '@/src/features/onboarding/image-utils';
import { formatMealMenuName } from '@/src/features/home/meal-insights';
import { inferMealSlot, MEAL_SLOT_LABELS, type MealSlot } from '@/src/features/meals/day-log';
import {
  buildLabelLogInferredItems,
  normalizeLabelScanItems,
  parseLabelServingInfo,
  type LabelServingInfo,
} from '@/src/features/meals/label-serving';
import {
  resolvePregnancySafety,
  type PregnancySafety,
} from '@/src/features/meals/pregnancy-food-safety';
import { getConvexClient, isConvexConfigured, isConvexGeminiConfigured } from '@/src/lib/convex/client';

export type { MealSlot };

export interface MealScanMacros {
  proteinG: number;
  fatsG: number;
  carbsG: number;
}

export type MealScanMode = 'food' | 'label';

export interface MealScanResult {
  /** Full-size preview for the scan result screen. */
  imageUri: string;
  /** Saved automatically when detection completes — used on the meal log card. */
  thumbnailUri: string;
  /** JPEG used for scan — kept so log can rebuild the thumbnail if needed. */
  scanPayload: ScanImagePayload;
  title: string;
  items: string[];
  confidence: number;
  slot: MealSlot;
  slotLabel: string;
  prepMinutes: number | null;
  macros: MealScanMacros;
  scanMode: MealScanMode;
  pregnancySafety: PregnancySafety;
  /** Per-serving label metadata — only set for label scans. */
  labelServing: LabelServingInfo | null;
}

export type { LabelServingInfo, PregnancySafety };

type MealScanCore = Omit<MealScanResult, 'scanPayload' | 'thumbnailUri'>;

function asFiniteNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim()) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

/** Seasonings / micro-accents we never surface as "ingredients detected". */
const EXCLUDED_INGREDIENT_PATTERNS = [
  /^salt$/i,
  /^sea salt$/i,
  /^kosher salt$/i,
  /^(black |white |ground )?pepper$/i,
  /^peppercorns?$/i,
  /^spices?$/i,
  /^seasoning$/i,
  /^garlic (powder|salt)$/i,
  /^paprika$/i,
  /^chili flakes?$/i,
  /^red pepper flakes?$/i,
  /^oil$/i,
  /^(olive |cooking )?oil drizzle$/i,
  /^butter$/i,
];

function isExcludedIngredient(name: string): boolean {
  const normalized = name.trim();
  return EXCLUDED_INGREDIENT_PATTERNS.some((pattern) => pattern.test(normalized));
}

function asStringArray(value: unknown, scanMode: MealScanMode): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter((item) => {
      if (item.length === 0) return false;
      if (scanMode === 'label') return true;
      return !isExcludedIngredient(item);
    });
}

function titleFromItems(items: string[], scanMode: MealScanMode): string {
  if (items.length === 0) {
    return scanMode === 'label' ? 'Could not read label' : 'Could not detect a meal';
  }
  return formatMealMenuName(items);
}

function roundGrams(value: number | null): number {
  if (value == null || value < 0) return 0;
  return Math.round(value);
}

/** Coerce Gemini JSON into a stable meal scan result. */
export function normalizeMealScanResponse(
  raw: unknown,
  imageUri: string,
  scanMode: MealScanMode = 'food'
): MealScanCore {
  const loggedAt = new Date().toISOString();
  const timeSlot = inferMealSlot(loggedAt);
  const data = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  let items = asStringArray(data.items, scanMode);
  const title =
    typeof data.title === 'string' && data.title.trim()
      ? data.title.trim()
      : titleFromItems(items, scanMode);

  if (scanMode === 'label') {
    items = normalizeLabelScanItems(title, items);
  }
  const slot = timeSlot;
  const confidenceRaw = asFiniteNumber(data.confidence);
  const confidence =
    confidenceRaw == null ? (items.length > 0 ? 0.7 : 0.2) : Math.max(0, Math.min(1, confidenceRaw));
  const prepRaw = asFiniteNumber(data.prepMinutes);
  const prepMinutes =
    prepRaw == null || prepRaw <= 0 ? null : Math.min(240, Math.round(prepRaw));

  const macrosRaw =
    data.macros && typeof data.macros === 'object' ? (data.macros as Record<string, unknown>) : {};

  const pregnancySafety = resolvePregnancySafety(
    title,
    items,
    data.pregnancySafety
  );

  const labelServing = scanMode === 'label' ? parseLabelServingInfo(data.servingInfo) : null;

  return {
    imageUri,
    title,
    items,
    confidence,
    slot,
    slotLabel: MEAL_SLOT_LABELS[slot],
    prepMinutes,
    macros: {
      proteinG: roundGrams(asFiniteNumber(macrosRaw.proteinG)),
      fatsG: roundGrams(asFiniteNumber(macrosRaw.fatsG)),
      carbsG: roundGrams(asFiniteNumber(macrosRaw.carbsG)),
    },
    scanMode,
    pregnancySafety,
    labelServing,
  };
}

export async function isMealScanningAvailable(): Promise<boolean> {
  if (!isConvexConfigured()) return false;
  return isConvexGeminiConfigured();
}

/** Analyze a meal or food-label photo via Gemini on Convex. */
export async function detectMealFromPhoto(
  imageUri: string,
  scanMode: MealScanMode = 'food'
): Promise<MealScanResult> {
  if (!isConvexConfigured()) {
    throw new Error('SCAN_SERVICE_UNAVAILABLE');
  }

  if (!(await isConvexGeminiConfigured())) {
    throw new Error('SCAN_SERVICE_UNAVAILABLE');
  }

  const client = getConvexClient();
  if (!client) {
    throw new Error('SCAN_SERVICE_UNAVAILABLE');
  }

  const stored = scanPayloadFromStoredUri(imageUri);
  const payload = stored ?? (await urisToScanPayloads([imageUri]))[0];
  if (!payload?.base64) {
    throw new Error('Could not prepare photo for meal scanning');
  }

  const { api } = await import('@/convex/_generated/api');
  const raw = await client.action(api.mealScan.analyzeMealPhoto, {
    base64Image: payload.base64,
    mimeType: payload.mimeType,
    scanMode,
  });

  const thumbnailUri = await saveMealScanThumbnailFromPayload(payload);

  return {
    ...normalizeMealScanResponse(raw, imageUri, scanMode),
    thumbnailUri,
    scanPayload: payload,
  };
}

export { resolveMealLogThumbnail };
