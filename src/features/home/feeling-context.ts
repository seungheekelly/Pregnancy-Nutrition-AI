import type {
  BioDigitalTwin,
  CapacityLevel,
  CheckInSymptomEntry,
  CheckInSymptomTag,
  LabResult,
  PregnancyType,
  Recommendation,
  SymptomSeverity,
  Trimester,
} from '@/src/types';

import {
  formatSymptomLabel,
  getLocalDateKey,
  normalizeCheckInSymptoms,
  SYMPTOM_LABELS,
} from '@/src/features/home/check-in-constants';
import { getTimeOfDayGreeting } from '@/src/features/home/greeting';
import {
  DAILY_HYDRATION_TARGET_ML,
  formatHydrationMl,
  getTodayHydrationMl,
} from '@/src/features/hydration/intake';
import { resolveWhyHelps } from '@/src/features/recommendations/why-helps';

export type DayPart = 'morning' | 'afternoon' | 'evening';
export type HydrationStatus = 'none' | 'low' | 'behind' | 'ok';

/** What the dashboard should organize around, not always the latest log. */
export type DayFocus =
  | { kind: 'check-in' }
  | { kind: 'hydration' }
  | { kind: 'restore' }
  | { kind: 'symptom'; entry: CheckInSymptomEntry };

export type NeedKey = CheckInSymptomTag | 'hydration';

export interface FeelingContext {
  symptoms: CheckInSymptomEntry[];
  latest: CheckInSymptomEntry | null;
  focus: DayFocus;
  tags: CheckInSymptomTag[];
  actionTags: CheckInSymptomTag[];
  hydrationMl: number;
  hydrationRatio: number;
  hydrationStatus: HydrationStatus;
  nowPart: DayPart;
  weekOfPregnancy: number;
  trimester: Trimester;
  pregnancyType?: PregnancyType;
  lowIron: boolean;
  capacityLevel: CapacityLevel;
  dietaryRestrictions: string[];
  /** How much attention each need deserves today. Not linear with severity. */
  needScores: Partial<Record<NeedKey, number>>;
}

/** Daytime: safety, eating, fluids, and energy outrank last night's sleep. */
const DAYTIME_PRIORITY: Record<CheckInSymptomTag, number> = {
  dizziness: 100,
  nausea: 96,
  'braxton-hicks': 92,
  cramping: 86,
  headache: 82,
  fatigue: 78,
  swelling: 74,
  heartburn: 70,
  constipation: 66,
  breathlessness: 62,
  'back-pain': 48,
  'mood-swings': 44,
  other: 36,
  'frequent-urination': 28,
  insomnia: 22,
};

/** Evening: heartburn, rest, and bladder timing rise; still don't outrank dizziness or nausea. */
const EVENING_PRIORITY: Record<CheckInSymptomTag, number> = {
  dizziness: 100,
  nausea: 96,
  'braxton-hicks': 90,
  heartburn: 88,
  insomnia: 86,
  cramping: 84,
  headache: 80,
  'frequent-urination': 78,
  fatigue: 70,
  breathlessness: 64,
  swelling: 60,
  constipation: 50,
  'back-pain': 46,
  'mood-swings': 44,
  other: 36,
};

/** Moderate is not halfway to severe. Some symptoms need a plan at moderate. */
const SEVERITY_CURVE: Record<CheckInSymptomTag, Record<SymptomSeverity, number>> = {
  nausea: { mild: 1.05, moderate: 1.48, severe: 1.72 },
  dizziness: { mild: 1.12, moderate: 1.52, severe: 1.88 },
  'braxton-hicks': { mild: 1.08, moderate: 1.42, severe: 1.7 },
  heartburn: { mild: 0.92, moderate: 1.42, severe: 1.68 },
  insomnia: { mild: 0.88, moderate: 1.38, severe: 1.58 },
  fatigue: { mild: 0.82, moderate: 1.18, severe: 1.48 },
  headache: { mild: 0.95, moderate: 1.28, severe: 1.55 },
  swelling: { mild: 0.68, moderate: 1.22, severe: 1.5 },
  constipation: { mild: 0.85, moderate: 1.25, severe: 1.45 },
  cramping: { mild: 0.95, moderate: 1.3, severe: 1.55 },
  breathlessness: { mild: 0.9, moderate: 1.32, severe: 1.58 },
  'back-pain': { mild: 0.72, moderate: 1.0, severe: 1.28 },
  'mood-swings': { mild: 0.75, moderate: 1.12, severe: 1.4 },
  'frequent-urination': { mild: 0.7, moderate: 1.05, severe: 1.25 },
  other: { mild: 0.7, moderate: 1.0, severe: 1.2 },
};

