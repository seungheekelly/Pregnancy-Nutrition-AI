export {
  getRecommendationsForProfile,
  getCuratedMealsForProfile,
  getGroceryList,
  getRecommendationById,
  getOtherSuggestions,
  getWhyHelpsForRecommendation,
  mockRecommendations,
} from '@/src/features/recommendations/service';
export {
  buildSuggestionImagePrompt,
  getSuggestionMockup,
  suggestionImageCacheKey,
  useSuggestionImage,
} from '@/src/features/recommendations/food-image';
