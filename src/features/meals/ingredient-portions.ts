export interface ParsedIngredient {
  raw: string;
  /** USDA FoodData Central search query. */
  query: string;
  portionGrams: number;
}

const OZ_TO_G = 28.3495;

/** Typical gram weights for count-based ingredients (USDA portion estimates). */
const COUNT_GRAMS: Record<string, number> = {
  tortilla: 49,
  wrap: 49,
  'english muffin': 57,
  'slice bread': 30,
  slice: 30,
  egg: 50,
  banana: 118,
  potato: 173,
  apple: 182,
};

const QUERY_HINTS: Array<{ pattern: RegExp; query: string; defaultGrams?: number }> = [
  { pattern: /turkey/i, query: 'Turkey breast, sliced, prepackaged', defaultGrams: 85 },
  { pattern: /avocado/i, query: 'Avocados, raw, California', defaultGrams: 68 },
  { pattern: /tortilla|wrap/i, query: 'Tortilla, flour, ready-to-bake/fry', defaultGrams: 49 },
  { pattern: /greens|spinach|lettuce|kale|arugula/i, query: 'Spinach, raw', defaultGrams: 30 },
  { pattern: /tofu/i, query: 'Tofu, raw, regular, prepared with calcium sulfate', defaultGrams: 85 },
  { pattern: /miso/i, query: 'Miso', defaultGrams: 17 },
  { pattern: /tuna/i, query: 'Tuna, canned, light, in water, drained solids', defaultGrams: 142 },
  { pattern: /salmon|fish/i, query: 'Salmon, Atlantic, farmed, cooked, dry heat', defaultGrams: 85 },
  { pattern: /chicken/i, query: 'Chicken breast, roasted, meat only', defaultGrams: 85 },
  { pattern: /egg/i, query: 'Egg, whole, cooked, scrambled', defaultGrams: 50 },
  { pattern: /yogurt|greek yogurt/i, query: 'Yogurt, Greek, plain, nonfat', defaultGrams: 170 },
  { pattern: /toast|bread|sourdough/i, query: 'Bread, whole-wheat, commercially prepared', defaultGrams: 30 },
  { pattern: /rice/i, query: 'Rice, white, cooked', defaultGrams: 158 },
  { pattern: /bean|lentil|chickpea|hummus/i, query: 'Chickpeas, cooked, boiled, without salt', defaultGrams: 85 },
  { pattern: /banana/i, query: 'Bananas, raw', defaultGrams: 118 },
  { pattern: /orange|citrus/i, query: 'Oranges, raw, navels', defaultGrams: 140 },
  { pattern: /berry|berries|strawberr/i, query: 'Strawberries, raw', defaultGrams: 75 },
  { pattern: /potato/i, query: 'Potatoes, baked, flesh and skin, without salt', defaultGrams: 173 },
  { pattern: /cottage cheese/i, query: 'Cheese, cottage, lowfat', defaultGrams: 113 },
  { pattern: /cheese/i, query: 'Cheese, cheddar', defaultGrams: 28 },
  { pattern: /oat/i, query: 'Cereals, oats, regular and quick, unenriched, cooked with water', defaultGrams: 234 },
  { pattern: /peanut butter/i, query: 'Peanut butter, smooth style, without salt', defaultGrams: 32 },
  { pattern: /ginger tea|tea/i, query: 'Tea, brewed, prepared with tap water', defaultGrams: 240 },
  { pattern: /cucumber/i, query: 'Cucumber, with peel, raw', defaultGrams: 52 },
  { pattern: /lemon/i, query: 'Lemon juice, raw', defaultGrams: 15 },
  { pattern: /carrot/i, query: 'Carrots, raw', defaultGrams: 61 },
  { pattern: /sweet potato/i, query: 'Sweet potato, cooked, baked in skin, without salt', defaultGrams: 114 },
  { pattern: /broccoli/i, query: 'Broccoli, cooked, boiled, drained, without salt', defaultGrams: 78 },
  { pattern: /cod|shrimp/i, query: 'Fish, cod, Atlantic, cooked, dry heat', defaultGrams: 85 },
];

