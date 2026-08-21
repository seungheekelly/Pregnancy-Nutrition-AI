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
      'During pregnancy, your body needs more fluid to make extra blood, amniotic fluid, and to carry nutrients to your baby. ACOG guidance on healthy eating includes getting enough water daily, and you may need more with activity or heat. Small, steady sips throughout the day often feel easier than large amounts at once.',
    citationIds: ['hydration_acog', 'hydration_pmc', 'blood_volume', 'amniotic_fluid'],
    trimesterNotes: 'Needs often increase as pregnancy progresses into the second and third trimesters.',
  },
  {
    id: 'nausea',
    title: 'Managing nausea gently',
    summary: 'Small, bland foods and ginger can help. You\'re not failing if appetite is low.',
    plainLanguage:
      'Morning sickness varies widely. NHS guidance supports small, frequent plain meals, cold foods if smells are triggering, sipping fluids little and often, and ginger as a reasonable first step. ACOG notes vitamin B6 with doxylamine as a common first-line medication when nausea is persistent — only under your provider’s advice. Some people try acupressure wristbands; they are low-risk if they feel helpful. Eat what you can; crackers, toast, and cold foods often sit better than heavy meals.',
    citationIds: ['nausea_nhs', 'ginger_nausea', 'b6_doxylamine', 'acog_nausea_detail', 'acupressure_nhs'],
  },
  {
    id: 'iron',
    title: 'Iron and energy',
    summary: 'Iron supports blood supply for you and your baby.',
    plainLanguage:
      'Your iron needs rise during pregnancy to support expanded blood volume. ACOG highlights iron for making extra blood and carrying oxygen. If blood work shows low iron, your provider may suggest food sources (lean meats, beans, leafy greens with vitamin C) or a supplement. Pairing iron-rich foods with vitamin C can help absorption, for example a simple orange with beans.',
    citationIds: ['iron_acog', 'blood_volume'],
  },
  {
    id: 'calcium',
    title: 'Calcium for bone development',
    summary: 'Calcium helps build your baby\'s bones and protects yours.',
    plainLanguage:
      'ACOG notes that calcium helps build your baby’s bones and teeth. If you don’t get enough from food, your body draws from your bones to supply your baby. Yogurt, cheese, fortified plant milks, and leafy greens are gentle options. Spread intake across the day rather than one large dose.',
    citationIds: ['calcium_acog'],
  },
  {
    id: 'protein',
    title: 'Protein in each trimester',
    summary: 'Protein supports growth, but portions can stay modest on hard days.',
    plainLanguage:
      'ACOG includes protein foods as part of healthy eating to support growth. Needs often feel more important in the second and third trimesters. On low-appetite days, eggs, Greek yogurt, nut butter on toast, or a simple smoothie can add protein without a heavy meal. It’s okay if some days are lighter.',
    citationIds: ['protein_acog', 'nutrition_overview_acog'],
  },
];

export function getTopic(id: string): ExplanationTopic | undefined {
  return explanationTopics.find((t) => t.id === id);
}

export function getTopicCitations(topic: ExplanationTopic): Citation[] {
  return getCitations(topic.citationIds);
}

export const globalDisclaimer =
  'Educational guidance only, grounded in NHS, ACOG, FDA, CDC, and PMC sources — not a medical diagnosis. Always follow your OB/GYN or midwife for personal medical advice.';

export { citations };
