import type { FoodSafetyEntry, FoodSafetyVerdict } from './types';

/**
 * Food-safety knowledge for chat + future “is this safe to eat?” scan.
 * Primary authorities: CDC, FDA, NHS, ACOG (seafood/mercury).
 */
export const FOOD_SAFETY_ENTRIES: FoodSafetyEntry[] = [
  {
    id: 'raw_undercooked_meat',
    keywords: ['raw meat', 'undercooked meat', 'rare steak', 'tartare', 'carpaccio'],
    label: 'Raw or undercooked meat / poultry',
    verdict: 'avoid',
    plainLanguage:
      'Raw or undercooked meat and poultry can carry harmful germs. Cook poultry to 165°F and other meats to safe temperatures.',
    saferAlternative: 'Fully cooked poultry, beef, pork, or lamb; heat deli meats until steaming hot.',
    citationIds: ['food_safety_cdc', 'foods_to_avoid_nhs'],
  },
  {
    id: 'deli_meat',
    keywords: ['deli meat', 'cold cuts', 'hot dog', 'lunch meat', 'salami', 'ham sandwich'],
    label: 'Deli meats / cold cuts / hot dogs',
    verdict: 'cook_first',
    plainLanguage:
      'Unheated deli meats and hot dogs can carry Listeria. Heat until steaming hot (165°F) before eating.',
    saferAlternative: 'Heat deli meat, cold cuts, or hot dogs until steaming hot.',
    citationIds: ['food_safety_cdc'],
  },
  {
    id: 'raw_fish_sushi',
    keywords: ['sushi', 'sashimi', 'ceviche', 'raw fish', 'raw shellfish', 'oysters raw', 'poke'],
    label: 'Raw or undercooked fish / shellfish',
    verdict: 'avoid',
    plainLanguage:
      'Raw fish and shellfish (including many sushi and sashimi) have a higher risk of foodborne illness in pregnancy.',
    saferAlternative: 'Fully cooked fish or shellfish; cooked sushi options if available.',
    citationIds: ['food_safety_cdc', 'dha_fda', 'dha_acog'],
  },
  {
    id: 'smoked_seafood',
    keywords: ['lox', 'smoked salmon', 'nova', 'kippered', 'smoked fish'],
    label: 'Refrigerated smoked seafood',
    verdict: 'cook_first',
    plainLanguage:
      'Refrigerated smoked seafood (lox, nova-style) is riskier unless cooked in a dish or from shelf-stable sealed packages.',
    saferAlternative: 'Smoked fish cooked in a casserole, or canned/shelf-stable smoked fish.',
    citationIds: ['food_safety_cdc'],
  },
  {
    id: 'high_mercury_fish',
    keywords: [
      'shark',
      'swordfish',
      'king mackerel',
      'tilefish',
      'marlin',
      'orange roughy',
      'bigeye tuna',
    ],
    label: 'High-mercury fish',
    verdict: 'avoid',
    plainLanguage:
      'These fish are high in mercury, which can harm fetal brain development. Choose lower-mercury options instead.',
    saferAlternative: 'Salmon, shrimp, pollock, cod, canned light tuna, sardines, trout.',
    citationIds: ['dha_fda', 'dha_acog', 'foods_to_avoid_nhs'],
  },
  {
    id: 'albacore_tuna',
    keywords: ['albacore', 'white tuna', 'albacore tuna'],
    label: 'Albacore (white) tuna',
    verdict: 'limit',
    plainLanguage: 'Limit white (albacore) tuna to about 6 oz per week due to higher mercury.',
    saferAlternative: 'Canned light tuna or other lower-mercury fish within weekly seafood guidance.',
    citationIds: ['dha_fda', 'dha_acog'],
  },
  {
    id: 'low_mercury_fish',
    keywords: ['salmon', 'sardines', 'trout', 'pollock', 'cod', 'shrimp', 'catfish', 'canned light tuna'],
    label: 'Lower-mercury cooked fish',
    verdict: 'safer',
    plainLanguage:
      'Most pregnant people can safely eat 8–12 oz (about 2–3 servings) of lower-mercury fish per week when fully cooked.',
    citationIds: ['dha_fda', 'dha_acog', 'food_safety_cdc'],
  },
  {
    id: 'unpasteurized_dairy',
    keywords: [
      'unpasteurized',
      'raw milk',
      'raw cheese',
      'brie',
      'camembert',
      'blue cheese',
      'queso fresco',
      'queso blanco',
      'soft cheese',
    ],
    label: 'Unpasteurized milk / soft cheeses',
    verdict: 'avoid',
    plainLanguage:
      'Unpasteurized (raw) milk and many soft cheeses made from it raise Listeria risk. Prefer pasteurized dairy.',
    saferAlternative: 'Pasteurized milk, yogurt, hard cheeses (cheddar, Swiss), and pasteurized soft cheeses heated until steaming.',
    citationIds: ['food_safety_cdc', 'foods_to_avoid_nhs', 'nhs_healthy_diet'],
  },
  {
    id: 'unpasteurized_juice',
    keywords: ['unpasteurized juice', 'raw juice', 'fresh cider', 'unpasteurized cider'],
    label: 'Unpasteurized juice or cider',
    verdict: 'avoid',
    plainLanguage: 'Unpasteurized juice and cider can carry harmful germs. Choose pasteurized, or boil unpasteurized juice for at least 1 minute.',
    saferAlternative: 'Pasteurized juice or cider.',
    citationIds: ['food_safety_cdc', 'food_safety_fda'],
  },
  {
    id: 'raw_sprouts',
    keywords: ['sprouts', 'alfalfa sprouts', 'bean sprouts', 'raw sprouts'],
    label: 'Raw sprouts',
    verdict: 'avoid',
    plainLanguage: 'Raw sprouts can harbor bacteria. Cook sprouts until steaming hot if you eat them.',
    saferAlternative: 'Cooked sprouts until steaming hot.',
    citationIds: ['food_safety_cdc'],
  },
  {
    id: 'raw_eggs',
    keywords: [
      'raw egg',
      'runny egg',
      'soft boiled',
      'caesar dressing',
      'raw cookie dough',
      'raw batter',
      'homemade eggnog',
      'mayonnaise homemade',
    ],
    label: 'Raw or undercooked eggs',
    verdict: 'avoid',
    plainLanguage:
      'Raw or runny eggs and foods made with them can carry Salmonella. Cook eggs until yolks and whites are firm.',
    saferAlternative: 'Eggs cooked firm; pasteurized eggs in recipes that stay uncooked.',
    citationIds: ['food_safety_cdc', 'nhs_healthy_diet', 'foods_to_avoid_nhs'],
  },
  {
    id: 'pate_liver',
    keywords: ['pâté', 'pate', 'liver', 'liver sausage', 'cod liver oil'],
    label: 'Pâté, liver products, and high vitamin A oils',
    verdict: 'avoid',
    plainLanguage:
      'Liver products and supplements with vitamin A (retinol), including cod liver oil, can provide excess vitamin A, which may harm fetal development.',
    saferAlternative: 'Other cooked lean meats; prenatal vitamins without excess retinol.',
    citationIds: ['vitamin_a_nhs', 'food_safety_cdc', 'foods_to_avoid_nhs'],
  },
  {
    id: 'alcohol',
    keywords: ['alcohol', 'wine', 'beer', 'cocktail', 'liquor', 'spirits', 'sake', 'mirin', 'rum', 'brandy', 'liqueur', 'ethanol'],
    label: 'Alcohol',
    verdict: 'avoid',
    plainLanguage: 'There is no known safe amount of alcohol in pregnancy. Avoid alcohol entirely.',
    citationIds: ['foods_to_avoid_nhs', 'fda_pregnancy'],
  },
  {
    id: 'caffeine',
    keywords: ['coffee', 'espresso', 'energy drink', 'cola', 'caffeine', 'black tea'],
    label: 'Caffeine',
    verdict: 'limit',
    plainLanguage:
      'Most experts advise limiting caffeine to under 200 mg per day in pregnancy (roughly one 12-oz coffee, but content varies).',
    saferAlternative: 'Decaf coffee/tea, herbal teas cleared by your provider, water, milk.',
    citationIds: ['caffeine_acog', 'caffeine_fda', 'foods_to_avoid_nhs'],
  },
  {
    id: 'premade_deli_salads',
    keywords: ['potato salad', 'coleslaw', 'tuna salad', 'chicken salad', 'egg salad', 'deli salad'],
    label: 'Premade deli salads',
    verdict: 'ask_provider',
    plainLanguage:
      'Premade deli salads (coleslaw, potato, tuna, chicken, egg) are considered riskier. Homemade with safe ingredients is preferred.',
    saferAlternative: 'Homemade salads using pasteurized ingredients and fully cooked proteins.',
    citationIds: ['food_safety_cdc'],
  },
  {
    id: 'unwashed_produce',
    keywords: ['unwashed', 'dirty greens', 'soil on vegetables'],
    label: 'Unwashed fruits and vegetables',
    verdict: 'cook_first',
    plainLanguage:
      'Wash all fruits and vegetables thoroughly. Soil can carry toxoplasma and other germs that can harm the baby.',
    saferAlternative: 'Thoroughly washed produce; cooked vegetables are safest.',
    citationIds: ['food_safety_cdc', 'nhs_healthy_diet'],
  },
  {
    id: 'raw_dough',
    keywords: ['raw dough', 'raw flour', 'cookie dough', 'cake batter'],
    label: 'Raw dough or batter',
    verdict: 'avoid',
    plainLanguage: 'Raw flour and raw batter can carry germs. Only eat dough labeled edible/safe to eat raw.',
    saferAlternative: 'Fully baked goods, or edible dough made with heat-treated flour and pasteurized eggs.',
    citationIds: ['food_safety_cdc'],
  },
];

