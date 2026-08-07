import { query } from './_generated/server';

export const isGeminiConfigured = query({
  args: {},
  handler: async () => Boolean(process.env.GEMINI_API_KEY?.trim()),
});

/** Dev-friendly status for document scanning (key present + Convex reachable). */
export const scanStatus = query({
  args: {},
  handler: async () => ({
    geminiKeyConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    visionModel: process.env.GEMINI_VISION_MODEL?.trim() ?? null,
  }),
});
