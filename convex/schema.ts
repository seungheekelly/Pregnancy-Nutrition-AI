import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

const accessLevel = v.union(v.literal('hidden'), v.literal('view'), v.literal('edit'));

const access = v.object({
  meals: accessLevel,
  mealPlan: accessLevel,
  hydration: accessLevel,
  symptoms: accessLevel,
});

const mealLine = v.object({
  id: v.string(),
  slotLabel: v.string(),
  title: v.string(),
  recipeId: v.optional(v.string()),
  loggedAt: v.optional(v.string()),
});

/** Companion invites only. Prescriptions and labs never leave the device. */
const companionSnapshot = v.object({
  firstName: v.string(),
  companionName: v.string(),
  relationshipLabel: v.string(),
  access,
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
  meals: v.array(mealLine),
  planItems: v.array(mealLine),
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

/** Suggestion photos are generated once and reused; user profile data stays on-device. */
export default defineSchema({
  suggestionImages: defineTable({
    cacheKey: v.string(),
    storageId: v.id('_storage'),
    mimeType: v.string(),
    title: v.string(),
    createdAt: v.number(),
  }).index('by_cacheKey', ['cacheKey']),

  supportInvites: defineTable({
    code: v.string(),
    memberId: v.string(),
    inviterProfileId: v.string(),
    access,
    snapshot: companionSnapshot,
    status: v.union(v.literal('pending'), v.literal('accepted'), v.literal('revoked')),
    createdAt: v.number(),
    updatedAt: v.number(),
    acceptedAt: v.optional(v.number()),
  })
    .index('by_code', ['code'])
    .index('by_inviter', ['inviterProfileId'])
    .index('by_member', ['memberId']),

  accounts: defineTable({
    email: v.string(),
    password: v.string(),
    role: v.union(v.literal('mom'), v.literal('companion')),
    inviteCode: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index('by_email', ['email']),
});