function priorityFor(tag: CheckInSymptomTag, part: DayPart): number {
  return part === 'evening' ? EVENING_PRIORITY[tag] : DAYTIME_PRIORITY[tag];
}

/** How much this symptom tends to matter at this week (ACOG/NHS timing). */
function weekFactor(tag: CheckInSymptomTag, week: number): number {
  switch (tag) {
    case 'nausea':
      if (week <= 14) return 1.28;
      if (week <= 20) return 1.08;
      return 0.82;
    case 'fatigue':
      if (week < 12) return 0.88;
      if (week <= 34) return 1.16;
      return 1.08;
    case 'heartburn':
      if (week >= 28) return 1.38;
      if (week >= 20) return 1.18;
      return 0.9;
    case 'swelling':
      if (week >= 30) return 1.32;
      if (week >= 24) return 1.16;
      return 0.88;
    case 'breathlessness':
      return week >= 28 ? 1.28 : 1;
    case 'insomnia':
      return week >= 28 ? 1.18 : 1;
    case 'braxton-hicks':
      if (week >= 28) return 1.22;
      if (week >= 20) return 1.12;
      return 0.85;
    case 'constipation':
      return week >= 14 ? 1.1 : 1;
    case 'dizziness':
      return week >= 16 ? 1.12 : 1;
    case 'frequent-urination':
      if (week <= 12 || week >= 28) return 1.12;
      return 0.95;
    default:
      return 1;
  }
}

function profileFactor(
  tag: CheckInSymptomTag,
  lowIron: boolean,
  pregnancyType: PregnancyType | undefined,
  capacityLevel: CapacityLevel,
  hydrationStatus: HydrationStatus
): number {
  let factor = 1;
  if (lowIron && (tag === 'fatigue' || tag === 'dizziness')) factor *= 1.35;
  if (pregnancyType === 'multiples' && (tag === 'fatigue' || tag === 'dizziness' || tag === 'constipation')) {
    factor *= 1.18;
  }
  if (pregnancyType === 'multiples' && tag === 'swelling') factor *= 1.1;
  if (capacityLevel === 'nausea' && tag === 'nausea') factor *= 1.22;
  if ((capacityLevel === 'low' || capacityLevel === 'good-enough') && tag === 'fatigue') factor *= 1.12;
  if (hydrationStatus === 'none' || hydrationStatus === 'low') {
    if (tag === 'headache' || tag === 'dizziness' || tag === 'braxton-hicks' || tag === 'swelling') {
      factor *= 1.2;
    }
  }
  return factor;
}

export function detectLowIron(labs: LabResult[]): boolean {
  return labs.some((lab) => {
    const name = lab.name.toLowerCase();
    if (!/iron|ferritin|hemoglobin|haemoglobin|\bhgb\b|\bhb\b|anemi/.test(name)) return false;
    if (lab.flaggedAbnormal) return true;
    const blob = `${lab.value} ${lab.plainLanguageExplanation ?? ''} ${lab.referenceRange ?? ''}`.toLowerCase();
    if (/\blow\b|deficient|below/.test(blob)) return true;
    const numeric = parseFloat(lab.value.replace(/[^\d.]/g, ''));
    if (!Number.isFinite(numeric)) return false;
    if (/ferritin/.test(name) && numeric < 30) return true;
    if (/hemoglobin|haemoglobin|\bhgb\b|\bhb\b/.test(name) && numeric < 11) return true;
    return false;
  });
}

function hydrationFocusScore(status: HydrationStatus, part: DayPart): number {
  if (status === 'ok') return 0;
  if (part === 'evening') {
    if (status === 'none') return 62;
    if (status === 'low') return 52;
    return 36;
  }
  if (status === 'none') return part === 'afternoon' ? 94 : 88;
  if (status === 'low') return part === 'afternoon' ? 86 : 80;
  return part === 'afternoon' ? 56 : 48;
}