function parseLeadingQuantity(text: string): { quantity: number; unit: string | null; rest: string } {
  const trimmed = text.trim();
  const unicodeFraction = trimmed.match(/^([½⅓⅔¼¾⅛⅜⅝⅞])\s*(.*)$/);
  if (unicodeFraction) {
    const map: Record<string, number> = {
      '½': 0.5,
      '⅓': 1 / 3,
      '⅔': 2 / 3,
      '¼': 0.25,
      '¾': 0.75,
      '⅛': 0.125,
      '⅜': 0.375,
      '⅝': 0.625,
      '⅞': 0.875,
    };
    return { quantity: map[unicodeFraction[1]] ?? 1, unit: null, rest: unicodeFraction[2] };
  }

  const fraction = trimmed.match(/^(\d+)\s*\/\s*(\d+)\s*(.*)$/);
  if (fraction) {
    return {
      quantity: Number(fraction[1]) / Number(fraction[2]),
      unit: null,
      rest: fraction[3],
    };
  }

  const count = trimmed.match(/^(\d+(?:\.\d+)?)\s*(.*)$/);
  if (count) {
    const rest = count[2].trim();
    const unitMatch = rest.match(/^(oz|g|grams?|mg|cup|cups|tbsp|tsp|can|cans|slice|slices|handful|pinch)\b/i);
    if (unitMatch) {
      const afterUnit = rest.slice(unitMatch[0].length).trim();
      return { quantity: Number(count[1]), unit: unitMatch[1].toLowerCase(), rest: afterUnit };
    }
    return { quantity: Number(count[1]), unit: null, rest };
  }

  const handful = trimmed.match(/^a handful of\s+(.*)$/i);
  if (handful) return { quantity: 1, unit: 'handful', rest: handful[1] };

  return { quantity: 1, unit: null, rest: trimmed };
}

function gramsFromQuantity(quantity: number, unit: string | null, foodHint: string): number {
  if (unit === 'oz') return Math.round(quantity * OZ_TO_G);
  if (unit === 'g' || unit === 'gram' || unit === 'grams') return Math.round(quantity);
  if (unit === 'mg') return Math.round(quantity / 1000);
  if (unit === 'cup' || unit === 'cups') return Math.round(quantity * 240);
  if (unit === 'tbsp') return Math.round(quantity * 15);
  if (unit === 'tsp') return Math.round(quantity * 5);
  if (unit === 'handful') return 30;
  if (unit === 'pinch') return 2;
  if (unit === 'can' || unit === 'cans') return Math.round(quantity * 142);

  const lower = foodHint.toLowerCase();
  for (const [key, grams] of Object.entries(COUNT_GRAMS)) {
    if (lower.includes(key)) return Math.round(quantity * grams);
  }

  if (unit === 'slice' || unit === 'slices') return Math.round(quantity * 30);
  return Math.round(quantity * 85);
}

function resolveQuery(text: string): { query: string; defaultGrams: number } {
  for (const hint of QUERY_HINTS) {
    if (hint.pattern.test(text)) {
      return { query: hint.query, defaultGrams: hint.defaultGrams ?? 85 };
    }
  }
  const cleaned = text
    .replace(/^~/, '')
    .replace(/\([^)]*\)/g, '')
    .replace(/\b(a|an|of|with|and|the|raw|cooked|sliced|diced|chopped|fresh|drained|warm|hot)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return { query: cleaned || text, defaultGrams: 85 };
}

/** Parse a recipe / log ingredient line into a USDA lookup query and portion in grams. */
export function parseIngredientLine(line: string): ParsedIngredient {
  const raw = line.trim();
  const withoutTilde = raw.replace(/^~/, '').trim();
  const { quantity, unit, rest } = parseLeadingQuantity(withoutTilde);
  const { query, defaultGrams } = resolveQuery(rest || withoutTilde);
  const portionGrams = gramsFromQuantity(quantity, unit, rest || withoutTilde) || defaultGrams;

  return {
    raw,
    query,
    portionGrams: Math.max(5, Math.min(portionGrams, 600)),
  };
}
