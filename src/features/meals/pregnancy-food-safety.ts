import {
  assessFoodSafety,
  type FoodSafetyLookupResult,
} from '@/src/lib/medical/resource-hub/food-safety';
import type { FoodSafetyVerdict } from '@/src/lib/medical/resource-hub/types';

export type PregnancySafetyStatus = 'safe' | 'unsafe';

export interface PregnancySafety {
  status: PregnancySafetyStatus;
  explanation: string;
  flaggedItems: string[];
}

const VERDICT_SEVERITY: Record<FoodSafetyVerdict, number> = {
  avoid: 5,
  cook_first: 4,
  ask_provider: 3,
  limit: 2,
  safer: 0,
};

function isUnsafeVerdict(verdict: FoodSafetyVerdict): boolean {
  return verdict !== 'safer';
}

function shortenExplanation(text: string, maxLen = 120): string {
  const trimmed = text.trim();
  if (trimmed.length <= maxLen) return trimmed;
  const sentence = trimmed.split(/(?<=[.!?])\s+/)[0] ?? trimmed;
  if (sentence.length <= maxLen) return sentence;
  return `${sentence.slice(0, maxLen - 1).trim()}…`;
}

function buildRuleExplanation(matches: FoodSafetyLookupResult[]): string {
  const sorted = [...matches].sort(
    (a, b) => VERDICT_SEVERITY[b.entry.verdict] - VERDICT_SEVERITY[a.entry.verdict]
  );
  const primary = sorted[0]?.entry;
  if (!primary) {
    return 'No common pregnancy food safety concerns detected for these ingredients.';
  }

  if (sorted.length === 1) {
    return shortenExplanation(primary.plainLanguage);
  }

  const secondary = sorted[1]?.entry;
  if (!secondary) {
    return shortenExplanation(primary.plainLanguage);
  }

  return shortenExplanation(
    `${primary.plainLanguage} Also note: ${secondary.label.toLowerCase()}.`
  );
}

/** Keyword-based pregnancy safety check using CDC/FDA/NHS/ACOG guidance. */
export function assessMealPregnancySafety(title: string, items: string[]): PregnancySafety {
  const seenEntryIds = new Set<string>();
  const matches: Array<{ source: string; result: FoodSafetyLookupResult }> = [];

  const sources = [title, ...items];
  for (const source of sources) {
    const result = assessFoodSafety(source);
    if (!result || !isUnsafeVerdict(result.entry.verdict)) continue;
    if (seenEntryIds.has(result.entry.id)) continue;
    seenEntryIds.add(result.entry.id);
    matches.push({ source, result });
  }

  if (matches.length === 0) {
    return {
      status: 'safe',
      explanation:
        'No common pregnancy food safety concerns detected. Use safe prep and follow your provider’s advice.',
      flaggedItems: [],
    };
  }

  const flaggedItems = matches.map(({ source }) => source);
  return {
    status: 'unsafe',
    explanation: buildRuleExplanation(matches.map((m) => m.result)),
    flaggedItems,
  };
}

function parseAiPregnancySafety(raw: unknown): PregnancySafety | null {
  if (!raw || typeof raw !== 'object') return null;
  const data = raw as Record<string, unknown>;
  const status = data.status;
  const explanation = data.explanation;
  if (status !== 'safe' && status !== 'unsafe') return null;
  if (typeof explanation !== 'string' || !explanation.trim()) return null;

  const concernsRaw = data.concerns;
  const flaggedItems = Array.isArray(concernsRaw)
    ? concernsRaw
        .map((item) => (typeof item === 'string' ? item.trim() : ''))
        .filter((item) => item.length > 0)
    : [];

  return {
    status,
    explanation: shortenExplanation(explanation.trim()),
    flaggedItems,
  };
}

/** Combine rule-based checks with Gemini’s visual/context assessment. Rules win when they flag a hazard. */
export function resolvePregnancySafety(
  title: string,
  items: string[],
  aiRaw: unknown
): PregnancySafety {
  const ruleBased = assessMealPregnancySafety(title, items);
  const ai = parseAiPregnancySafety(aiRaw);

  if (ruleBased.status === 'unsafe') {
    const flaggedItems = [
      ...new Set([...ruleBased.flaggedItems, ...(ai?.flaggedItems ?? [])]),
    ];
    return { ...ruleBased, flaggedItems };
  }

  if (ai?.status === 'unsafe') {
    return ai;
  }

  if (ai?.status === 'safe') {
    return {
      status: 'safe',
      explanation: ai.explanation,
      flaggedItems: [],
    };
  }

  return ruleBased;
}