type NeedFacts = {
  symptoms: CheckInSymptomEntry[];
  latest: CheckInSymptomEntry | null;
  nowPart: DayPart;
  weekOfPregnancy: number;
  pregnancyType?: PregnancyType;
  lowIron: boolean;
  capacityLevel: CapacityLevel;
  hydrationStatus: HydrationStatus;
  tags: CheckInSymptomTag[];
};

function coBoost(entry: CheckInSymptomEntry, facts: NeedFacts): number {
  const { tags, nowPart, hydrationStatus, lowIron } = facts;
  if (entry.tag === 'heartburn' && nowPart === 'evening' && (tags.includes('insomnia') || entry.severity !== 'mild')) {
    return 16;
  }
  if (entry.tag === 'nausea' && entry.severity !== 'mild') return 12;
  if (entry.tag === 'braxton-hicks' && hydrationStatus !== 'ok') return 18;
  if (entry.tag === 'constipation' && lowIron) return 10;
  if (entry.tag === 'dizziness' && tags.includes('fatigue')) return 8;
  return 0;
}

function rawSymptomNeed(entry: CheckInSymptomEntry, facts: NeedFacts): number {
  const recency = facts.latest && entry.id === facts.latest.id ? 8 : 0;
  return (
    priorityFor(entry.tag, facts.nowPart) *
      SEVERITY_CURVE[entry.tag][entry.severity] *
      weekFactor(entry.tag, facts.weekOfPregnancy) *
      profileFactor(
        entry.tag,
        facts.lowIron,
        facts.pregnancyType,
        facts.capacityLevel,
        facts.hydrationStatus
      ) +
    recency +
    coBoost(entry, facts)
  );
}

function buildNeedScores(facts: NeedFacts): Partial<Record<NeedKey, number>> {
  const scores: Partial<Record<NeedKey, number>> = {};
  const hydrationNeed = hydrationFocusScore(facts.hydrationStatus, facts.nowPart);
  if (hydrationNeed > 0) scores.hydration = hydrationNeed;

  for (const entry of facts.symptoms) {
    if (entry.tag === 'insomnia' && facts.nowPart !== 'evening') {
      const restore =
        priorityFor('fatigue', facts.nowPart) *
        SEVERITY_CURVE.fatigue[entry.severity] *
        weekFactor('fatigue', facts.weekOfPregnancy) *
        profileFactor(
          'fatigue',
          facts.lowIron,
          facts.pregnancyType,
          facts.capacityLevel,
          facts.hydrationStatus
        ) *
        0.94;
      scores.fatigue = Math.max(scores.fatigue ?? 0, restore);
      continue;
    }
    if (entry.tag === 'frequent-urination' && facts.nowPart !== 'evening') {
      scores[entry.tag] = Math.max(scores[entry.tag] ?? 0, rawSymptomNeed(entry, facts) * 0.4);
      continue;
    }
    scores[entry.tag] = Math.max(scores[entry.tag] ?? 0, rawSymptomNeed(entry, facts));
  }

  return scores;
}

function resolveDayFocus(
  symptoms: CheckInSymptomEntry[],
  needScores: Partial<Record<NeedKey, number>>,
  part: DayPart
): DayFocus {
  let bestKey: NeedKey | null = null;
  let bestScore = 0;
  for (const [key, value] of Object.entries(needScores) as [NeedKey, number | undefined][]) {
    if ((value ?? 0) > bestScore) {
      bestScore = value ?? 0;
      bestKey = key;
    }
  }

  if (!bestKey || bestScore <= 0) return { kind: 'check-in' };
  if (bestKey === 'hydration') return { kind: 'hydration' };

  const loggedInsomnia = symptoms.some((entry) => entry.tag === 'insomnia');
  if (bestKey === 'fatigue' && loggedInsomnia && part !== 'evening') {
    return { kind: 'restore' };
  }

  const entry = symptoms.find((item) => item.tag === bestKey) ?? null;
  if (!entry) return { kind: 'check-in' };
  return { kind: 'symptom', entry };
}

function buildActionTags(
  symptoms: CheckInSymptomEntry[],
  focus: DayFocus,
  part: DayPart
): CheckInSymptomTag[] {
  const tags = new Set<CheckInSymptomTag>();
  for (const entry of symptoms) {
    if (part !== 'evening' && entry.tag === 'insomnia') {
      tags.add('fatigue');
      continue;
    }
    if (part !== 'evening' && entry.tag === 'frequent-urination') continue;
    tags.add(entry.tag);
  }
  if (focus.kind === 'restore') tags.add('fatigue');
  return [...tags];
}

