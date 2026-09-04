import { mutation, query } from './_generated/server';
import { v } from 'convex/values';

const roleValidator = v.union(v.literal('mom'), v.literal('companion'));

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export const upsertAccount = mutation({
  args: {
    email: v.string(),
    password: v.string(),
    role: roleValidator,
    inviteCode: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const email = normalizeEmail(args.email);
    if (!email || !args.password) {
      throw new Error('Email and password are required.');
    }

    const existing = await ctx.db
      .query('accounts')
      .withIndex('by_email', (q) => q.eq('email', email))
      .unique();

    const fields = {
      email,
      password: args.password,
      role: args.role,
      inviteCode: args.inviteCode,
      updatedAt: Date.now(),
    };

    if (existing) {
      await ctx.db.patch(existing._id, fields);
      return existing._id;
    }

    return await ctx.db.insert('accounts', {
      ...fields,
      createdAt: Date.now(),
    });
  },
});

export const signInAccount = mutation({
  args: {
    email: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    const email = normalizeEmail(args.email);
    const row = await ctx.db
      .query('accounts')
      .withIndex('by_email', (q) => q.eq('email', email))
      .unique();
    if (!row || row.password !== args.password) return null;
    return {
      email: row.email,
      role: row.role,
      inviteCode: row.inviteCode,
    };
  },
});

export const getAccountRole = query({
  args: { email: v.string() },
  handler: async (ctx, { email }) => {
    const row = await ctx.db
      .query('accounts')
      .withIndex('by_email', (q) => q.eq('email', normalizeEmail(email)))
      .unique();
    if (!row) return null;
    return { email: row.email, role: row.role };
  },
});
