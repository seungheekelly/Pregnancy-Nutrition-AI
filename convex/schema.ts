import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

/** Suggestion photos are generated once and reused; user profile data stays on-device. */
export default defineSchema({
  suggestionImages: defineTable({
    cacheKey: v.string(),
    storageId: v.id('_storage'),
    mimeType: v.string(),
    title: v.string(),
    createdAt: v.number(),
  }).index('by_cacheKey', ['cacheKey']),
});