export function focusMatchTag(context: FeelingContext): string | null {
  switch (context.focus.kind) {
    case 'symptom':
      return context.focus.entry.tag;
    case 'restore':
      return 'fatigue';
    case 'hydration':
      return 'hydration';
    default:
      return null;
  }
}

const SYMPTOM_FOOD_NUDGE: Record<CheckInSymptomTag, string> = {
  nausea: 'Crackers, ginger tea, or cold yogurt may sit easier.',
  fatigue: 'A small iron rich bite like eggs, beans, or greens can help.',
  'back-pain': 'A warm, easy meal and steady sips can ease the load.',
  headache: 'A light snack plus water often helps.',
  swelling: 'Keep sipping. Extra water helps your body let go of fluid.',
  heartburn: 'Smaller bites, and sip between meals, not during.',
  insomnia: 'A light snack is enough. Ease off fluids before bed.',
  cramping: 'Banana, yogurt, or a warm drink can feel supportive.',
  dizziness: 'Sit, then sip slowly with a salty snack nearby.',
  constipation: 'Warm water, prunes, or oatmeal with extra sips can help.',
  'braxton-hicks': 'Start with a glass of water. Dehydration can stir tightenings.',
  breathlessness: 'Smaller meals leave more room to breathe.',
  'mood-swings': 'A protein snack and regular sips can help you feel steadier.',
  'frequent-urination': 'Sip steadily rather than a big glass at once.',
  other: 'Something simple that sounds doable is enough.',
};

const SYMPTOM_HEADLINE: Record<CheckInSymptomTag, { default: string; severe: string }> = {
  nausea: {
    default: 'Nausea makes eating feel like a lot. That is okay.',
    severe: 'Be extra kind to your stomach today.',
  },
  fatigue: {
    default: "It's okay to take this day slowly.",
    severe: 'This tiredness is asking for a softer day.',
  },
  'back-pain': {
    default: 'Your back is carrying a lot right now.',
    severe: 'Let today be as light on your body as you can make it.',
  },
  headache: {
    default: 'This headache does not have to run the whole day.',
    severe: 'Rest and small sips are enough until this eases.',
  },
  swelling: {
    default: 'Swelling is common. Sipping still helps more than cutting back.',
    severe: 'Your body is holding extra fluid. Keep sips gentle and steady.',
  },
  heartburn: {
    default: 'Heartburn is loud, but smaller bites usually help.',
    severe: 'Keep meals small and bland until this eases.',
  },
  insomnia: {
    default: 'A light evening bite is enough.',
    severe: 'Keep tonight simple. A small snack, then rest.',
  },
  cramping: {
    default: 'Cramps are uncomfortable. A little support nearby still helps.',
    severe: 'Slow down and have something gentle nearby.',
  },
  dizziness: {
    default: 'Sit first, then a slow sip and a small snack.',
    severe: 'Sit and stay there until the lightheaded feeling settles.',
  },
  constipation: {
    default: 'Digestion slows in pregnancy. Warm drinks can help.',
    severe: 'Give your gut something warm, easy, and unhurried.',
  },
  'braxton-hicks': {
    default: 'These tightenings often ease with a pause and a sip.',
    severe: 'Sit, sip, and give these tightenings a moment to pass.',
  },
  breathlessness: {
    default: 'Smaller plates leave more room to breathe.',
    severe: 'Keep meals small so eating does not compete with breathing.',
  },
  'mood-swings': {
    default: 'Feelings can swing hard. A steady snack still helps.',
    severe: 'You do not have to fix the feeling. A little food still helps.',
  },
  'frequent-urination': {
    default: 'Steady sips are easier than a big glass.',
    severe: 'Small sips still count. You do not need a full glass at once.',
  },
  other: {
    default: 'Whatever you are feeling, a simple bite is enough.',
    severe: 'Keep the next bite as easy as you can.',
  },
};

function getTodaySymptoms(profile: BioDigitalTwin): CheckInSymptomEntry[] {
  const checkIn = profile.settings.dailyCheckIns?.[getLocalDateKey()] ?? null;
  return normalizeCheckInSymptoms(checkIn?.symptoms).sort((a, b) =>
    (b.loggedAt || '').localeCompare(a.loggedAt || '')
  );
}

