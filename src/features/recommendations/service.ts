import type { BioDigitalTwin } from '@/src/features/bio-twin/types';
import {
  bestIndicationFor,
  buildRecommendationWhy,
  getFeelingContext,
  primaryTagsOf,
  rankedNeedKeys,
  scoreRecommendation,
  scoreRecommendationForNeed,
  suggestionLabelForNeed,
  suggestionLabelForRecommendation,
  type NeedKey,
} from '@/src/features/home/feeling-context';
import { resolveWhyHelps } from '@/src/features/recommendations/why-helps';
import { catalogFoodIdForNeed, getSuggestionMockup } from '@/src/features/recommendations/food-image';
import type { Recommendation, RecommendationWhyHelps } from '@/src/types';

export const mockRecommendations: Recommendation[] = [
  {
    id: 'rec-1',
    type: 'snack',
    title: 'Greek yogurt with berries',
    description: 'Creamy, cold, and easy on the stomach.',
    plainLanguageWhy: 'Provides protein and calcium without a heavy meal.',
    citationIds: ['protein_acog', 'calcium_acog', 'nausea_nhs'],
    primaryTags: ['nausea'],
    symptomTags: ['nausea', 'insomnia'],
    avoidTags: ['heartburn'],
    trimesterRange: [1, 40],
    ingredients: ['~1 cup Greek yogurt', '~½ cup berries'],
    recipeSteps: [
      'Spoon ~1 cup yogurt into a small bowl.',
      'Top with ~½ cup berries.',
      'Eat cold, a few bites at a time if your stomach is sensitive.',
    ],
    prepTime: '2 min',
    imageSubject:
      'A round off-white ceramic bowl of thick creamy Greek yogurt with soft swirls, topped in the center with sliced strawberries, whole blueberries, raspberries, and a glossy golden honey drizzle. A slim light-brown wooden spoon rests in the bowl.',
  },
  {
    id: 'rec-2',
    type: 'meal',
    title: 'Simple iron-rich bowl',
    description: 'Brown rice, black beans, spinach, and a squeeze of lemon.',
    plainLanguageWhy: 'Iron and protein in a gentle bowl when energy is low.',
    citationIds: ['iron_acog', 'blood_volume'],
    primaryTags: ['fatigue', 'dizziness'],
    symptomTags: ['fatigue', 'dizziness'],
    trimesterRange: [12, 40],
    ingredients: ['~¾ cup cooked brown rice', '~½ cup black beans', '~1 cup spinach', '1 lemon wedge'],
    recipeSteps: [
      'Cook brown rice until tender (about ¼ cup dry makes ~¾ cup cooked).',
      'Warm ~½ cup black beans in a small pan or in the microwave.',
      'Wilt ~1 cup spinach in the hot rice or a pan, then combine everything in a bowl.',
      'Finish with a squeeze of lemon.',
    ],
    prepTime: '15 min',
    imageSubject:
      'A ceramic bowl of brown rice, black beans, and wilted spinach with a lemon wedge on the rim, photographed as a simple iron-rich lunch bowl.',
  },
  {
    id: 'rec-3',
    type: 'snack',
    title: 'Crackers with ginger tea',
    description: 'Easy to sip and nibble when your stomach is unsettled.',
    plainLanguageWhy: 'Ginger may ease nausea. A reasonable first step many providers support.',
    citationIds: ['ginger_nausea', 'nausea_nhs'],
    primaryTags: ['nausea'],
    symptomTags: ['nausea'],
    trimesterRange: [1, 40],
    ingredients: ['~6 crackers', '1 cup ginger tea'],
    recipeSteps: [
      'Steep ginger tea in ~1 cup hot water for a few minutes.',
      'Serve with about 6 plain crackers.',
      'Nibble slowly between sips.',
    ],
    prepTime: '3 min',
    imageSubject:
      'A small stack of plain wheat crackers beside a ceramic cup of pale ginger tea on a white table.',
  },
  {
    id: 'rec-4',
    type: 'hydration',
    title: 'Small sips throughout the day',
    description: 'Keep water nearby. Aim for steady sips, not big gulps.',
    plainLanguageWhy: 'Extra fluid supports your increased blood volume and amniotic fluid.',
    citationIds: ['hydration_acog', 'blood_volume', 'amniotic_fluid'],
    primaryTags: ['hydration', 'braxton-hicks', 'headache'],
    symptomTags: ['hydration', 'headache', 'dizziness', 'braxton-hicks', 'swelling'],
    trimesterRange: [1, 40],
    imageSubject:
      'A clear glass of still water with a thin lemon slice, photographed from directly above on a white table. No other props.',
  },
  {
    id: 'rec-5',
    type: 'grocery',
    title: 'Nausea prep kit',
    description: 'Crackers, ginger tea, cold fruit, plain toast.',
    plainLanguageWhy: 'Having gentle options ready reduces decision fatigue on hard days.',
    citationIds: ['nausea_nhs', 'ginger_nausea'],
    primaryTags: ['nausea'],
    symptomTags: ['nausea'],
    trimesterRange: [1, 16],
    ingredients: ['Crackers', 'Ginger tea', 'Bananas', 'Whole grain bread'],
    imageSubject:
      'A neat top-down arrangement of saltine crackers, a ceramic cup of ginger tea, one banana, and a slice of plain toast on a white table.',
  },
  {
    id: 'rec-6',
    type: 'meal',
    title: 'Salmon with roasted vegetables',
    description: 'Omega-3s and gentle roasted veggies.',
    plainLanguageWhy: 'Supports brain development and gives steady energy.',
    citationIds: ['dha_acog', 'dha_fda'],
    primaryTags: ['mood-swings'],
    symptomTags: ['mood-swings', 'fatigue'],
    trimesterRange: [14, 40],
    ingredients: ['1 salmon fillet (~4–5 oz)', '1 small sweet potato', '~1 cup broccoli florets', '~1 tbsp olive oil'],
    recipeSteps: [
      'Heat the oven to 400°F. Toss the cubed sweet potato and ~1 cup broccoli with ~1 tbsp olive oil.',
      'Roast the vegetables for about 10 minutes.',
      'Add the salmon fillet and roast another 12–15 minutes, until the fish flakes and is cooked through.',
      'Serve the salmon with the roasted vegetables.',
    ],
    prepTime: '25 min',
    imageSubject:
      'A ceramic plate with a cooked salmon fillet, roasted sweet potato cubes, and roasted broccoli florets, photographed from directly above.',
  },
  {
    id: 'rec-10',
    type: 'meal',
    title: 'Rice with steamed vegetables',
    description: 'Bland, small-volume, and reflux-friendlier than a big mixed plate.',
    plainLanguageWhy:
      'NHS advice for pregnancy heartburn is smaller meals, sitting up to eat, and avoiding fatty, spicy, or acidic foods. A simple rice plate is bland and low-acid. Try not to eat within about 3 hours of lying down.',
    citationIds: ['heartburn_nhs', 'acog_nausea_detail'],
    primaryTags: ['heartburn', 'breathlessness'],
    symptomTags: ['heartburn', 'breathlessness', 'nausea'],
    trimesterRange: [1, 40],
    ingredients: ['~¾ cup cooked rice', '~½ zucchini', '1 small carrot'],
    recipeSteps: [
      'Cook rice until soft (about ¼ cup dry makes ~¾ cup cooked).',
      'Steam ½ zucchini and 1 small carrot until tender.',
      'Serve a small plate of rice with the vegetables on the side.',
    ],
    prepTime: '15 min',
    imageSubject:
      'A ceramic plate of white rice with steamed zucchini coins and carrot slices, photographed from directly above.',
  },
  {
    id: 'rec-11',
    type: 'snack',
    title: 'Toast with a little banana',
    description: 'Plain carbs with a soft topping.',
    plainLanguageWhy:
      'A light carbohydrate snack can help you settle for sleep. NHS notes that a large meal close to bedtime makes rest harder — keep this small, and taper drinks a couple of hours before bed.',
    citationIds: ['sleep_nhs', 'nausea_nhs', 'heartburn_nhs'],
    primaryTags: ['insomnia'],
    symptomTags: ['insomnia', 'nausea', 'heartburn'],
    trimesterRange: [1, 40],
    prepTime: '3 min',
    imageSubject:
      'A slice of plain toast topped with a few banana slices on a ceramic plate, photographed from directly above.',
    ingredients: ['1 slice toast', '~½ banana'],
    recipeSteps: [
      'Toast 1 slice of bread until just warm.',
      'Slice about ½ banana on top.',
      'Keep the portion small if you are eating close to bedtime.',
    ],
  },
  {
    id: 'rec-12',
    type: 'hydration',
    title: 'Warm water, then a light sip later',
    description: 'Especially helpful first thing, or if bathroom trips are already frequent.',
    plainLanguageWhy:
      'Steady sips beat large glasses when urination is frequent or sleep is fragile. NHS notes that a large meal or extra fluid close to bedtime can make rest harder — hydrate earlier, then taper.',
    citationIds: ['hydration_acog', 'sleep_nhs'],
    primaryTags: ['frequent-urination'],
    symptomTags: ['frequent-urination', 'insomnia', 'constipation'],
    trimesterRange: [1, 40],
    imageSubject:
      'A ceramic mug of warm water photographed from directly above on a white table. No lemon, no napkin.',
  },
  {
    id: 'rec-13',
    type: 'meal',
    title: 'Avocado toast with eggs',
    description: 'Whole grain toast, mashed avocado, and soft scrambled eggs.',
    plainLanguageWhy:
      'Avocado brings folate; eggs bring choline — two nutrients many prenatals undershoot. A simple breakfast plate when you have a little more appetite.',
    citationIds: ['folate_cdc', 'folate_nhs', 'choline_acog', 'protein_acog'],
    primaryTags: ['fatigue'],
    symptomTags: ['fatigue', 'mood-swings', 'dizziness'],
    trimesterRange: [1, 40],
    ingredients: ['1 slice whole grain bread', '~½ avocado', '2 eggs'],
    recipeSteps: [
      'Toast 1 slice of bread.',
      'Mash ~½ avocado and spread it on the toast.',
      'Scramble 2 eggs in a little oil until they are set.',
      'Spoon the eggs over the avocado.',
    ],
    prepTime: '10 min',
    imageSubject:
      'A slice of whole-grain toast topped with mashed avocado and soft scrambled eggs on a round ceramic plate, photographed from directly above on a white table.',
  },
  {
    id: 'rec-14',
    type: 'meal',
    title: 'Lentil soup with bread',
    description: 'Warm, fiber-rich, and easy to eat slowly.',
    plainLanguageWhy:
      'Lentils add iron, folate, and fiber in a soft soup that is easier than a large mixed plate. A slice of bread on the side makes it a full meal.',
    citationIds: ['fiber_nhs', 'iron_acog', 'folate_cdc'],
    primaryTags: ['constipation', 'fatigue'],
    symptomTags: ['constipation', 'fatigue'],
    trimesterRange: [1, 40],
    ingredients: ['~½ cup dry lentils', '1 carrot', '½ onion', '1 slice whole grain bread'],
    recipeSteps: [
      'Sauté ½ onion and 1 chopped carrot until they soften.',
      'Add ~½ cup lentils and about 2 cups water or broth and simmer until the lentils are tender.',
      'Mash a few spoonfuls in the pot if you want it thicker.',
      'Serve with 1 slice of whole grain bread.',
    ],
    prepTime: '20 min',
    imageSubject:
      'A ceramic bowl of orange-brown lentil soup with visible carrot coins, a slice of whole grain bread on the rim, photographed from directly above on a white table.',
  },
  {
    id: 'rec-15',
    type: 'meal',
    title: 'Overnight oats with berries',
    description: 'Soak oats the night before. Stir in yogurt and fruit in the morning.',
    plainLanguageWhy:
      'A make-ahead breakfast with fiber and calcium when mornings feel rushed or appetite is low.',
    citationIds: ['fiber_nhs', 'calcium_acog', 'protein_acog'],
    primaryTags: ['fatigue', 'constipation'],
    symptomTags: ['fatigue', 'constipation', 'insomnia'],
    trimesterRange: [1, 40],
    mealSlots: ['breakfast'],
    ingredients: ['~½ cup oats', '~½ cup milk or yogurt', '~½ cup berries'],
    recipeSteps: [
      'Stir ~½ cup oats with ~½ cup milk or yogurt in a jar.',
      'Cover and refrigerate overnight.',
      'In the morning, stir and top with ~½ cup berries.',
    ],
    prepTime: '5 min',
    nutrients: [
      { label: 'Fiber', amount: '~6 g' },
      { label: 'Calcium', amount: '~200 mg' },
      { label: 'Protein', amount: '~10 g' },
    ],
    imageSubject:
      'A glass jar of overnight oats topped with blueberries and raspberries, photographed from directly above on a white table.',
  },
  {
    id: 'rec-16',
    type: 'meal',
    title: 'Spinach scrambled eggs',
    description: 'Soft eggs folded with wilted spinach on a warm plate.',
    plainLanguageWhy:
      'Eggs cover choline; spinach adds iron and folate. Soft texture when a heavier breakfast does not appeal.',
    citationIds: ['choline_acog', 'iron_acog', 'folate_cdc'],
    primaryTags: ['fatigue'],
    symptomTags: ['fatigue', 'dizziness', 'mood-swings'],
    trimesterRange: [1, 40],
    mealSlots: ['breakfast'],
    ingredients: ['2 eggs', '~1 cup spinach', '~1 tsp olive oil'],
    recipeSteps: [
      'Wilt ~1 cup spinach in ~1 tsp olive oil.',
      'Beat 2 eggs and pour them in.',
      'Fold gently until the eggs are set.',
      'Serve warm.',
    ],
    prepTime: '8 min',
    nutrients: [
      { label: 'Choline', amount: '~150 mg' },
      { label: 'Protein', amount: '~12 g' },
      { label: 'Iron', amount: '~2 mg' },
    ],
    imageSubject:
      'A ceramic plate of soft scrambled eggs folded with wilted spinach, photographed from directly above on a white table.',
  },
  {
    id: 'rec-17',
    type: 'meal',
    title: 'Chickpea salad bowl',
    description: 'Chickpeas, cucumber, lemon, and olive oil — no cooking needed.',
    plainLanguageWhy:
      'Plant protein and iron in a cool bowl that is easy to pack or eat slowly.',
    citationIds: ['iron_acog', 'protein_acog', 'fiber_nhs'],
    primaryTags: ['fatigue'],
    symptomTags: ['fatigue', 'constipation', 'heartburn'],
    trimesterRange: [1, 40],
    mealSlots: ['lunch'],
    ingredients: ['~¾ cup chickpeas', '~½ cucumber', '½ lemon', '~1 tbsp olive oil'],
    recipeSteps: [
      'Drain and rinse ~¾ cup chickpeas.',
      'Chop ½ cucumber.',
      'Toss with the juice of ½ lemon and ~1 tbsp olive oil.',
      'Eat cool — no cooking needed.',
    ],
    prepTime: '10 min',
    nutrients: [
      { label: 'Protein', amount: '~15 g' },
      { label: 'Iron', amount: '~3.5 mg' },
      { label: 'Fiber', amount: '~8 g' },
    ],
    imageSubject:
      'A ceramic bowl of chickpeas, cucumber cubes, and a lemon wedge with a little olive oil, photographed from directly above on a white table.',
  },
  {
    id: 'rec-18',
    type: 'meal',
    title: 'Sweet potato and black bean bowl',
    description: 'Roasted sweet potato, black beans, and a squeeze of lime.',
    plainLanguageWhy:
      'Iron, fiber, and steady carbs in a vegetarian dinner that still feels complete.',
    citationIds: ['iron_acog', 'fiber_nhs', 'carbs_acog'],
    primaryTags: ['fatigue'],
    symptomTags: ['fatigue', 'constipation', 'mood-swings'],
    trimesterRange: [1, 40],
    mealSlots: ['dinner'],
    ingredients: ['1 medium sweet potato', '~½ cup black beans', '½ lime', '~1 tbsp olive oil'],
    recipeSteps: [
      'Heat the oven to 400°F. Cube 1 medium sweet potato and toss with ~1 tbsp olive oil.',
      'Roast until tender, about 20 minutes.',
      'Warm ~½ cup black beans.',
      'Combine in a bowl and finish with ½ lime.',
    ],
    prepTime: '25 min',
    nutrients: [
      { label: 'Iron', amount: '~4 mg' },
      { label: 'Fiber', amount: '~12 g' },
      { label: 'Protein', amount: '~12 g' },
    ],
    imageSubject:
      'A ceramic bowl of roasted sweet potato cubes and black beans with a lime wedge, photographed from directly above on a white table.',
  },
];

