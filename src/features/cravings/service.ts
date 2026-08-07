const CRAVING_MAP: Record<string, { nutrient: string; alternatives: string[] }> = {
  salty: {
    nutrient: 'Sodium / minerals — sometimes tied to electrolyte balance',
    alternatives: ['Lightly salted edamame', 'Hummus with whole grain crackers', 'Roasted chickpeas'],
  },
  crunchy: {
    nutrient: 'Texture comfort — often not a specific nutrient',
    alternatives: ['Apple slices with almond butter', 'Carrot sticks with guacamole', 'Whole grain toast'],
  },
  sweet: {
    nutrient: 'Quick energy — blood sugar may be dipping',
    alternatives: ['Berries with Greek yogurt', 'Banana with peanut butter', 'Dark chocolate (small portion) with nuts'],
  },
  chocolate: {
    nutrient: 'Magnesium or comfort craving',
    alternatives: ['Dark chocolate covered almonds', 'Cocoa smoothie with banana', 'Trail mix with dark chocolate chips'],
  },
  carbs: {
    nutrient: 'Energy — common in first trimester nausea',
    alternatives: ['Whole grain toast', 'Sweet potato', 'Oatmeal with fruit'],
  },
};

export function translateCraving(text: string): {
  original: string;
  likelyDriver: string;
  alternatives: string[];
  note: string;
} {
  const lower = text.toLowerCase();

  let match = CRAVING_MAP.salty;
  if (lower.includes('sweet') || lower.includes('candy') || lower.includes('sugar')) match = CRAVING_MAP.sweet;
  else if (lower.includes('chocolate')) match = CRAVING_MAP.chocolate;
  else if (lower.includes('crunch') || lower.includes('chip')) match = CRAVING_MAP.crunchy;
  else if (lower.includes('carb') || lower.includes('bread') || lower.includes('pasta')) match = CRAVING_MAP.carbs;
  else if (lower.includes('salt')) match = CRAVING_MAP.salty;

  return {
    original: text,
    likelyDriver: match.nutrient,
    alternatives: match.alternatives,
    note: 'Cravings are normal. Satisfying them with nourishing options is better than fighting them.',
  };
}
