'use node';

import { v } from 'convex/values';

import { action } from './_generated/server';
import {
  FDC_PREFERRED_DATA_TYPES,
  buildFdcUrl,
  getFdcApiKey,
  mapFdcNutrients,
  scaleMappedNutrients,
  type FdcDataType,
  type FdcFoodDetails,
  type FdcMappedNutrients,
  type FdcSearchFood,
} from './lib/fdc';

async function fdcFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  if (response.status === 429) {
    throw new Error('USDA FoodData Central rate limit exceeded. Try again in about an hour.');
  }
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`USDA FDC request failed (${response.status}): ${detail.slice(0, 240)}`);
  }
  return (await response.json()) as T;
}

export const searchFoods = action({
  args: {
    query: v.string(),
    pageSize: v.optional(v.number()),
    pageNumber: v.optional(v.number()),
    /** When true (default), prefer Foundation / SR Legacy / FNDDS over Branded. */
    preferGeneric: v.optional(v.boolean()),
  },
  handler: async (_ctx, args): Promise<{ totalHits: number; foods: FdcSearchFood[] }> => {
    const query = args.query.trim();
    if (!query) return { totalHits: 0, foods: [] };

    const preferGeneric = args.preferGeneric !== false;
    const pageSize = Math.min(Math.max(args.pageSize ?? 10, 1), 50);
    const pageNumber = Math.max(args.pageNumber ?? 1, 1);

    const body: Record<string, unknown> = {
      query,
      pageSize,
      pageNumber,
    };
    if (preferGeneric) {
      body.dataType = FDC_PREFERRED_DATA_TYPES;
    }

    const payload = await fdcFetch<{
      totalHits?: number;
      foods?: FdcSearchFood[];
    }>(buildFdcUrl('/foods/search'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    return {
      totalHits: payload.totalHits ?? 0,
      foods: (payload.foods ?? []).map((food) => ({
        fdcId: food.fdcId,
        description: food.description,
        dataType: food.dataType,
        brandOwner: food.brandOwner,
        foodCategory: food.foodCategory,
        score: food.score,
      })),
    };
  },
});

export const getFood = action({
  args: {
    fdcId: v.number(),
  },
  handler: async (_ctx, args): Promise<{
    food: FdcFoodDetails;
    nutrientsPer100g: FdcMappedNutrients;
  }> => {
    const food = await fdcFetch<FdcFoodDetails>(buildFdcUrl(`/food/${args.fdcId}`));
    return {
      food: {
        fdcId: food.fdcId,
        description: food.description,
        dataType: food.dataType,
        brandOwner: food.brandOwner,
        foodCategory: food.foodCategory,
        servingSize: food.servingSize,
        servingSizeUnit: food.servingSizeUnit,
        householdServingFullText: food.householdServingFullText,
        foodNutrients: food.foodNutrients,
      },
      nutrientsPer100g: mapFdcNutrients(food.foodNutrients),
    };
  },
});

export const getFoods = action({
  args: {
    fdcIds: v.array(v.number()),
  },
  handler: async (_ctx, args): Promise<
    Array<{
      food: FdcFoodDetails;
      nutrientsPer100g: FdcMappedNutrients;
    }>
  > => {
    const ids = [...new Set(args.fdcIds)].filter((id) => Number.isFinite(id)).slice(0, 20);
    if (ids.length === 0) return [];

    const foods = await fdcFetch<FdcFoodDetails[]>(buildFdcUrl('/foods'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fdcIds: ids }),
    });

    return foods.map((food) => ({
      food: {
        fdcId: food.fdcId,
        description: food.description,
        dataType: food.dataType,
        brandOwner: food.brandOwner,
        foodCategory: food.foodCategory,
        servingSize: food.servingSize,
        servingSizeUnit: food.servingSizeUnit,
        householdServingFullText: food.householdServingFullText,
        foodNutrients: food.foodNutrients,
      },
      nutrientsPer100g: mapFdcNutrients(food.foodNutrients),
    }));
  },
});

