import { mutation, query } from './_generated/server';
import { v } from 'convex/values';

const accessLevel = v.union(v.literal('hidden'), v.literal('view'), v.literal('edit'));

const accessValidator = v.object({
  meals: accessLevel,
  mealPlan: accessLevel,
  hydration: accessLevel,
  symptoms: accessLevel,
});

const mealLineValidator = v.object({
  id: v.string(),
  slotLabel: v.string(),
  title: v.string(),
  recipeId: v.optional(v.string()),
  loggedAt: v.optional(v.string()),
});

const snapshotValidator = v.object({
  firstName: v.string(),
  companionName: v.string(),
  relationshipLabel: v.string(),
  access: accessValidator,
  dateKey: v.string(),
  symptoms: v.array(
    v.object({
      id: v.string(),
      tag: v.optional(v.string()),
      label: v.string(),
      severity: v.string(),
      loggedAt: v.optional(v.string()),
      note: v.optional(v.string()),
    })
  ),
  meals: v.array(mealLineValidator),
  planItems: v.array(mealLineValidator),
  hydrationMl: v.number(),
  hydrationLabel: v.string(),
  hydrationLogs: v.optional(
    v.array(
      v.object({
        id: v.string(),
        ml: v.number(),
        loggedAt: v.string(),
        source: v.string(),
      })
    )
  ),
  weekOfPregnancy: v.optional(v.number()),
  trimester: v.optional(v.union(v.literal(1), v.literal(2), v.literal(3))),
  feeling: v.optional(
    v.union(v.literal('good'), v.literal('normal'), v.literal('off'), v.literal('rough'))
  ),
  capacityLevel: v.optional(
    v.union(v.literal('normal'), v.literal('low'), v.literal('nausea'), v.literal('good-enough'))
  ),
});

function normalizeCode(code: string): string {
  return code.replace(/\D/g, '').slice(0, 6);
}

function toPayload(row: {
  memberId: string;
  inviterProfileId: string;
  code: string;
  status: string;
  acceptedAt?: number;
  access: {
    meals: 'hidden' | 'view' | 'edit';
    mealPlan: 'hidden' | 'view' | 'edit';
    hydration: 'hidden' | 'view' | 'edit';
    symptoms: 'hidden' | 'view' | 'edit';
  };
  snapshot: {
    firstName: string;
    companionName: string;
    relationshipLabel: string;
    access: {
      meals: 'hidden' | 'view' | 'edit';
      mealPlan: 'hidden' | 'view' | 'edit';
      hydration: 'hidden' | 'view' | 'edit';
      symptoms: 'hidden' | 'view' | 'edit';
    };
    dateKey: string;
    symptoms: { id: string; tag?: string; label: string; severity: string }[];
    meals: { id: string; slotLabel: string; title: string }[];
    planItems: { id: string; slotLabel: string; title: string }[];
    hydrationMl: number;
    hydrationLabel: string;
    weekOfPregnancy?: number;
    trimester?: 1 | 2 | 3;
  };
}) {
  return {
    memberId: row.memberId,
    inviterProfileId: row.inviterProfileId,
    inviteCode: row.code,
    status: row.status,
    acceptedAt: row.acceptedAt,
    access: row.access,
    snapshot: row.snapshot,
  };
}

export const upsertInvite = mutation({
  args: {
    code: v.string(),
    memberId: v.string(),
    inviterProfileId: v.string(),
    access: accessValidator,
    snapshot: snapshotValidator,
  },
  handler: async (ctx, args) => {
    const code = normalizeCode(args.code);
    if (!/^\d{6}$/.test(code)) {
      throw new Error('Invite code must be 6 digits.');
    }

    const byMember = await ctx.db
      .query('supportInvites')
      .withIndex('by_member', (q) => q.eq('memberId', args.memberId))
      .first();

    const byCode = await ctx.db
      .query('supportInvites')
      .withIndex('by_code', (q) => q.eq('code', code))
      .first();

    if (byCode && byCode.memberId !== args.memberId) {
      throw new Error('That invite code is already in use.');
    }

    const fields = {
      code,
      memberId: args.memberId,
      inviterProfileId: args.inviterProfileId,
      access: args.access,
      snapshot: args.snapshot,
      updatedAt: Date.now(),
    };

    if (byMember) {
      if (byMember.inviterProfileId !== args.inviterProfileId) {
        throw new Error('This invite belongs to someone else.');
      }
      await ctx.db.patch(byMember._id, fields);
      return byMember._id;
    }

    return await ctx.db.insert('supportInvites', {
      ...fields,
      status: 'pending',
      createdAt: Date.now(),
    });
  },
});

export const acceptInvite = mutation({
  args: { code: v.string() },
  handler: async (ctx, { code }) => {
    const normalized = normalizeCode(code);
    if (!/^\d{6}$/.test(normalized)) return null;

    const row = await ctx.db
      .query('supportInvites')
      .withIndex('by_code', (q) => q.eq('code', normalized))
      .first();
    if (!row || row.status === 'revoked') return null;

    const acceptedAt = row.acceptedAt ?? Date.now();
    if (row.status !== 'accepted') {
      await ctx.db.patch(row._id, { status: 'accepted', acceptedAt, updatedAt: Date.now() });
    }

    return toPayload({ ...row, status: 'accepted', acceptedAt });
  },
});

export const getCompanionView = query({
  args: { code: v.string() },
  handler: async (ctx, { code }) => {
    const normalized = normalizeCode(code);
    if (!/^\d{6}$/.test(normalized)) return null;

    const row = await ctx.db
      .query('supportInvites')
      .withIndex('by_code', (q) => q.eq('code', normalized))
      .first();
    if (!row || row.status !== 'accepted') return null;
    return toPayload(row);
  },
});

export const listAcceptedForInviter = query({
  args: { inviterProfileId: v.string() },
  handler: async (ctx, { inviterProfileId }) => {
    const rows = await ctx.db
      .query('supportInvites')
      .withIndex('by_inviter', (q) => q.eq('inviterProfileId', inviterProfileId))
      .collect();
    return rows
      .filter((row) => row.status === 'accepted')
      .map((row) => ({
        memberId: row.memberId,
        inviteCode: row.code,
        acceptedAt: row.acceptedAt ? new Date(row.acceptedAt).toISOString() : undefined,
      }));
  },
});

export const revokeInvite = mutation({
  args: {
    memberId: v.string(),
    inviterProfileId: v.string(),
  },
  handler: async (ctx, { memberId, inviterProfileId }) => {
    const row = await ctx.db
      .query('supportInvites')
      .withIndex('by_member', (q) => q.eq('memberId', memberId))
      .first();
    if (!row || row.inviterProfileId !== inviterProfileId) return false;
    await ctx.db.patch(row._id, { status: 'revoked', updatedAt: Date.now() });
    return true;
  },
});