export interface FoodSafetyLookupResult {
  entry: FoodSafetyEntry;
  matchedKeyword: string;
}

/** Best-effort keyword match for chat or future meal/food scans. */
export function assessFoodSafety(query: string): FoodSafetyLookupResult | null {
  const normalized = query.toLowerCase().trim();
  if (!normalized) return null;

  let best: FoodSafetyLookupResult | null = null;
  let bestLen = 0;

  for (const entry of FOOD_SAFETY_ENTRIES) {
    for (const keyword of entry.keywords) {
      if (normalized.includes(keyword) && keyword.length > bestLen) {
        best = { entry, matchedKeyword: keyword };
        bestLen = keyword.length;
      }
    }
  }

  return best;
}

export function formatFoodSafetyReply(result: FoodSafetyLookupResult): string {
  const { entry } = result;
  const verdictLabel: Record<FoodSafetyVerdict, string> = {
    safer: 'Generally safer when prepared correctly',
    limit: 'Limit / use caution',
    avoid: 'Better to avoid',
    cook_first: 'Only if cooked / heated safely',
    ask_provider: 'Use caution — prefer safer prep',
  };

  const parts = [
    `${entry.label}: ${verdictLabel[entry.verdict]}.`,
    entry.plainLanguage,
  ];
  if (entry.saferAlternative) {
    parts.push(`Safer option: ${entry.saferAlternative}`);
  }
  return parts.join(' ');
}