function expectedHydrationRatio(part: DayPart): number {
  if (part === 'morning') return 0.28;
  if (part === 'afternoon') return 0.58;
  return 0.82;
}

function resolveHydrationStatus(ratio: number, part: DayPart, ml: number): HydrationStatus {
  if (ml <= 0) return 'none';
  const expected = expectedHydrationRatio(part);
  if (ratio < Math.max(0.12, expected - 0.22)) return 'low';
  if (ratio < expected) return 'behind';
  return 'ok';
}

export function getFeelingContext(profile: BioDigitalTwin, now = new Date()): FeelingContext {
  const symptoms = getTodaySymptoms(profile);
  const nowPart = getTimeOfDayGreeting(now);
  const hydrationMl = getTodayHydrationMl(profile, now);
  const hydrationRatio = Math.min(1, hydrationMl / DAILY_HYDRATION_TARGET_ML);
  const hydrationStatus = resolveHydrationStatus(hydrationRatio, nowPart, hydrationMl);
  const latest = symptoms[0] ?? null;
  const tags = [...new Set(symptoms.map((entry) => entry.tag))];
  const lowIron = detectLowIron(profile.bloodWork);
  const needScores = buildNeedScores({
    symptoms,
    latest,
    nowPart,
    weekOfPregnancy: profile.weekOfPregnancy,
    pregnancyType: profile.settings.pregnancyType,
    lowIron,
    capacityLevel: profile.capacityLevel,
    hydrationStatus,
    tags,
  });
  const focus = resolveDayFocus(symptoms, needScores, nowPart);

  return {
    symptoms,
    latest,
    focus,
    tags,
    actionTags: buildActionTags(symptoms, focus, nowPart),
    hydrationMl,
    hydrationRatio,
    hydrationStatus,
    nowPart,
    weekOfPregnancy: profile.weekOfPregnancy,
    trimester: profile.trimester,
    pregnancyType: profile.settings.pregnancyType,
    lowIron,
    capacityLevel: profile.capacityLevel,
    dietaryRestrictions: profile.dietaryRestrictions,
    needScores,
  };
}

export function describeSymptomWhen(entry: CheckInSymptomEntry): string {
  if (!entry.loggedAt) return 'today';
  const date = new Date(entry.loggedAt);
  if (Number.isNaN(date.getTime())) return 'today';
  return `this ${getTimeOfDayGreeting(date)}`;
}

export function hydrationClause(context: FeelingContext): string {
  const amount = formatHydrationMl(context.hydrationMl);
  switch (context.hydrationStatus) {
    case 'none':
      return 'Nothing logged to drink yet today. A few sips alongside food would help.';
    case 'low':
      return `Fluids are a bit low so far (${amount}). Pair whatever you eat with small sips.`;
    case 'behind':
      return `You're a little behind on fluids (${amount}). Keep a glass nearby.`;
    case 'ok':
      return `Keep sipping steadily. You're at ${amount} so far.`;
  }
}

function bannerHydrationNudge(context: FeelingContext): string {
  const amount = formatHydrationMl(context.hydrationMl);
  switch (context.hydrationStatus) {
    case 'none':
      return 'A few sips of water is a kind place to start.';
    case 'low':
      return `You're at ${amount}. Keep a glass nearby.`;
    case 'behind':
      return `You're at ${amount}. Steady sips from here.`;
    case 'ok':
      return "You're sipping well. Check in whenever something comes up.";
  }
}

export function buildFeelingBanner(profile: BioDigitalTwin): { headline: string; suggestion: string } {
  const context = getFeelingContext(profile);

  if (context.focus.kind === 'hydration') {
    return {
      headline: 'Fluids will help more than a perfect meal today.',
      suggestion: bannerHydrationNudge(context),
    };
  }

  if (context.focus.kind === 'restore') {
    return {
      headline: 'After a short night, a steady day helps most.',
      suggestion: SYMPTOM_FOOD_NUDGE.fatigue,
    };
  }

  if (context.focus.kind === 'check-in') {
    return {
      headline:
        context.nowPart === 'morning'
          ? 'How are you feeling this morning?'
          : `How are you feeling this ${context.nowPart}?`,
      suggestion: bannerHydrationNudge(context),
    };
  }

  const entry = context.focus.entry;
  const copy = SYMPTOM_HEADLINE[entry.tag];

  return {
    headline: entry.severity === 'severe' ? copy.severe : copy.default,
    suggestion: SYMPTOM_FOOD_NUDGE[entry.tag],
  };
}

