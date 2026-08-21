import type { ResourceSource } from './types';

/**
 * Master catalog of pregnancy nutrition resources.
 * Citeable authorities only: ACOG, FDA, CDC, NHS, PMC.
 * Lamaze / Hopkins are internal reference only — never cite in UI.
 */
export const RESOURCE_CATALOG: ResourceSource[] = [
  {
    id: 'pmc_hydration_sip',
    title: 'Every sip counts: hydration behaviors in pregnancy',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11075850/',
    role: 'citeable',
    authority: 'PMC',
    topics: ['hydration'],
    notes:
      'Summarizes ACOG 8–12 cups/day beverage guidance and IOM ~2.3 L beverages (~3.0 L total water) in pregnancy.',
  },
  {
    id: 'pmc_maternal_diet_consensus',
    title: 'Maternal diet and nutrient requirements in pregnancy and breastfeeding',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5084016/',
    role: 'citeable',
    authority: 'PMC',
    topics: ['nutrients', 'healthy_diet', 'fish_seafood'],
    notes: 'Consensus review on protein, DHA, iron, iodine, folate, calcium, vitamin D needs.',
  },
  {
    id: 'acog_healthy_eating',
    title: 'Healthy Eating During Pregnancy',
    url: 'https://www.acog.org/womens-health/faqs/healthy-eating-during-pregnancy',
    role: 'citeable',
    authority: 'ACOG',
    topics: ['healthy_diet', 'nutrients', 'hydration', 'fish_seafood', 'folic_acid'],
  },
  {
    id: 'acog_morning_sickness',
    title: 'Morning Sickness: Nausea and Vomiting of Pregnancy',
    url: 'https://www.acog.org/womens-health/faqs/morning-sickness-nausea-and-vomiting-of-pregnancy',
    role: 'citeable',
    authority: 'ACOG',
    topics: ['nausea', 'hydration'],
  },
  {
    id: 'fda_pregnancy_topics',
    title: 'FDA Women’s Health Topics — Pregnancy',
    url: 'https://www.fda.gov/consumers/womens-health-topics/pregnancy',
    role: 'citeable',
    authority: 'FDA',
    topics: ['general_pregnancy', 'food_safety'],
  },
  {
    id: 'fda_advice_fish',
    title: 'Advice About Eating Fish',
    url: 'https://www.fda.gov/food/consumers/advice-about-eating-fish',
    role: 'citeable',
    authority: 'FDA',
    topics: ['fish_seafood', 'food_safety', 'nutrients'],
  },
  {
    id: 'cdc_folic_acid_about',
    title: 'About Folic Acid',
    url: 'https://www.cdc.gov/folic-acid/about/index.html',
    role: 'citeable',
    authority: 'CDC',
    topics: ['folic_acid', 'nutrients'],
  },
  {
    id: 'cdc_folic_acid_intake',
    title: 'Folic Acid: Sources and Recommended Intake',
    url: 'https://www.cdc.gov/folic-acid/about/intake-and-sources.html',
    role: 'citeable',
    authority: 'CDC',
    topics: ['folic_acid', 'nutrients'],
  },
  {
    id: 'cdc_food_safety_pregnant',
    title: 'Safer Food Choices for Pregnant Women',
    url: 'https://www.cdc.gov/food-safety/foods/pregnant-women.html',
    role: 'citeable',
    authority: 'CDC',
    topics: ['food_safety', 'fish_seafood'],
  },
  {
    id: 'nhs_healthy_diet',
    title: 'Have a healthy diet in pregnancy',
    url: 'https://www.nhs.uk/pregnancy/keeping-well/have-a-healthy-diet/',
    role: 'citeable',
    authority: 'NHS',
    topics: ['healthy_diet', 'food_safety', 'nutrients'],
  },
  {
    id: 'nhs_foods_to_avoid',
    title: 'Foods to avoid in pregnancy',
    url: 'https://www.nhs.uk/pregnancy/keeping-well/foods-to-avoid/',
    role: 'citeable',
    authority: 'NHS',
    topics: ['food_safety', 'caffeine', 'fish_seafood'],
  },
  {
    id: 'nhs_vitamins',
    title: 'Pregnancy vitamins and supplements',
    url: 'https://www.nhs.uk/pregnancy/keeping-well/pregnancy-vitamins-and-supplements/',
    role: 'citeable',
    authority: 'NHS',
    topics: ['nutrients', 'folic_acid'],
  },
  {
    id: 'nhs_morning_sickness',
    title: 'Vomiting and morning sickness',
    url: 'https://www.nhs.uk/pregnancy/common-symptoms/vomiting-and-morning-sickness/',
    role: 'citeable',
    authority: 'NHS',
    topics: ['nausea', 'hydration'],
  },
  {
    id: 'usda_fooddata_central',
    title: 'USDA FoodData Central',
    url: 'https://fdc.nal.usda.gov/',
    role: 'citeable',
    authority: 'USDA',
    topics: ['nutrients', 'healthy_diet'],
    notes:
      'Nutrition composition database for meal logging and scan enrichment via https://api.nal.usda.gov/fdc/v1',
  },
  {
    id: 'usda_fdc_api_guide',
    title: 'FoodData Central API Guide',
    url: 'https://fdc.nal.usda.gov/api-guide',
    role: 'citeable',
    authority: 'USDA',
    topics: ['nutrients'],
    notes: 'API access, rate limits, and licensing for FDC developers.',
  },
  // Internal reference only — never cite in UI or chat attributions.
  {
    id: 'lamaze_nutrition',
    title: 'Nutrition During Pregnancy (Lamaze)',
    url: 'https://lamaze.org/Giving-Birth-with-Confidence/GBWC-Post/TitleLink/Nutrition-During-Pregnancy',
    role: 'internal_reference',
    topics: ['healthy_diet', 'nutrients', 'food_safety', 'nausea', 'hydration'],
    notes: 'Structure and plain-language framing only. Do not cite Lamaze to users.',
  },
  {
    id: 'hopkins_nutrition',
    title: 'Nutrition During Pregnancy (Johns Hopkins Medicine)',
    url: 'https://www.hopkinsmedicine.org/health/wellness-and-prevention/nutrition-during-pregnancy',
    role: 'internal_reference',
    topics: ['healthy_diet', 'nutrients'],
    notes: 'Internal cross-check only. Do not cite Johns Hopkins to users.',
  },
];

export function getCiteableSources(): ResourceSource[] {
  return RESOURCE_CATALOG.filter((s) => s.role === 'citeable');
}

export function getSourcesByTopic(topic: ResourceSource['topics'][number]): ResourceSource[] {
  return RESOURCE_CATALOG.filter((s) => s.topics.includes(topic));
}

export function getCiteableSourcesByTopic(topic: ResourceSource['topics'][number]): ResourceSource[] {
  return getSourcesByTopic(topic).filter((s) => s.role === 'citeable');
}
