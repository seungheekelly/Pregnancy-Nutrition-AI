import type { AIService } from '@/src/lib/ai/types';
import { checkRedFlags } from '@/src/features/assistant/red-flag-router';
import { formatSourceLine } from '@/src/lib/medical/citations';
import {
  DIET_GUIDANCE,
  HYDRATION_GUIDANCE,
  NAUSEA_GUIDANCE,
  assessFoodSafety,
  formatFoodSafetyReply,
  getNutrientGuidance,
} from '@/src/lib/medical/resource-hub';

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function withSources(body: string, citationIds: readonly string[]): string {
  const line = formatSourceLine([...citationIds]);
  return line ? `${body}\n\n${line}` : body;
}

export const mockAIProvider: AIService = {
  async chat(messages) {
    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    const content = lastUser?.content ?? '';

    if (checkRedFlags(content)) {
      return {
        id: generateId(),
        role: 'assistant',
        content:
          'What you\'re describing may need immediate medical attention. Please contact your OB/GYN or go to the emergency room now. This is not something to wait on.',
        timestamp: new Date().toISOString(),
        isRedFlag: true,
      };
    }

    const lower = content.toLowerCase();
    let response = withSources(
      `${DIET_GUIDANCE.summary} Small frequent meals and steady hydration often help on tougher days.`,
      DIET_GUIDANCE.citationIds
    );

    const safety = assessFoodSafety(lower);
    const asksSafe =
      /\b(safe|avoid|ok to eat|okay to eat|can i eat|should i eat|is .+ safe)\b/i.test(lower);

    if (safety && (asksSafe || safety.entry.verdict !== 'safer')) {
      const sources = formatSourceLine(safety.entry.citationIds);
      response = `${formatFoodSafetyReply(safety)}${sources ? `\n\n${sources}` : ''}`;
    } else if (lower.includes('nausea') || lower.includes('sick') || lower.includes('vomit')) {
      response = withSources(
        `${NAUSEA_GUIDANCE.summary} ${NAUSEA_GUIDANCE.lifestyleTips.slice(0, 4).join(' ')} ${NAUSEA_GUIDANCE.medicalNote}`,
        NAUSEA_GUIDANCE.citationIds
      );
    } else if (lower.includes('water') || lower.includes('hydrat') || lower.includes('drink')) {
      response = withSources(
        `${HYDRATION_GUIDANCE.summary} ${HYDRATION_GUIDANCE.tips[0]} ${HYDRATION_GUIDANCE.tips[1]}`,
        [...HYDRATION_GUIDANCE.citationIds]
      );
    } else if (lower.includes('iron') || lower.includes('tired') || lower.includes('anemia')) {
      const iron = getNutrientGuidance('iron');
      response = withSources(
        iron
          ? `${iron.whyItMatters} Good sources include ${iron.foodSources.slice(0, 3).join(', ')}. A blood test is the best way to know if you need more support.`
          : 'Iron supports increased blood volume in pregnancy. Ask your provider about labs if fatigue is persistent.',
        iron?.citationIds ?? ['iron_acog']
      );
    } else if (lower.includes('folate') || lower.includes('folic')) {
      const folate = getNutrientGuidance('folic_acid');
      response = withSources(
        folate ? folate.whyItMatters : 'Folic acid helps prevent neural tube defects.',
        folate?.citationIds ?? ['folate_cdc']
      );
    } else if (lower.includes('fish') || lower.includes('dha') || lower.includes('omega') || lower.includes('sushi')) {
      const fishSafety = assessFoodSafety(lower.includes('sushi') ? 'sushi' : 'salmon');
      const dha = getNutrientGuidance('dha');
      const parts = [
        dha?.whyItMatters,
        fishSafety ? formatFoodSafetyReply(fishSafety) : null,
      ].filter(Boolean);
      response = withSources(
        parts.join(' '),
        [...(dha?.citationIds ?? []), ...(fishSafety?.entry.citationIds ?? [])]
      );
    } else if (lower.includes('calcium') || lower.includes('choline') || lower.includes('iodine')) {
      const id = lower.includes('calcium')
        ? 'calcium'
        : lower.includes('choline')
          ? 'choline'
          : 'iodine';
      const nutrient = getNutrientGuidance(id);
      response = withSources(
        nutrient
          ? `${nutrient.whyItMatters}${nutrient.dailyAmount ? ` Target: ${nutrient.dailyAmount}.` : ''} Sources: ${nutrient.foodSources.join(', ')}.`
          : 'Ask your provider about nutrient needs for your stage of pregnancy.',
        nutrient?.citationIds ?? ['nutrition_overview_acog']
      );
    } else if (lower.includes('crav')) {
      response =
        'Cravings are normal. They sometimes point to a nutrient need, but often they\'re just your body\'s way of asking for comfort. We can find a satisfying option that still nourishes you.';
    }

    return {
      id: generateId(),
      role: 'assistant',
      content: response,
      timestamp: new Date().toISOString(),
    };
  },

  async analyzePhoto() {
    return {
      items: ['Omelette', 'Cottage cheese', 'Onions', 'Pea shoots'],
      confidence: 0.88,
    };
  },

  async transcribeVoice(text) {
    const lower = text.toLowerCase();
    const items: string[] = [];
    if (lower.includes('cracker')) items.push('Crackers');
    if (lower.includes('ginger') || lower.includes('tea')) items.push('Ginger tea');
    if (items.length === 0) items.push('Light snack');
    return {
      items,
      symptom: lower.includes('nause') || lower.includes('couldn') ? 'nausea' : undefined,
      tone: lower.includes('only managed') || lower.includes('couldn\'t') ? 'low-capacity' : 'neutral',
    };
  },

  async translateLabImage() {
    return {
      results: [
        {
          name: 'Hemoglobin',
          value: '11.2 g/dL',
          explanation:
            'Hemoglobin carries oxygen in your blood. During pregnancy, levels often run a bit lower. 11.2 is slightly below typical pregnancy ranges — your provider may suggest iron-rich foods or a supplement.',
        },
        {
          name: 'Ferritin',
          value: '18 ng/mL',
          explanation:
            'Ferritin reflects iron stored in your body. Lower levels can contribute to fatigue. Your provider can interpret this in context of your full panel.',
        },
      ],
    };
  },

  async parseMedicalDocuments(_base64Images: string[], _signal?: AbortSignal) {
    return {
      prescriptions: [],
      medicalConditions: [],
      allergies: [],
      labValues: [],
      bloodWork: [],
      dietaryRestrictions: [],
    };
  },
};
