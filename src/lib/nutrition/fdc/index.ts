export type {
  FdcLookupResult,
  FdcMappedNutrientKey,
  FdcMappedNutrients,
  FdcSearchFood,
} from './types';
export {
  FDC_TO_APP_NUTRIENT,
  fdcMacrosFromNutrients,
  fdcNutrientsToAppTotals,
} from './types';
export {
  getUsdaFood,
  isUsdaFdcConfigured,
  lookupUsdaNutrition,
  searchUsdaFoods,
} from './client';

/** Suggested attribution for nutrition composition values from FDC. */
export const USDA_FDC_ATTRIBUTION =
  'Nutrient data: U.S. Department of Agriculture, Agricultural Research Service. FoodData Central. fdc.nal.usda.gov';
