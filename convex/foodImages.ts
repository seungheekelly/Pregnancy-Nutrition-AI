import { v } from 'convex/values';

import { internalMutation, internalQuery, query } from './_generated/server';

export const getByCacheKey = query({
  args: { cacheKey: v.string() },
  handler: async (ctx, { cacheKey }) => {
    const row = await ctx.db
      .query('suggestionImages')
      .withIndex('by_cacheKey', (q) => q.eq('cacheKey', cacheKey))
      .unique();
    if (!row) return null;
    const url = await ctx.storage.getUrl(row.storageId);
    if (!url) return null;
    return { url, mimeType: row.mimeType };
  },
});

export const getRowByCacheKey = internalQuery({
  args: { cacheKey: v.string() },
  handler: async (ctx, { cacheKey }) => {
    return await ctx.db
      .query('suggestionImages')
      .withIndex('by_cacheKey', (q) => q.eq('cacheKey', cacheKey))
      .unique();
  },
});

export const save = internalMutation({
  args: {
    cacheKey: v.string(),
    storageId: v.id('_storage'),
    mimeType: v.string(),
    title: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query('suggestionImages')
      .withIndex('by_cacheKey', (q) => q.eq('cacheKey', args.cacheKey))
      .unique();

    if (existing) {
      const previousStorageId = existing.storageId;
      await ctx.db.patch(existing._id, {
        storageId: args.storageId,
        mimeType: args.mimeType,
        title: args.title,
        createdAt: Date.now(),
      });
      if (previousStorageId !== args.storageId) {
        await ctx.storage.delete(previousStorageId);
      }
      return existing._id;
    }

    return await ctx.db.insert('suggestionImages', {
      cacheKey: args.cacheKey,
      storageId: args.storageId,
      mimeType: args.mimeType,
      title: args.title,
      createdAt: Date.now(),
    });
  },
});
