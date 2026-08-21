import { getCiteableSources } from './catalog';
import { DIET_GUIDANCE, HYDRATION_GUIDANCE, NAUSEA_GUIDANCE } from './guidance';
import { FOOD_SAFETY_ENTRIES } from './food-safety';
import { NUTRIENT_GUIDANCE } from './nutrients';

/**
 * Compact knowledge block for AI chat system prompts.
 * Only citeable authorities are named (ACOG, FDA, CDC, NHS, PMC).
 */
export function buildChatResourceContext(): string {
  const sources = getCiteableSources()
    .map((s) => `- ${s.authority}: ${s.title} (${s.url})`)
    .join('\n');

  const nutrients = NUTRIENT_GUIDANCE.map(
    (n) =>
      `- ${n.label}${n.dailyAmount ? ` — ${n.dailyAmount}` : ''}: ${n.whyItMatters}`
  ).join('\n');

  const avoidExamples = FOOD_SAFETY_ENTRIES.filter((e) => e.verdict === 'avoid' || e.verdict === 'cook_first')
    .slice(0, 12)
    .map((e) => `- ${e.label} [${e.verdict}]: ${e.plainLanguage}`)
    .join('\n');

  return [
    'You are a pregnancy nutrition assistant. Educational only — not a diagnosis.',
    'Cite only ACOG, FDA, CDC, NHS, or PMC when attributing medical guidance. Never cite Lamaze or Johns Hopkins.',
    'For nutrient amounts from food lookups, cite USDA FoodData Central.',
    '',
    'Approved source library:',
    sources,
    '',
    'Diet framing:',
    DIET_GUIDANCE.summary,
    DIET_GUIDANCE.prenatalVitaminNote,
    '',
    'Hydration:',
    HYDRATION_GUIDANCE.summary,
    `ACOG target: ${HYDRATION_GUIDANCE.acogCups}. Research summary (PMC): ${HYDRATION_GUIDANCE.iomBeveragesLiters}.`,
    '',
    'Nausea:',
    NAUSEA_GUIDANCE.summary,
    NAUSEA_GUIDANCE.lifestyleTips.map((t) => `- ${t}`).join('\n'),
    NAUSEA_GUIDANCE.medicalNote,
    '',
    'Key nutrients:',
    nutrients,
    '',
    'Food safety highlights (CDC/FDA/NHS/ACOG):',
    avoidExamples,
    '',
    'When asked if a food is safe, give a clear safer / limit / avoid / cook-first answer, suggest a safer alternative when relevant, and name the authority.',
    'Always end health advice with a brief reminder to follow their OB/GYN or midwife.',
  ].join('\n');
}
