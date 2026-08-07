import type { AIService, ChatMessage } from '@/src/lib/ai/types';
import { checkRedFlags } from '@/src/features/assistant/red-flag-router';
import { globalDisclaimer } from '@/src/lib/medical/content';

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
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
    let response =
      'That\'s a common question during pregnancy. Based on general guidance, small frequent meals and staying hydrated often help. ';

    if (lower.includes('nausea') || lower.includes('sick')) {
      response =
        'Nausea is very common, especially in the first trimester. Ginger, bland crackers, and vitamin B6 (if your provider approves) are often first steps. It\'s okay if some days you can only manage small amounts.';
    } else if (lower.includes('iron') || lower.includes('tired')) {
      response =
        'Fatigue can relate to iron levels, sleep, or just pregnancy itself. Iron-rich foods like beans, lean meat, or spinach paired with vitamin C may help — but a blood test is the best way to know if you need more support.';
    } else if (lower.includes('crav')) {
      response =
        'Cravings are normal. They sometimes point to a nutrient need, but often they\'re just your body\'s way of asking for comfort. We can find a satisfying option that still nourishes you.';
    }

    return {
      id: generateId(),
      role: 'assistant',
      content: `${response}\n\n${globalDisclaimer}`,
      timestamp: new Date().toISOString(),
    };
  },

  async analyzePhoto() {
    return {
      items: ['Whole grain toast', 'Scrambled eggs', 'Orange slices'],
      confidence: 0.82,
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
      symptom: lower.includes('couldn') || lower.includes('nausea') ? 'nausea' : undefined,
      tone: lower.includes('only managed') ? 'low-capacity' : 'neutral',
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
