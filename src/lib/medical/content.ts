import type { Citation } from '@/src/types';
import { citations, getCitations } from './citations';

export interface ExplanationTopic {
  id: string;
  title: string;
  summary: string;
  plainLanguage: string;
  citationIds: string[];
  trimesterNotes?: string;
}

export const explanationTopics: ExplanationTopic[] = [
  {
    id: 'hydration',
    title: 'Why hydration matters',
    summary: 'Water supports your changing body and your baby\'s growth.',
    plainLanguage:
      'During pregnancy, your body needs more fluid to make extra blood, amniotic fluid, and to carry nutrients to your baby. ACOG suggests about 2.3 to 3 liters of total fluid daily — roughly 8 to 12 cups — and you may need more with activity or heat. Small, steady sips throughout the day often feel easier than large amounts at once.',
    citationIds: ['hydration_acog', 'blood_volume', 'amniotic_fluid'],
    trimesterNotes: 'Needs often increase as pregnancy progresses into the second and third trimesters.',
  },
  {
    id: 'nausea',
    title: 'Managing nausea gently',
    summary: 'Small, bland foods and ginger can help — you\'re not failing if appetite is low.',
    plainLanguage:
      'Morning sickness varies widely. Ginger is a reasonable first step many providers support. Vitamin B6 with doxylamine is a common first-line medication when nausea is persistent. Some women try wrist acupressure — evidence is mixed, but it\'s low-risk if it feels helpful. Eat what you can; crackers, toast, and cold foods often sit better than heavy meals.',
    citationIds: ['ginger_nausea', 'b6_doxylamine', 'acupressure_mixed'],
  },
  {
    id: 'iron',
    title: 'Iron and energy',
    summary: 'Iron supports blood supply for you and your baby.',
    plainLanguage:
      'Your iron needs rise during pregnancy to support expanded blood volume. If blood work shows low iron, your provider may suggest food sources (lean meats, beans, leafy greens with vitamin C) or a supplement. Pairing iron-rich foods with vitamin C can help absorption — a simple orange with beans, for example.',
    citationIds: ['blood_volume'],
  },
  {
    id: 'calcium',
    title: 'Calcium for bone development',
    summary: 'Calcium helps build your baby\'s bones and protects yours.',
    plainLanguage:
      'If you don\'t get enough calcium from food, your body draws from your bones to supply your baby. Yogurt, cheese, fortified plant milks, and leafy greens are gentle options. Spread intake across the day rather than one large dose.',
    citationIds: [],
  },
  {
    id: 'protein',
    title: 'Protein in each trimester',
    summary: 'Protein supports growth — but portions can stay modest on hard days.',
    plainLanguage:
      'Protein needs increase in the second and third trimesters. On low-appetite days, eggs, Greek yogurt, nut butter on toast, or a simple smoothie can add protein without a heavy meal. It\'s okay if some days are lighter.',
    citationIds: [],
  },
];

export function getTopic(id: string): ExplanationTopic | undefined {
  return explanationTopics.find((t) => t.id === id);
}

export function getTopicCitations(topic: ExplanationTopic): Citation[] {
  return getCitations(topic.citationIds);
}

export const globalDisclaimer =
  'This information is educational and not a medical diagnosis. Always follow your OB/GYN or midwife for personal medical advice.';

export { citations };
