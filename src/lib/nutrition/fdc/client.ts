import { getConvexClient, isConvexConfigured } from '@/src/lib/convex/client';
import type { FdcLookupResult, FdcMappedNutrients, FdcSearchFood } from './types';

async function getApi() {
  const { api } = await import('@/convex/_generated/api');
  return api;
}

export async function isUsdaFdcConfigured(): Promise<boolean> {
  if (!isConvexConfigured()) return false;
  const convex = getConvexClient();
  if (!convex) return false;
  try {
    const api = await getApi();
    return await convex.query(api.scanning.isUsdaFdcConfigured, {});
  } catch (error) {
    console.error('[fdc] isConfigured failed:', error);
    return false;
  }
}

export async function searchUsdaFoods(input: {
  query: string;
  pageSize?: number;
  pageNumber?: number;
  preferGeneric?: boolean;
}): Promise<{ totalHits: number; foods: FdcSearchFood[] }> {
  const convex = getConvexClient();
  if (!convex) throw new Error('Convex is not configured.');
  const api = await getApi();
  return await convex.action(api.foodData.searchFoods, input);
}

export async function getUsdaFood(fdcId: number): Promise<{
  food: FdcSearchFood & {
    servingSize?: number;
    servingSizeUnit?: string;
    householdServingFullText?: string;
  };
  nutrientsPer100g: FdcMappedNutrients;
}> {
  const convex = getConvexClient();
  if (!convex) throw new Error('Convex is not configured.');
  const api = await getApi();
  return await convex.action(api.foodData.getFood, { fdcId });
}

/** Search + nutrient lookup for meal logging / scan enrichment. */
export async function lookupUsdaNutrition(input: {
  query: string;
  portionGrams?: number;
  dataTypes?: string[];
}): Promise<FdcLookupResult> {
  const convex = getConvexClient();
  if (!convex) throw new Error('Convex is not configured.');
  const api = await getApi();
  return await convex.action(api.foodData.lookupNutrition, input);
}