const MAX_SYMPTOM_SUGGESTIONS = 3;

function isEligibleSuggestion(rec: Recommendation, profile: BioDigitalTwin, lowIron: boolean): boolean {
  if (rec.type === 'grocery') return false;
  const week = profile.weekOfPregnancy;
  const inRange = week >= rec.trimesterRange[0] && week <= rec.trimesterRange[1];
  if (!inRange && !(rec.id === 'rec-2' && lowIron)) return false;
  return fitsDietaryNeeds(rec, profile.dietaryRestrictions);
}

function annotateForNeed(
  rec: Recommendation,
  context: ReturnType<typeof getFeelingContext>,
  need: NeedKey
): Recommendation {
  const why = resolveWhyHelps(rec, need, rec.symptomTags);
  return {
    ...rec,
    contextNeed: need,
    contextLabel: suggestionLabelForNeed(need, context),
    plainLanguageWhy: why?.body ?? rec.plainLanguageWhy,
  };
}

export function getRecommendationsForProfile(profile: BioDigitalTwin): Recommendation[] {
  const context = getFeelingContext(profile);
  const eligible = mockRecommendations.filter((rec) =>
    isEligibleSuggestion(rec, profile, context.lowIron)
  );

  const usedIds = new Set<string>();
  const coveredNeeds = new Set<NeedKey>();
  const picked: Recommendation[] = [];

  for (const need of rankedNeedKeys(context)) {
    if (picked.length >= MAX_SYMPTOM_SUGGESTIONS) break;
    if (coveredNeeds.has(need)) continue;

    const ranked = eligible
      .filter((rec) => !usedIds.has(rec.id))
      .map((rec) => ({ rec, score: scoreRecommendationForNeed(rec, context, need) }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score);

    const primaryHits = ranked.filter((item) => primaryTagsOf(item.rec).includes(need));
    const best = (primaryHits[0] ?? ranked[0])?.rec;
    if (!best) continue;

    usedIds.add(best.id);
    picked.push(annotateForNeed(best, context, need));
    coveredNeeds.add(need);
    for (const tag of primaryTagsOf(best)) {
      if (tag === need) continue;
      if (tag === 'hydration' || context.needScores[tag as NeedKey]) {
        coveredNeeds.add(tag as NeedKey);
      }
    }
  }

  if (picked.length > 0) return picked;

  const fallback =
    eligible.find((rec) => rec.id === 'rec-4') ?? mockRecommendations.find((rec) => rec.id === 'rec-4');
  return fallback ? [annotateRecommendation(fallback, context)] : [];
}

function isCatalogMealPhoto(rec: Recommendation) {
  return (rec.type === 'meal' || rec.type === 'snack') && Boolean(getSuggestionMockup(rec.id));
}

/** Dashboard card: a real meal/snack photo for her current state, not a hydration-only row. */
export function getDashboardMealSuggestion(profile: BioDigitalTwin): Recommendation | null {
  const recs = getRecommendationsForProfile(profile);
  const context = getFeelingContext(profile);
  const need = recs[0]?.contextNeed ?? rankedNeedKeys(context)[0];
  const fromRanked = recs.find(isCatalogMealPhoto);
  if (fromRanked) return fromRanked;

  const tagged = mockRecommendations.find(
    (rec) =>
      isCatalogMealPhoto(rec) &&
      need &&
      (primaryTagsOf(rec).includes(need) || rec.symptomTags?.includes(need))
  );
  if (tagged && need) return annotateForNeed(tagged, context, need);

  const photoId = catalogFoodIdForNeed(need);
  const fallback = mockRecommendations.find((rec) => rec.id === photoId)
    ?? mockRecommendations.find((rec) => rec.id === 'rec-3');
  if (fallback && need) return annotateForNeed(fallback, context, need);
  return fallback ? annotateRecommendation(fallback, context) : null;
}

export function getCuratedMealsForProfile(
  profile: BioDigitalTwin,
  excludeId?: string
): Recommendation[] {
  const week = profile.weekOfPregnancy;
  const context = getFeelingContext(profile);

  const eligible = mockRecommendations.filter(
    (rec) =>
      rec.type === 'meal' &&
      rec.id !== excludeId &&
      week >= rec.trimesterRange[0] &&
      week <= rec.trimesterRange[1] &&
      fitsDietaryNeeds(rec, profile.dietaryRestrictions)
  );

  const ranked = eligible
    .map((rec) => ({ rec, score: scoreRecommendation(rec, context) }))
    .sort((a, b) => b.score - a.score);

  const preferred = ranked.filter((item) => item.score >= 0).slice(0, 3);
  const selected = (preferred.length > 0 ? preferred : ranked.slice(0, 3)).map((item) => item.rec);

  return selected.map((rec) => annotateRecommendation(rec, context));
}

export function annotateRecommendation(
  rec: Recommendation,
  context: ReturnType<typeof getFeelingContext>
): Recommendation {
  return {
    ...rec,
    plainLanguageWhy: buildRecommendationWhy(rec, context),
    contextLabel: suggestionLabelForRecommendation(rec, context),
  };
}

export function fitsDietaryNeeds(rec: Recommendation, restrictions: string[]): boolean {
  if (restrictions.length === 0) return true;

  const haystack = `${rec.title} ${rec.description} ${(rec.ingredients ?? []).join(' ')}`.toLowerCase();
  const needs = restrictions.map((item) => item.toLowerCase());

  const isVegetarian = needs.includes('vegetarian') || needs.includes('vegan');
  const isVegan = needs.includes('vegan');
  const isPescatarian = needs.includes('pescatarian');
  const isGlutenFree = needs.includes('gluten-free');
  const isDairyFree = needs.includes('dairy-free') || needs.includes('lactose intolerance');
  const isNutFree = needs.includes('nut allergy');

  if ((isVegetarian || isVegan) && /salmon|chicken|turkey|beef|pork|fish|meat/.test(haystack)) {
    return false;
  }
  if (isPescatarian && /chicken|turkey|beef|pork/.test(haystack) && !/salmon|fish/.test(haystack)) {
    return false;
  }
  if (isVegan && /egg|yogurt|dairy|cheese|honey|milk/.test(haystack)) return false;
  if (isDairyFree && /yogurt|cheese|dairy|milk/.test(haystack)) return false;
  if (isGlutenFree && /toast|bread|wheat|cracker|oatmeal/.test(haystack)) return false;
  if (isNutFree && /almond|peanut|nut butter|\bnut\b/.test(haystack)) return false;
  return true;
}

export function getGroceryList(profile: BioDigitalTwin): string[] {
  const primary = getRecommendationsForProfile(profile);
  const recs = [...primary, ...getCuratedMealsForProfile(profile, primary[0]?.id)];
  const items = new Set<string>();
  recs.forEach((rec) => rec.ingredients?.forEach((i) => items.add(i)));
  if (items.size === 0) {
    return ['Crackers', 'Ginger tea', 'Greek yogurt', 'Bananas', 'Spinach', 'Eggs', 'Water'];
  }
  return Array.from(items);
}

export function getRecommendationById(
  id: string,
  profile?: BioDigitalTwin,
  need?: string | null
): Recommendation | undefined {
  const rec = mockRecommendations.find((r) => r.id === id);
  if (!rec) return undefined;
  if (!profile) return rec;
  const context = getFeelingContext(profile);
  if (need) {
    return annotateForNeed(rec, context, need as NeedKey);
  }
  return {
    ...rec,
    plainLanguageWhy: buildRecommendationWhy(rec, context),
    contextLabel: suggestionLabelForRecommendation(rec, context),
  };
}

export function getWhyHelpsForRecommendation(
  rec: Recommendation,
  profile?: BioDigitalTwin,
  need?: string | null
): RecommendationWhyHelps | null {
  const indication = need ?? rec.contextNeed ?? rec.primaryTags?.[0] ?? rec.symptomTags[0] ?? null;
  if (!profile) return resolveWhyHelps(rec, indication, rec.symptomTags);
  const context = getFeelingContext(profile);
  return resolveWhyHelps(rec, need ?? rec.contextNeed ?? bestIndicationFor(rec, context), rec.symptomTags);
}

export function getOtherSuggestions(currentId: string, profile?: BioDigitalTwin): Recommendation[] {
  if (!profile) {
    return mockRecommendations.filter((rec) => rec.id !== currentId).slice(0, 3);
  }

  const today = getRecommendationsForProfile(profile).filter((rec) => rec.id !== currentId);
  if (today.length >= 3) return today.slice(0, 3);

  const used = new Set([currentId, ...today.map((rec) => rec.id)]);
  const context = getFeelingContext(profile);
  const week = profile.weekOfPregnancy;
  const fillers = mockRecommendations
    .filter((rec) => !used.has(rec.id) && rec.type !== 'grocery')
    .filter((rec) => week >= rec.trimesterRange[0] && week <= rec.trimesterRange[1])
    .filter((rec) => fitsDietaryNeeds(rec, profile.dietaryRestrictions))
    .map((rec) => ({ rec, score: scoreRecommendation(rec, context) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3 - today.length)
    .map(({ rec }) => annotateRecommendation(rec, context));

  return [...today, ...fillers];
}
