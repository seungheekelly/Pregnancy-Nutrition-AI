import type { BioDigitalTwin } from '@/src/features/bio-twin/types';
import type { Recommendation } from '@/src/types';

export const mockRecommendations: Recommendation[] = [
  {
    id: 'rec-1',
    type: 'snack',
    title: 'Greek yogurt with berries',
    description: 'Creamy, cold, and easy on the stomach.',
    plainLanguageWhy: 'Provides protein and calcium without a heavy meal — helpful on low-appetite days.',
    citationIds: ['blood_volume'],
    symptomTags: ['low-appetite', 'nausea'],
    trimesterRange: [1, 40],
    prepTime: '2 min',
  },
  {
    id: 'rec-2',
    type: 'meal',
    title: 'Simple iron-rich bowl',
    description: 'Brown rice, black beans, spinach, and a squeeze of lemon.',
    plainLanguageWhy: 'Since lunch was light, this adds iron and protein for this evening.',
    citationIds: ['blood_volume'],
    symptomTags: ['low-appetite', 'iron-low'],
    trimesterRange: [12, 40],
    ingredients: ['Brown rice', 'Black beans', 'Spinach', 'Lemon'],
    prepTime: '15 min',
  },
  {
    id: 'rec-3',
    type: 'snack',
    title: 'Crackers with ginger tea',
    description: 'Bland, comforting, and nausea-friendly.',
    plainLanguageWhy: 'Ginger may ease nausea — a reasonable first step many providers support.',
    citationIds: ['ginger_nausea'],
    symptomTags: ['nausea'],
    trimesterRange: [1, 16],
    prepTime: '3 min',
  },
  {
    id: 'rec-4',
    type: 'hydration',
    title: 'Small sips throughout the day',
    description: 'Keep water nearby — aim for steady sips, not big gulps.',
    plainLanguageWhy: 'Extra fluid supports your increased blood volume and amniotic fluid.',
    citationIds: ['hydration_acog', 'blood_volume'],
    symptomTags: ['hydration'],
    trimesterRange: [1, 40],
  },
  {
    id: 'rec-5',
    type: 'grocery',
    title: 'Nausea prep kit',
    description: 'Crackers, ginger tea, cold fruit, plain toast.',
    plainLanguageWhy: 'Having gentle options ready reduces decision fatigue on hard days.',
    citationIds: ['ginger_nausea'],
    symptomTags: ['nausea'],
    trimesterRange: [1, 16],
    ingredients: ['Crackers', 'Ginger tea', 'Bananas', 'Whole grain bread'],
  },
  {
    id: 'rec-6',
    type: 'meal',
    title: 'Salmon with roasted vegetables',
    description: 'Omega-3s and gentle roasted veggies.',
    plainLanguageWhy: 'Supports brain development and gives steady energy on normal-capacity days.',
    citationIds: [],
    symptomTags: ['normal'],
    trimesterRange: [14, 40],
    ingredients: ['Salmon fillet', 'Sweet potato', 'Broccoli', 'Olive oil'],
    prepTime: '25 min',
  },
];

export function getRecommendationsForProfile(profile: BioDigitalTwin): Recommendation[] {
  const week = profile.weekOfPregnancy;
  const capacity = profile.settings.goodEnoughModeEnabled ? 'good-enough' : profile.capacityLevel;

  if (capacity === 'good-enough') return [];

  const symptomTags =
    capacity === 'nausea'
      ? ['nausea']
      : capacity === 'low'
        ? ['low-appetite', 'iron-low']
        : ['normal'];

  return mockRecommendations.filter(
    (rec) =>
      week >= rec.trimesterRange[0] &&
      week <= rec.trimesterRange[1] &&
      rec.symptomTags.some((tag) => symptomTags.includes(tag) || tag === 'hydration')
  );
}

export function getGroceryList(profile: BioDigitalTwin): string[] {
  const recs = getRecommendationsForProfile(profile);
  const items = new Set<string>();
  recs.forEach((rec) => rec.ingredients?.forEach((i) => items.add(i)));
  if (items.size === 0) {
    return ['Crackers', 'Ginger tea', 'Greek yogurt', 'Bananas', 'Spinach', 'Eggs', 'Water'];
  }
  return Array.from(items);
}

export function getRecommendationById(id: string): Recommendation | undefined {
  return mockRecommendations.find((r) => r.id === id);
}
