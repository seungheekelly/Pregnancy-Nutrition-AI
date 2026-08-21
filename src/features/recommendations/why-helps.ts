import type { Recommendation, RecommendationWhyHelps } from '@/src/types';

const WHY_HELPS: Record<string, NonNullable<Recommendation['whyHelps']>> = {
  'rec-1': {
    nausea: {
      body: 'Cold yogurt is low-odor and easy to keep down when smells from a cooked meal would make nausea worse. NHS suggests small, frequent plain or cold foods when morning sickness is the issue.',
      nutrients: [
        { name: 'Protein', role: 'A small protein snack can settle an empty stomach without a full plate.' },
        { name: 'Calcium', role: 'Helps meet pregnancy calcium needs if meals are sparse today.' },
      ],
    },
    insomnia: {
      body:
        'Yogurt’s slow-digesting dairy protein and a little carbohydrate can take the edge off hunger that wakes you, without a heavy meal. Keep it small, and ease off fluids close to bed.',
      nutrients: [
        { name: 'Protein & tryptophan', role: 'Dairy protein includes tryptophan, which the brain uses to make serotonin and melatonin.' },
        { name: 'Calcium', role: 'Supports muscle relaxation overnight.' },
      ],
    },
  },
  'rec-2': {
    fatigue: {
      body: 'Pregnancy raises your blood volume, so iron demand goes up. This bowl pairs plant iron with vitamin C from lemon so more of it absorbs.',
      nutrients: [
        { name: 'Iron (beans, spinach)', role: 'Used to make the extra blood you and the baby need; low iron often feels like heavy fatigue.' },
        { name: 'Vitamin C (lemon)', role: 'Helps you absorb the plant iron in beans and greens.' },
        { name: 'Protein (beans)', role: 'Supports energy and tissue growth without a heavy meat meal.' },
      ],
    },
    dizziness: {
      body: 'Dizziness in pregnancy is often worse when meals are skipped or iron is low. A small iron-and-protein bowl plus fluids is a practical first step.',
      nutrients: [
        { name: 'Iron', role: 'Supports oxygen delivery; low stores can show up as lightheadedness.' },
        { name: 'Carbohydrate (rice)', role: 'Restores blood sugar if you have gone too long without eating.' },
      ],
    },
  },
  'rec-3': {
    nausea: {
      body: 'Ginger is one of the few foods ACOG notes may ease pregnancy nausea. Dry crackers give the stomach a bland base so it is not working on empty.',
      nutrients: [
        { name: 'Gingerols (tea)', role: 'Plant compounds in real ginger that can calm nausea for many people.' },
        { name: 'Carbohydrate (crackers)', role: 'A dry starch is easier to keep down than protein or fat when you feel queasy.' },
      ],
    },
  },
  'rec-4': {
    hydration: {
      body: 'Pregnancy raises blood volume and amniotic fluid needs. ACOG advises drinking through the day, not only when thirsty — small sips count.',
      nutrients: [
        { name: 'Water', role: 'Supports extra blood volume and amniotic fluid; about 8 to 12 cups a day is the usual ACOG range.' },
      ],
    },
    headache: {
      body: 'Mild dehydration is a common headache trigger in pregnancy. Steady sips restore fluid without flooding the stomach.',
      nutrients: [
        { name: 'Water', role: 'Supports blood volume, which rises in pregnancy, and can ease a dehydration headache.' },
      ],
    },
    swelling: {
      body: 'Cutting fluids does not shrink swelling. Extra water helps your body move fluid instead of holding onto it.',
      nutrients: [
        { name: 'Water', role: 'Supports circulation and amniotic fluid; ACOG advises drinking through the day, not restricting.' },
      ],
    },
    'braxton-hicks': {
      body: 'Dehydration can stir Braxton Hicks tightenings. ACOG’s hydration advice is to drink through the day — small sips are the first practical step.',
      nutrients: [
        { name: 'Water', role: 'Supports blood volume and can ease tightenings that follow going too long without fluids.' },
      ],
    },
    dizziness: {
      body: 'Low fluid intake can worsen lightheadedness as blood volume expands. Small sips are easier than a full glass at once.',
      nutrients: [{ name: 'Water', role: 'Helps maintain circulating volume so blood pressure does not dip as easily on standing.' }],
    },
  },
  'rec-5': {
    nausea: {
      body: 'When nausea comes in waves, having bland options ready means you eat something before the stomach is empty — which often makes queasiness worse.',
      nutrients: [
        { name: 'Carbohydrate (crackers, toast)', role: 'A dry starch is usually the first thing that stays down.' },
        { name: 'Ginger (tea)', role: 'May ease nausea; ACOG lists ginger as a reasonable first step.' },
      ],
    },
  },
  'rec-6': {
    'mood-swings': {
      body: 'DHA from salmon supports fetal brain development and is also used in your own nervous system. A regular meal with protein can take the edge off blood-sugar swings that feel like mood drops.',
      nutrients: [
        { name: 'DHA (salmon)', role: 'An omega-3 that supports brain and eye development; two to three fish meals a week is the usual target.' },
        { name: 'Protein', role: 'Steadies energy so you are not running on fumes.' },
      ],
    },
    fatigue: {
      body: 'Protein, slow carbs from sweet potato, and DHA together are a more lasting energy meal than a sugary snack.',
      nutrients: [
        { name: 'DHA (salmon)', role: 'Supports brain health for you and the baby.' },
        { name: 'Carbohydrate (sweet potato)', role: 'Replenishes energy without a sharp sugar spike.' },
      ],
    },
  },
  'rec-10': {
    heartburn: {
      body:
        'Pregnancy heartburn happens because progesterone relaxes the valve above the stomach. Starch that is low-fat and low-acid sits more quietly than spicy, fried, or citrus foods. Sit up to eat, and leave a few hours before lying down.',
      nutrients: [
        { name: 'Complex carbohydrate (rice)', role: 'Fills you without the fat that slows emptying and pushes acid upward.' },
        { name: 'Low-acid vegetables', role: 'Zucchini and carrot are gentler on reflux than tomato or citrus.' },
      ],
    },
    breathlessness: {
      body: 'A smaller, lower-volume plate leaves more room under the diaphragm. NHS-style smaller meals are the same idea when eating and breathing start to compete.',
      nutrients: [
        { name: 'Small-volume starch (rice)', role: 'Fills you without a large mixed plate pressing upward.' },
      ],
    },
    nausea: {
      body: 'Plain rice is a bland starch when a mixed plate is too much. It is a backup to ginger and crackers, not the first nausea pick.',
      nutrients: [{ name: 'Carbohydrate (rice)', role: 'A simple base if you need a meal, not just a snack.' }],
    },
  },
  'rec-11': {
    insomnia: {
      body:
        'Toast’s carbohydrate causes a small insulin rise that clears competing amino acids from the blood, so tryptophan can reach the brain and be used to make melatonin. Banana adds vitamin B6, magnesium, and potassium — the cofactors for that pathway and for muscles that need to settle overnight. Keep the portion light; a large or fatty meal close to bed works against sleep.',
      nutrients: [
        { name: 'Carbohydrate (toast)', role: 'Helps tryptophan cross into the brain, where it becomes serotonin and then melatonin.' },
        { name: 'Vitamin B6 (banana)', role: 'Required to convert tryptophan into serotonin.' },
        { name: 'Magnesium (banana)', role: 'Supports muscle relaxation and calm nervous-system signaling at night.' },
        { name: 'Potassium (banana)', role: 'Helps muscles and nerves fire evenly; useful if cramps or restlessness wake you.' },
      ],
    },
    heartburn: {
      body:
        'Toast and banana are low-fat and low-acid, so they are less likely to linger in the stomach or relax the valve that keeps acid down. Skip lying down for about three hours after you eat.',
      nutrients: [
        { name: 'Low-fat starch (toast)', role: 'Fat slows stomach emptying and can push acid up; this snack stays light.' },
        { name: 'Low-acid fruit (banana)', role: 'Gentler than citrus or tomato if reflux is already flaring.' },
      ],
    },
    nausea: {
      body: 'Dry toast is a classic bland starch when the stomach wants something, not a smell. Banana is soft and low-odor on top.',
      nutrients: [
        { name: 'Carbohydrate (toast)', role: 'Gives the stomach a simple base so it is not working empty.' },
        { name: 'Potassium (banana)', role: 'Easy to replace if you have been eating very little.' },
      ],
    },
  },
  'rec-12': {
    insomnia: {
      body:
        'A warm sip can be part of winding down, but extra fluid close to bed means more overnight bathroom trips. Front-load drinks earlier, then keep this small.',
      nutrients: [
        { name: 'Water', role: 'Needed in pregnancy — just timed earlier so sleep is not broken by the bladder.' },
      ],
    },
    'frequent-urination': {
      body: 'Sip steadily rather than finishing a large glass. The bladder is already under pressure from the uterus.',
      nutrients: [{ name: 'Water', role: 'Still needed; smaller amounts more often are easier on a crowded bladder.' }],
    },
    constipation: {
      body: 'Warm water first thing can help the gut get moving. Pair it with fiber later — fluid without fiber is only half the NHS constipation advice.',
      nutrients: [{ name: 'Water', role: 'Softens stool so fiber can do its job.' }],
    },
  },
  'rec-13': {
    fatigue: {
      body: 'Eggs bring choline and protein; avocado brings folate. This is a steady energy plate when appetite is there — better after a short night than a sugary snack, and a better first-trimester pick than a heavy iron bowl if nausea is nearby.',
      nutrients: [
        { name: 'Choline (eggs)', role: 'Supports fetal brain development; many prenatals undershoot it.' },
        { name: 'Folate (avocado)', role: 'Works alongside your prenatal folic acid for neural-tube support.' },
        { name: 'Protein (eggs)', role: 'Steadies energy better than toast or fruit alone.' },
      ],
    },
  },
  'rec-14': {
    constipation: {
      body: 'Lentils pack fiber plus iron in a soft soup. NHS constipation advice is fiber and fluids together — sip alongside, and give it time.',
      nutrients: [
        { name: 'Fiber (lentils)', role: 'Adds bulk so stool moves more easily.' },
        { name: 'Iron (lentils)', role: 'Helps with the extra blood pregnancy needs, especially from the second trimester.' },
      ],
    },
    fatigue: {
      body: 'Plant iron in lentils supports the extra blood volume of pregnancy. This is a first-line energy meal when constipation is also in the picture.',
      nutrients: [
        { name: 'Iron (lentils)', role: 'Used to make the extra blood you and the baby need.' },
        { name: 'Folate (lentils)', role: 'Supports blood-cell production alongside iron.' },
      ],
    },
  },
};

export function resolveWhyHelps(
  rec: Recommendation,
  indication: string | null,
  fallbackTags: string[] = []
): RecommendationWhyHelps | null {
  const map = rec.whyHelps ?? WHY_HELPS[rec.id];
  if (!map) return null;

  if (indication && map[indication]) return map[indication];

  const fromFallback = fallbackTags.map((tag) => map[tag]).find(Boolean);
  return fromFallback ?? map.default ?? null;
}