async function lookupSingleIngredient(
  query: string,
  portionGrams: number,
  dataTypes?: FdcDataType[]
): Promise<{
  match: FdcSearchFood | null;
  nutrientsForPortion: FdcMappedNutrients;
}> {
  const trimmed = query.trim();
  if (!trimmed) {
    return { match: null, nutrientsForPortion: {} };
  }

  const types = dataTypes && dataTypes.length > 0 ? dataTypes : FDC_PREFERRED_DATA_TYPES;
  const search = await fdcFetch<{ foods?: FdcSearchFood[] }>(buildFdcUrl('/foods/search'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: trimmed,
      pageSize: 5,
      pageNumber: 1,
      dataType: types,
    }),
  });

  const match = search.foods?.[0] ?? null;
  if (!match) {
    return { match: null, nutrientsForPortion: {} };
  }

  const food = await fdcFetch<FdcFoodDetails>(buildFdcUrl(`/food/${match.fdcId}`));
  const nutrientsPer100g = mapFdcNutrients(food.foodNutrients);
  const grams = Number.isFinite(portionGrams) && portionGrams > 0 ? portionGrams : 100;

  return {
    match: {
      fdcId: match.fdcId,
      description: food.description || match.description,
      dataType: food.dataType || match.dataType,
      brandOwner: food.brandOwner,
      foodCategory: food.foodCategory,
      score: match.score,
    },
    nutrientsForPortion: scaleMappedNutrients(nutrientsPer100g, grams),
  };
}

/**
 * Search → best match → nutrients, optionally scaled to a portion in grams.
 * Primary helper for meal logging / scan enrichment.
 */
export const lookupNutrition = action({
  args: {
    query: v.string(),
    portionGrams: v.optional(v.number()),
    dataTypes: v.optional(v.array(v.string())),
  },
  handler: async (_ctx, args): Promise<{
    match: FdcSearchFood | null;
    nutrientsPer100g: FdcMappedNutrients;
    nutrientsForPortion: FdcMappedNutrients;
    portionGrams: number | null;
    source: 'USDA FoodData Central';
  }> => {
    const query = args.query.trim();
    if (!query) {
      return {
        match: null,
        nutrientsPer100g: {},
        nutrientsForPortion: {},
        portionGrams: null,
        source: 'USDA FoodData Central',
      };
    }

    const dataType =
      args.dataTypes && args.dataTypes.length > 0
        ? (args.dataTypes as FdcDataType[])
        : FDC_PREFERRED_DATA_TYPES;

    const { match, nutrientsForPortion } = await lookupSingleIngredient(
      query,
      args.portionGrams ?? 100,
      dataType
    );

    if (!match) {
      return {
        match: null,
        nutrientsPer100g: {},
        nutrientsForPortion: {},
        portionGrams: args.portionGrams ?? null,
        source: 'USDA FoodData Central',
      };
    }

    const food = await fdcFetch<FdcFoodDetails>(buildFdcUrl(`/food/${match.fdcId}`));
    const nutrientsPer100g = mapFdcNutrients(food.foodNutrients);
    const portionGrams =
      typeof args.portionGrams === 'number' && args.portionGrams > 0 ? args.portionGrams : null;

    return {
      match,
      nutrientsPer100g,
      nutrientsForPortion,
      portionGrams,
      source: 'USDA FoodData Central',
    };
  },
});

/** Sum USDA nutrients across multiple ingredient lines (meal / recipe). */
export const lookupMealIngredients = action({
  args: {
    ingredients: v.array(
      v.object({
        query: v.string(),
        portionGrams: v.number(),
      })
    ),
  },
  handler: async (_ctx, args): Promise<{
    nutrients: FdcMappedNutrients;
    matches: Array<{ query: string; fdcId: number; description: string }>;
    source: 'USDA FoodData Central';
  }> => {
    if (!getFdcApiKey()) {
      return { nutrients: {}, matches: [], source: 'USDA FoodData Central' };
    }

    try {
      const aggregated: FdcMappedNutrients = {};
      const matches: Array<{ query: string; fdcId: number; description: string }> = [];

      for (const ingredient of args.ingredients.slice(0, 12)) {
        const { match, nutrientsForPortion } = await lookupSingleIngredient(
          ingredient.query,
          ingredient.portionGrams
        );
        if (match) {
          matches.push({
            query: ingredient.query,
            fdcId: match.fdcId,
            description: match.description,
          });
        }
        for (const [key, value] of Object.entries(nutrientsForPortion) as Array<
          [keyof FdcMappedNutrients, number]
        >) {
          if (typeof value !== 'number' || !Number.isFinite(value)) continue;
          aggregated[key] = Math.round(((aggregated[key] ?? 0) + value) * 100) / 100;
        }
      }

      return {
        nutrients: aggregated,
        matches,
        source: 'USDA FoodData Central',
      };
    } catch (error) {
      console.error('[fdc] lookupMealIngredients failed:', error);
      return { nutrients: {}, matches: [], source: 'USDA FoodData Central' };
    }
  },
});