export function suggestionLabelForContext(context: FeelingContext): string {
  switch (context.focus.kind) {
    case 'restore':
      return 'To help after a short night';
    case 'hydration':
      return 'Because fluids matter today';
    case 'symptom':
      return `For today's ${formatSymptomLabel(context.focus.entry).toLowerCase()}`;
    default:
      return 'Suggested for you today';
  }
}

export function suggestionLabelForNeed(need: NeedKey, context: FeelingContext): string {
  if (need === 'hydration') return 'Because fluids matter today';
  if (
    need === 'fatigue' &&
    (context.focus.kind === 'restore' ||
      (context.tags.includes('insomnia') && context.nowPart !== 'evening'))
  ) {
    return 'To help after a short night';
  }
  return `For today's ${SYMPTOM_LABELS[need].toLowerCase()}`;
}

/** Label for a specific food, based on what that food actually treats today. */
export function suggestionLabelForRecommendation(rec: Recommendation, context: FeelingContext): string {
  if (rec.contextNeed) {
    return suggestionLabelForNeed(rec.contextNeed as NeedKey, context);
  }
  const indication = bestIndicationFor(rec, context);

  if (context.focus.kind === 'restore' && indication === 'fatigue') {
    return 'To help after a short night';
  }
  if (indication === 'hydration') {
    return 'Because fluids matter today';
  }
  if (indication && indication !== 'hydration' && SYMPTOM_LABELS[indication as CheckInSymptomTag]) {
    return `For today's ${SYMPTOM_LABELS[indication as CheckInSymptomTag].toLowerCase()}`;
  }
  return suggestionLabelForContext(context);
}

export function primaryTagsOf(rec: Recommendation): string[] {
  if (rec.primaryTags && rec.primaryTags.length > 0) return rec.primaryTags;
  return rec.symptomTags.slice(0, 1);
}

function needFor(context: FeelingContext, tag: string): number {
  if (tag === 'hydration') return context.needScores.hydration ?? 0;
  return context.needScores[tag as CheckInSymptomTag] ?? 0;
}

