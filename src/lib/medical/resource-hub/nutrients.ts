import type { NutrientGuidance } from './types';

/** Key nutrient guidance for suggestions, Learn, and chat — cite ACOG/CDC/NHS/PMC only. */
export const NUTRIENT_GUIDANCE: NutrientGuidance[] = [
  {
    id: 'folic_acid',
    label: 'Folic acid / folate',
    dailyAmount: '400 mcg folic acid (preconception/early); ~600 mcg in pregnancy (ACOG)',
    whyItMatters:
      'Helps prevent neural tube defects of the brain and spine. CDC advises 400 mcg daily for anyone who could become pregnant; ACOG notes 600 mcg daily need in pregnancy with prenatal vitamin support.',
    foodSources: [
      'Fortified cereal, enriched bread/pasta',
      'Dark leafy greens',
      'Beans',
      'Orange juice',
      'Peanuts',
    ],
    citationIds: ['folate_cdc', 'folate_cdc_intake', 'folate_nhs', 'nutrition_overview_acog'],
  },
  {
    id: 'iron',
    label: 'Iron',
    dailyAmount: '27 mg/day in pregnancy (ACOG)',
    whyItMatters:
      'Supports the extra blood you and your baby need and helps deliver oxygen. Pair iron-rich foods with vitamin C to improve absorption.',
    foodSources: [
      'Lean red meat, poultry, fish',
      'Beans and lentils',
      'Iron-fortified cereals',
      'Prune juice',
      'Spinach',
    ],
    citationIds: ['iron_acog', 'blood_volume', 'pmc_maternal_nutrients'],
  },
  {
    id: 'calcium',
    label: 'Calcium',
    dailyAmount: '1,000 mg/day (ages 19–50); 1,300 mg (ages 14–18) (ACOG)',
    whyItMatters: 'Builds your baby’s bones and teeth. If intake is low, the body draws from maternal bone stores.',
    foodSources: ['Milk, cheese, yogurt', 'Fortified plant milks', 'Sardines with bones', 'Dark leafy greens'],
    citationIds: ['calcium_acog'],
  },
  {
    id: 'choline',
    label: 'Choline',
    dailyAmount: '450 mg/day (ACOG)',
    whyItMatters:
      'Supports fetal brain and spinal cord development. Many prenatal vitamins contain little or no choline — food sources matter.',
    foodSources: ['Eggs', 'Beef', 'Chicken', 'Milk', 'Soy products', 'Peanuts'],
    citationIds: ['choline_acog'],
  },
  {
    id: 'iodine',
    label: 'Iodine',
    dailyAmount: '220 mcg/day (ACOG)',
    whyItMatters: 'Essential for thyroid hormones and healthy fetal brain development.',
    foodSources: ['Iodized salt', 'Dairy', 'Seafood', 'Eggs'],
    citationIds: ['iodine_acog', 'pmc_maternal_nutrients'],
  },
  {
    id: 'dha',
    label: 'Omega-3 (DHA)',
    dailyAmount: '2–3 servings (8–12 oz) lower-mercury fish/week (ACOG/FDA)',
    whyItMatters:
      'Supports fetal brain and eye development. Prefer lower-mercury fish; avoid high-mercury species and raw seafood.',
    foodSources: ['Salmon', 'Sardines', 'Trout', 'Shrimp', 'Pollock', 'Algae-based DHA if advised'],
    citationIds: ['dha_acog', 'dha_fda', 'pmc_maternal_nutrients'],
  },
  {
    id: 'vitamin_d',
    label: 'Vitamin D',
    dailyAmount: '600 IU (15 mcg)/day (ACOG); NHS also advises daily vitamin D in pregnancy',
    whyItMatters: 'Works with calcium for fetal bone and teeth development; supports healthy skin and eyesight.',
    foodSources: ['Fortified milk', 'Fatty fish (salmon, sardines)', 'Egg yolks', 'Sunlight (with care)'],
    citationIds: ['vitamin_d_acog', 'vitamin_d_nhs'],
  },
  {
    id: 'vitamin_a',
    label: 'Vitamin A (caution)',
    dailyAmount: 'Food sources preferred; avoid excess retinol supplements',
    whyItMatters:
      'Needed for skin, eyesight, and bone growth, but excess preformed vitamin A (retinol) — including liver and cod liver oil — can harm development.',
    foodSources: ['Carrots', 'Sweet potatoes', 'Green leafy vegetables (beta-carotene)'],
    citationIds: ['vitamin_a_nhs', 'nutrition_overview_acog'],
  },
  {
    id: 'protein',
    label: 'Protein',
    whyItMatters:
      'Supports fetal growth and maternal tissues (placenta, uterus). Needs rise especially in later pregnancy; varied lean proteins are ideal.',
    foodSources: ['Eggs', 'Dairy', 'Beans and lentils', 'Fish', 'Poultry', 'Tofu', 'Nuts'],
    citationIds: ['protein_acog', 'pmc_maternal_nutrients', 'nhs_healthy_diet'],
  },
  {
    id: 'fiber',
    label: 'Fiber',
    whyItMatters: 'Helps digestion and can ease constipation, which is common in pregnancy.',
    foodSources: ['Whole grains', 'Fruit and vegetables', 'Beans', 'Oats'],
    citationIds: ['fiber_nhs', 'nhs_healthy_diet'],
  },
];

export function getNutrientGuidance(id: string): NutrientGuidance | undefined {
  return NUTRIENT_GUIDANCE.find((n) => n.id === id);
}
