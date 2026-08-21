export type {
  CiteableAuthority,
  FoodSafetyEntry,
  FoodSafetyVerdict,
  InternalReferenceId,
  NutrientGuidance,
  ResourceRole,
  ResourceSource,
  ResourceTopic,
} from './types';

export {
  RESOURCE_CATALOG,
  getCiteableSources,
  getCiteableSourcesByTopic,
  getSourcesByTopic,
} from './catalog';

export {
  FOOD_SAFETY_ENTRIES,
  assessFoodSafety,
  formatFoodSafetyReply,
  type FoodSafetyLookupResult,
} from './food-safety';

export { NUTRIENT_GUIDANCE, getNutrientGuidance } from './nutrients';
export { DIET_GUIDANCE, HYDRATION_GUIDANCE, NAUSEA_GUIDANCE } from './guidance';
export { buildChatResourceContext } from './chat-context';