/** The symptom this food is first-line for among today's real needs — never a borrowed label. */
export function bestIndicationFor(rec: Recommendation, context: FeelingContext): string | null {
  const primary = primaryTagsOf(rec);
  const secondary = rec.symptomTags.filter((tag) => !primary.includes(tag));
  const ranked = [...primary, ...secondary]
    .map((tag) => {
      const need = needFor(context, tag);
      const weight = primary.includes(tag) ? 1 : 0.22;
      return { tag, score: need * weight };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  return ranked[0]?.tag ?? null;
}

export function buildRecommendationWhy(rec: Recommendation, context: FeelingContext): string {
  const why = resolveWhyHelps(rec, bestIndicationFor(rec, context), context.actionTags);
  if (why) return why.body;
  return rec.plainLanguageWhy;
}

export function scoreRecommendation(rec: Recommendation, context: FeelingContext): number {
  const primary = primaryTagsOf(rec);
  const secondary = rec.symptomTags.filter((tag) => !primary.includes(tag));
  const avoid = rec.avoidTags ?? [];
  const evening = context.nowPart === 'evening';
  const loggedInsomnia = context.tags.includes('insomnia');
  const fatigueNeed = needFor(context, 'fatigue');
  const nauseaNeed = needFor(context, 'nausea');
  const insomniaNeed = needFor(context, 'insomnia');
  let score = 0;

  for (const tag of avoid) {
    if (!evening && (tag === 'insomnia' || tag === 'frequent-urination')) continue;
    const avoidedNeed = needFor(context, tag);
    if (avoidedNeed > 0) score -= Math.round(avoidedNeed * 0.32);
    if (tag === focusMatchTag(context)) score -= 10;
  }

  for (const tag of primary) {
    const need = needFor(context, tag);
    if (need > 0) score += Math.round(need * 0.24) + 14;
  }

  for (const tag of secondary) {
    const need = needFor(context, tag);
    if (need > 0) score += Math.round(need * 0.05) + 2;
  }

  if (fatigueNeed >= 55 && rec.type === 'meal' && primary.includes('fatigue')) score += 10;
  if (fatigueNeed >= 55 && primary.includes('insomnia') && !primary.includes('fatigue')) score -= 18;
  if (evening && insomniaNeed > 0 && rec.type === 'meal') score -= 8;
  if (evening && insomniaNeed > 0 && primary.includes('insomnia') && rec.type === 'snack') score += 8;
  if (context.lowIron && primary.includes('fatigue')) score += 12;
  if (
    (needFor(context, 'fatigue') > 0 || needFor(context, 'dizziness') > 0) &&
    (rec.id === 'rec-2' || rec.id === 'rec-14') &&
    (context.weekOfPregnancy >= 12 || context.lowIron)
  ) {
    score += 9;
  }
  if (context.pregnancyType === 'multiples' && (primary.includes('fatigue') || rec.symptomTags.includes('hydration'))) {
    score += 4;
  }
  if ((context.capacityLevel === 'nausea' || nauseaNeed > 90) && rec.type === 'meal' && !primary.includes('nausea')) {
    score -= 6;
  }
  if (context.capacityLevel === 'nausea' && primary.includes('nausea') && rec.type === 'snack') score += 5;
  if ((context.capacityLevel === 'good-enough' || context.capacityLevel === 'low') && rec.prepTime?.includes('2 min')) {
    score += 3;
  }
  if (rec.type === 'grocery') score -= 5;
  if (evening && loggedInsomnia && rec.symptomTags.includes('hydration') && rec.type !== 'hydration') {
    score -= 6;
  }

  return score;
}

const SKIP_NEEDS = new Set<NeedKey>(['other']);

/** Today's needs in the order they should get a food, strongest first. */
export function rankedNeedKeys(context: FeelingContext): NeedKey[] {
  return (Object.entries(context.needScores) as [NeedKey, number | undefined][])
    .filter(([key, value]) => (value ?? 0) > 0 && !SKIP_NEEDS.has(key))
    .sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))
    .map(([key]) => key);
}

/** How well this food treats one specific need — not the whole day's mix. */
export function scoreRecommendationForNeed(
  rec: Recommendation,
  context: FeelingContext,
  need: NeedKey
): number {
  if (rec.type === 'grocery') return 0;

  const primary = primaryTagsOf(rec);
  const secondary = rec.symptomTags.filter((tag) => !primary.includes(tag));
  const avoid = rec.avoidTags ?? [];
  const evening = context.nowPart === 'evening';

  for (const tag of avoid) {
    if (!evening && (tag === 'insomnia' || tag === 'frequent-urination')) continue;
    if (tag === need) return 0;
  }

  const coversPrimary = primary.includes(need);
  const coversSecondary = secondary.includes(need) || rec.symptomTags.includes(need);
  if (!coversPrimary && !coversSecondary) return 0;

  let score = coversPrimary ? 48 : 10;
  if (coversPrimary && primary.length === 1) score += 8;
  score += Math.round(needFor(context, need) * (coversPrimary ? 0.2 : 0.04));

  for (const tag of avoid) {
    if (!evening && (tag === 'insomnia' || tag === 'frequent-urination')) continue;
    const avoidedNeed = needFor(context, tag);
    if (avoidedNeed > 0) score -= Math.round(avoidedNeed * 0.2);
  }

  if (need === 'fatigue' && rec.type === 'meal') score += 8;
  if (need === 'insomnia' && rec.type === 'snack') score += 10;
  if (need === 'insomnia' && rec.type === 'meal') score -= 10;
  if (need === 'hydration' && rec.type === 'hydration') score += 12;
  if (need === 'nausea' && rec.type === 'snack') score += 6;
  if (need === 'heartburn' && rec.type === 'meal') score += 6;
  if (
    (need === 'fatigue' || need === 'dizziness') &&
    (rec.id === 'rec-2' || rec.id === 'rec-14') &&
    (context.weekOfPregnancy >= 12 || context.lowIron)
  ) {
    score += 8;
  }
  if (context.lowIron && need === 'fatigue' && (rec.id === 'rec-2' || rec.id === 'rec-14')) score += 6;
  if (context.capacityLevel === 'nausea' && rec.type === 'meal' && need !== 'nausea') score -= 4;

  return score;
}
