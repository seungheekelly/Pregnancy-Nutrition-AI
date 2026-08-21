import type { Citation, CredibleSource } from '@/src/types';

/** Citeable authorities for user-facing attributions: NHS, ACOG, FDA, CDC, PMC, USDA. */
export const CREDIBLE_SOURCES: readonly CredibleSource[] = [
  'NHS',
  'ACOG',
  'FDA',
  'CDC',
  'PMC',
  'USDA',
];

export const citations: Record<string, Citation> = {
  hydration_acog: {
    id: 'hydration_acog',
    source: 'ACOG',
    title: 'Healthy Eating During Pregnancy — fluids',
    url: 'https://www.acog.org/womens-health/faqs/healthy-eating-during-pregnancy',
    quote:
      'Drink throughout the day, not just when thirsty. Aim for 8 to 12 cups of water a day during pregnancy.',
  },
  hydration_pmc: {
    id: 'hydration_pmc',
    source: 'PMC',
    title: 'Every sip counts — hydration in pregnancy',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11075850/',
    quote:
      'Summarizes pregnancy hydration needs of about 3.0 L total water/day (~2.3 L from beverages) and notes ACOG’s 8–12 cups/day range.',
  },
  blood_volume: {
    id: 'blood_volume',
    source: 'ACOG',
    title: 'Iron needs and increased blood volume',
    url: 'https://www.acog.org/womens-health/faqs/healthy-eating-during-pregnancy',
    quote:
      'Iron is used to make the extra blood that you and your fetus need during pregnancy (27 mg/day when pregnant).',
  },
  amniotic_fluid: {
    id: 'amniotic_fluid',
    source: 'PMC',
    title: 'Hydration and amniotic fluid',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11075850/',
    quote:
      'Adequate hydration supports maternal–fetal health, including amniotic fluid volume and plasma volume balance.',
  },
  nausea_nhs: {
    id: 'nausea_nhs',
    source: 'NHS',
    title: 'Vomiting and morning sickness',
    url: 'https://www.nhs.uk/pregnancy/common-symptoms/vomiting-and-morning-sickness/',
    quote:
      'Small, frequent plain meals, cold foods if smells trigger nausea, sipping fluids little and often, and ginger may help reduce nausea and vomiting.',
  },
  ginger_nausea: {
    id: 'ginger_nausea',
    source: 'ACOG',
    title: 'Ginger for nausea and vomiting of pregnancy',
    url: 'https://www.acog.org/womens-health/faqs/morning-sickness-nausea-and-vomiting-of-pregnancy',
    quote:
      'Ginger can help settle your stomach — try ginger tea, candies, capsules, or ginger ale made with real ginger.',
  },
  b6_doxylamine: {
    id: 'b6_doxylamine',
    source: 'ACOG',
    title: 'Morning sickness — vitamin B6 and doxylamine',
    url: 'https://www.acog.org/womens-health/faqs/morning-sickness-nausea-and-vomiting-of-pregnancy',
    quote:
      'Vitamin B6 is a safe over-the-counter option that may be tried first; doxylamine can be added if needed — both are considered safe in pregnancy when used as directed by your provider.',
  },
  acog_nausea_detail: {
    id: 'acog_nausea_detail',
    source: 'ACOG',
    title: 'Morning sickness lifestyle and treatment',
    url: 'https://www.acog.org/womens-health/faqs/morning-sickness-nausea-and-vomiting-of-pregnancy',
    quote:
      'Mini meals, bland foods, protein snacks, fluids throughout the day, and prenatal vitamins can help; seek care for dehydration or severe symptoms.',
  },
  acupressure_nhs: {
    id: 'acupressure_nhs',
    source: 'NHS',
    title: 'Acupressure wristbands for nausea',
    url: 'https://www.nhs.uk/best-start-in-life/pregnancy/morning-sickness/',
    quote:
      'Some people find travel acupressure wristbands helpful for morning sickness; evidence varies, and they are generally low-risk.',
  },
  iron_acog: {
    id: 'iron_acog',
    source: 'ACOG',
    title: 'Iron during pregnancy',
    url: 'https://www.acog.org/womens-health/faqs/healthy-eating-during-pregnancy',
    quote:
      'Iron supports increased blood volume; pairing iron-rich foods with vitamin C can help absorption. Typical target is about 27 mg/day.',
  },
  calcium_acog: {
    id: 'calcium_acog',
    source: 'ACOG',
    title: 'Calcium during pregnancy',
    url: 'https://www.acog.org/womens-health/faqs/healthy-eating-during-pregnancy',
    quote:
      'Calcium builds strong bones and teeth — 1,000 mg/day for ages 19–50; 1,300 mg for ages 14–18.',
  },
  protein_acog: {
    id: 'protein_acog',
    source: 'ACOG',
    title: 'Protein foods in pregnancy',
    url: 'https://www.acog.org/womens-health/faqs/healthy-eating-during-pregnancy',
    quote:
      'Protein foods support growth of maternal tissues and the baby; include varied lean proteins as appetite allows.',
  },
  folate_cdc: {
    id: 'folate_cdc',
    source: 'CDC',
    title: 'About folic acid',
    url: 'https://www.cdc.gov/folic-acid/about/index.html',
    quote:
      'All women capable of becoming pregnant should get 400 mcg of folic acid daily to help prevent neural tube defects.',
  },
  folate_cdc_intake: {
    id: 'folate_cdc_intake',
    source: 'CDC',
    title: 'Folic acid sources and recommended intake',
    url: 'https://www.cdc.gov/folic-acid/about/intake-and-sources.html',
    quote:
      'Get folic acid from fortified foods and vitamins, and eat folate-rich foods such as leafy greens, beans, or oranges. Folic acid is the only folate form proven to prevent NTDs.',
  },
  folate_nhs: {
    id: 'folate_nhs',
    source: 'NHS',
    title: 'Folic acid in pregnancy',
    url: 'https://www.nhs.uk/pregnancy/keeping-well/pregnancy-vitamins-and-supplements/',
    quote:
      'Take 400 micrograms of folic acid daily when trying to conceive and for the first 12 weeks of pregnancy.',
  },
  choline_acog: {
    id: 'choline_acog',
    source: 'ACOG',
    title: 'Choline during pregnancy',
    url: 'https://www.acog.org/womens-health/faqs/healthy-eating-during-pregnancy',
    quote:
      'Experts recommend 450 mg of choline daily; it is important for fetal brain development and is not in most prenatal vitamins.',
  },
  iodine_acog: {
    id: 'iodine_acog',
    source: 'ACOG',
    title: 'Iodine and thyroid support',
    url: 'https://www.acog.org/womens-health/faqs/healthy-eating-during-pregnancy',
    quote:
      'Iodine (220 mcg/day) is essential for healthy brain development; iodized salt, dairy, and seafood are common sources.',
  },
  dha_acog: {
    id: 'dha_acog',
    source: 'ACOG',
    title: 'Omega-3 fatty acids and seafood',
    url: 'https://www.acog.org/womens-health/faqs/healthy-eating-during-pregnancy',
    quote:
      'Eat two or three servings of fish or shellfish per week; avoid high-mercury fish and raw seafood.',
  },
  dha_fda: {
    id: 'dha_fda',
    source: 'FDA',
    title: 'Advice about eating fish',
    url: 'https://www.fda.gov/food/consumers/advice-about-eating-fish',
    quote:
      'FDA and EPA advise most pregnant people to eat 8–12 ounces of a variety of lower-mercury fish per week.',
  },
  vitamin_d_nhs: {
    id: 'vitamin_d_nhs',
    source: 'NHS',
    title: 'Vitamin D in pregnancy',
    url: 'https://www.nhs.uk/pregnancy/keeping-well/pregnancy-vitamins-and-supplements/',
    quote:
      'Vitamin D helps your baby’s bones and teeth develop; NHS recommends a daily vitamin D supplement in pregnancy as advised.',
  },
  vitamin_d_acog: {
    id: 'vitamin_d_acog',
    source: 'ACOG',
    title: 'Vitamin D during pregnancy',
    url: 'https://www.acog.org/womens-health/faqs/healthy-eating-during-pregnancy',
    quote:
      'Vitamin D (600 IU/day) works with calcium for bone health; food sources and prenatal vitamins help meet needs.',
  },
  vitamin_a_nhs: {
    id: 'vitamin_a_nhs',
    source: 'NHS',
    title: 'Avoid excess vitamin A (retinol)',
    url: 'https://www.nhs.uk/pregnancy/keeping-well/pregnancy-vitamins-and-supplements/',
    quote:
      'Do not take supplements containing vitamin A (retinol), including cod liver oil — too much can harm your baby’s development.',
  },
  vitamin_a_fda: {
    id: 'vitamin_a_fda',
    source: 'FDA',
    title: 'Food safety and dietary advice in pregnancy',
    url: 'https://www.fda.gov/food/people-risk-foodborne-illness/food-safety-moms-be',
    quote:
      'FDA pregnancy food-safety guidance supports careful food and supplement choices for moms-to-be.',
  },
  food_safety_fda: {
    id: 'food_safety_fda',
    source: 'FDA',
    title: 'Food Safety for Moms-to-Be',
    url: 'https://www.fda.gov/food/people-risk-foodborne-illness/food-safety-moms-be',
    quote:
      'Pregnant people are at higher risk from foodborne illness; avoid unpasteurized juices and follow safe food handling.',
  },
  food_safety_cdc: {
    id: 'food_safety_cdc',
    source: 'CDC',
    title: 'Safer Food Choices for Pregnant Women',
    url: 'https://www.cdc.gov/food-safety/foods/pregnant-women.html',
    quote:
      'Pregnant people are about 10 times more likely to get a Listeria infection — choose safer food options and follow clean, separate, cook, chill.',
  },
  foods_to_avoid_nhs: {
    id: 'foods_to_avoid_nhs',
    source: 'NHS',
    title: 'Foods to avoid in pregnancy',
    url: 'https://www.nhs.uk/pregnancy/keeping-well/foods-to-avoid/',
    quote:
      'NHS lists foods and drinks to limit or avoid in pregnancy, including certain cheeses, undercooked meats, and high-mercury fish.',
  },
  nhs_healthy_diet: {
    id: 'nhs_healthy_diet',
    source: 'NHS',
    title: 'Have a healthy diet in pregnancy',
    url: 'https://www.nhs.uk/pregnancy/keeping-well/have-a-healthy-diet/',
    quote:
      'You do not need to eat for two. Eat a variety of foods daily, including fruit, vegetables, starchy foods, protein, and dairy — and take folic acid as advised.',
  },
  fda_pregnancy: {
    id: 'fda_pregnancy',
    source: 'FDA',
    title: 'FDA Women’s Health Topics — Pregnancy',
    url: 'https://www.fda.gov/consumers/womens-health-topics/pregnancy',
    quote:
      'FDA pregnancy resources cover medicines, food safety, and consumer health topics relevant to pregnancy.',
  },
  pmc_maternal_nutrients: {
    id: 'pmc_maternal_nutrients',
    source: 'PMC',
    title: 'Maternal diet and nutrient requirements in pregnancy',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5084016/',
    quote:
      'Highlights elevated needs for DHA, iron, iodine, calcium, folic acid, and vitamin D in pregnancy and lactation.',
  },
  caffeine_acog: {
    id: 'caffeine_acog',
    source: 'ACOG',
    title: 'Moderate caffeine in pregnancy',
    url: 'https://www.acog.org/clinical/clinical-guidance/committee-opinion/articles/2010/08/moderate-caffeine-consumption-during-pregnancy',
    quote:
      'ACOG advises that moderate caffeine intake (less than 200 mg per day) does not appear to be a major contributor to miscarriage or preterm birth.',
  },
  caffeine_fda: {
    id: 'caffeine_fda',
    source: 'FDA',
    title: 'How much caffeine is too much?',
    url: 'https://www.fda.gov/consumers/consumer-updates/spilling-beans-how-much-caffeine-too-much',
    quote:
      'FDA notes experts generally recommend pregnant people limit caffeine and discuss intake with their healthcare provider.',
  },
  fiber_nhs: {
    id: 'fiber_nhs',
    source: 'NHS',
    title: 'Constipation in pregnancy',
    url: 'https://www.nhs.uk/pregnancy/related-conditions/common-symptoms/constipation/',
    quote:
      'Eating more fiber and drinking plenty of fluids can help ease constipation, which is common in pregnancy.',
  },
  heartburn_nhs: {
    id: 'heartburn_nhs',
    source: 'NHS',
    title: 'Indigestion and heartburn in pregnancy',
    url: 'https://www.nhs.uk/pregnancy/related-conditions/common-symptoms/indigestion-and-heartburn/',
    quote:
      'Eat smaller meals, sit up straight when you eat, and do not eat or drink within 3 hours of going to bed. Fatty, spicy, or acidic foods and drinks can make heartburn worse.',
  },
  sleep_nhs: {
    id: 'sleep_nhs',
    source: 'NHS',
    title: 'Tiredness and sleep in pregnancy',
    url: 'https://www.nhs.uk/pregnancy/related-conditions/common-symptoms/tiredness/',
    quote:
      'Rest when you can. Cutting down on caffeine, especially later in the day, can help you sleep. A light snack may be enough — avoid a large meal close to bedtime.',
  },
  carbs_acog: {
    id: 'carbs_acog',
    source: 'ACOG',
    title: 'Grains and energy in pregnancy',
    url: 'https://www.acog.org/womens-health/faqs/healthy-eating-during-pregnancy',
    quote:
      'Whole grains and balanced carbohydrate foods help meet energy needs as part of healthy eating in pregnancy.',
  },
  fat_acog: {
    id: 'fat_acog',
    source: 'ACOG',
    title: 'Oils and fats in pregnancy',
    url: 'https://www.acog.org/womens-health/faqs/healthy-eating-during-pregnancy',
    quote:
      'Healthy oils and fats help absorb fat-soluble vitamins and support hormone production when chosen wisely.',
  },
  nutrition_overview_acog: {
    id: 'nutrition_overview_acog',
    source: 'ACOG',
    title: 'Healthy Eating During Pregnancy',
    url: 'https://www.acog.org/womens-health/faqs/healthy-eating-during-pregnancy',
    quote:
      'A balanced diet plus a prenatal vitamin helps most people meet vitamin and mineral needs during pregnancy. Aim for 8–12 cups of water daily.',
  },
  nutrition_overview_nhs: {
    id: 'nutrition_overview_nhs',
    source: 'NHS',
    title: 'Pregnancy vitamins and supplements',
    url: 'https://www.nhs.uk/pregnancy/keeping-well/pregnancy-vitamins-and-supplements/',
    quote:
      'A healthy, varied diet plus folic acid and vitamin D supplements (as advised) supports pregnancy nutrition.',
  },
  listeria_cdc: {
    id: 'listeria_cdc',
    source: 'CDC',
    title: 'Listeria and pregnancy',
    url: 'https://www.cdc.gov/listeria/risk-factors/index.html',
    quote:
      'Pregnant people are at higher risk of Listeria infection, which can harm the pregnancy — follow food-safety guidance.',
  },
  usda_fdc: {
    id: 'usda_fdc',
    source: 'USDA',
    title: 'USDA FoodData Central',
    url: 'https://fdc.nal.usda.gov/',
    quote:
      'Nutrient composition values used for meal logging and food lookups come from USDA FoodData Central (public domain).',
  },
};

export function getCitation(id: string): Citation | undefined {
  return citations[id];
}

export function getCitations(ids: string[]): Citation[] {
  return ids.map((id) => citations[id]).filter(Boolean) as Citation[];
}

/** Unique org labels for a compact “Source: ACOG · CDC” line. */
export function formatSourceLine(ids: string[]): string | null {
  const sources = [
    ...new Set(getCitations(ids).map((c) => c.source)),
  ] as CredibleSource[];
  if (sources.length === 0) return null;
  return `Source: ${sources.join(' · ')}`;
}
