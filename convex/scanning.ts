import { query } from './_generated/server';
import { getFdcApiKey } from './lib/fdc';

export const isGeminiConfigured = query({
  args: {},
  handler: async () => Boolean(process.env.GEMINI_API_KEY?.trim()),
});

export const isUsdaFdcConfigured = query({
  args: {},
  handler: async () => Boolean(getFdcApiKey()),
});

/** Dev-friendly status for document scanning + nutrition data APIs. */
export const scanStatus = query({
  args: {},
  handler: async () => ({
    geminiKeyConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    usdaFdcKeyConfigured: Boolean(getFdcApiKey()),
    mealIngredientLookupSupported: Boolean(getFdcApiKey()),
    visionModel: process.env.GEMINI_VISION_MODEL?.trim() ?? null,
    imageModel: process.env.GEMINI_IMAGE_MODEL?.trim() ?? 'gemini-3.1-flash-image',
  }),
});
