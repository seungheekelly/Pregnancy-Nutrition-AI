/** Daily in-app hydration reminder slots — front-loaded through the day. */
export interface HydrationSlot {
  id: string;
  hour: number;
  minute: number;
  /** Brief contextual nudge for this window */
  tip: string;
}

export const HYDRATION_SCHEDULE: HydrationSlot[] = [
  { id: 'wake', hour: 7, minute: 30, tip: 'Kickstarts metabolism and flushes overnight toxins.' },
  { id: 'post-breakfast', hour: 9, minute: 0, tip: 'Helps digestion after breakfast.' },
  { id: 'mid-morning', hour: 10, minute: 30, tip: 'Boosts energy and eases mid-morning fatigue.' },
  { id: 'pre-lunch', hour: 12, minute: 0, tip: 'Light hydration before lunch supports steady appetite.' },
  { id: 'post-lunch', hour: 14, minute: 0, tip: "Let's help nutrient absorption from lunch." },
  { id: 'mid-afternoon', hour: 15, minute: 30, tip: 'Fights afternoon sluggishness and brain fog.' },
  { id: 'late-afternoon', hour: 17, minute: 0, tip: 'Keeps you hydrated before the evening routine.' },
  { id: 'pre-dinner', hour: 18, minute: 30, tip: 'Prepares your stomach for dinner.' },
  { id: 'post-dinner', hour: 20, minute: 0, tip: 'Last active hydration window for the day.' },
  { id: 'pre-bed', hour: 21, minute: 30, tip: 'A small sip is enough here — skip if nights are restless.' },
];

export const HYDRATION_QUESTIONS = [
  'Had water recently?',
  'Been able to sip something lately?',
  'Got fluids in recently?',
  'Quick check — had a drink?',
  'Sipped anything in the last little while?',
  'Had a chance to hydrate?',
  'Drank something recently?',
  'Got some water in?',
  'Time for a gentle sip?',
  'Hydrated lately?',
] as const;

export const TRIMESTER_HYDRATION_TIPS: Record<1 | 2 | 3, string> = {
  1: 'First trimester: small, frequent sips beat forcing big glasses — especially if nauseous.',
  2: 'Second trimester: your blood volume and amniotic fluid are rising — steady hydration matters now.',
  3: 'Third trimester: consistent sips help — taper off a couple hours before bed for better sleep.',
};

export const MORNING_SICKNESS_HYDRATION_TIPS = [
  'Plain water rough? Try ice-cold water, ice chips, or sparkling water.',
  'A slice of lemon, lime, or cucumber can cut through metallic tastes.',
  'Lukewarm barley tea or rooibos works if hot tea feels easier.',
  'Watermelon, cucumber, or berries count — hydration without chugging.',
] as const;

export const CONDITION_HYDRATION_TIPS: Record<string, string> = {
  nausea: 'Small sips or ice chips — no need to finish a full glass.',
  heartburn: 'Sip 30 minutes before or after meals, not during.',
  exhausted: 'Even a few sips can soften afternoon fatigue.',
  cramping: 'Gentle hydration supports your body — sip if a full glass feels like too much.',
  dizzy: 'Sit down and sip slowly — dehydration can make dizziness worse.',
  headache: 'A drink now may help if dehydration is part of the headache.',
  'no-sleep': 'Hydrate earlier in the day so bedtime bathroom trips stay minimal.',
};

export const HYDRATION_GUIDE_SECTIONS = [
  {
    title: 'Daily rhythm',
    body: 'Aim for roughly 2.3–2.5 L spread through the day (about 10 cups). Front-load fluids before evening so sleep stays easier.',
  },
  {
    title: 'First trimester (weeks 1–12)',
    body: 'Blood volume is expanding. If nausea hits, do not force large amounts — small, frequent sips all day.',
  },
  {
    title: 'Second trimester (weeks 13–26)',
    body: 'Amniotic fluid rises quickly now. Steady hydration supports you and your baby — dehydration can affect fluid levels and contractions.',
  },
  {
    title: 'Third trimester (weeks 27+)',
    body: 'Dehydration can trigger oxytocin and Braxton Hicks. Drink consistently through the day, then taper 2 hours before bed.',
  },
  {
    title: 'When plain water is hard',
    body: 'Try ice-cold water, citrus or cucumber infusions, pregnancy-safe teas (barley, rooibos), sparkling water, or high-water foods like watermelon and cucumber.',
  },
  {
    title: 'What to limit',
    body: 'Keep caffeine under 200 mg/day. Skip sugary drinks, unpasteurized juices, and herbal teas your OB has not cleared (hibiscus, large amounts of chamomile, peppermint if reflux flares).',
  },
  {
    title: 'Constipation',
    body: 'Warm water in the morning plus fiber (prunes, chia) helps — water softens stool as digestion slows from progesterone.',
  },
  {
    title: 'Swelling (edema)',
    body: 'Drink more, not less — water helps flush extra sodium and fluid your body is holding.',
  },
  {
    title: 'Heartburn / reflux',
    body: 'Avoid drinking during meals. Sip 30 minutes before or an hour after eating so stomach acid stays settled.',
  },
  {
    title: 'UTI prevention',
    body: 'A glass every 1.5 hours keeps the bladder flushing. Go when you feel the urge — do not hold it.',
  },
] as const;
