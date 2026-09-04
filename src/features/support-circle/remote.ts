import type { BioDigitalTwin, SupportCircleMember } from '@/src/types';
import { getConvexHttpClient, isConvexConfigured } from '@/src/lib/convex/client';
import {
  acceptSupportCircleInvite,
  findMemberByInviteCode,
  getSupportCircleMembers,
  isSixDigitInviteCode,
  mergeAcceptedInviteCodes,
  normalizeInviteCode,
} from '@/src/features/support-circle/service';
import {
  getCompanionInviteCode,
  getCompanionSession,
  setCompanionSession,
  type CompanionSession,
} from '@/src/features/support-circle/session';
import { buildCompanionSnapshot, type CompanionSnapshot } from '@/src/features/support-circle/snapshot';

async function convexApi() {
  const convex = getConvexHttpClient();
  if (!convex || !isConvexConfigured()) return null;
  const { api } = await import('@/convex/_generated/api');
  return { convex, api };
}

function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim()) return error.message;
  return fallback;
}

function publishedMealLine(item: CompanionSnapshot['meals'][number]) {
  return {
    id: item.id,
    slotLabel: item.slotLabel,
    title: item.title,
    ...(item.recipeId ? { recipeId: item.recipeId } : {}),
    ...(item.loggedAt ? { loggedAt: item.loggedAt } : {}),
  };
}

function publishedSnapshot(snapshot: CompanionSnapshot) {
  return {
    firstName: snapshot.firstName,
    companionName: snapshot.companionName,
    relationshipLabel: snapshot.relationshipLabel,
    access: snapshot.access,
    dateKey: snapshot.dateKey,
    symptoms: snapshot.symptoms.map((entry) => ({
      id: entry.id,
      label: entry.label,
      severity: entry.severity,
      ...(entry.tag ? { tag: entry.tag } : {}),
      ...(entry.loggedAt ? { loggedAt: entry.loggedAt } : {}),
      ...(entry.note ? { note: entry.note } : {}),
    })),
    meals: snapshot.meals.map(publishedMealLine),
    planItems: snapshot.planItems.map(publishedMealLine),
    hydrationMl: snapshot.hydrationMl,
    hydrationLabel: snapshot.hydrationLabel,
    hydrationLogs: (snapshot.hydrationLogs ?? []).map((entry) => ({
      id: entry.id,
      ml: entry.ml,
      loggedAt: entry.loggedAt,
      source: entry.source,
    })),
    weekOfPregnancy: snapshot.weekOfPregnancy,
    trimester: snapshot.trimester,
    feeling: snapshot.feeling,
    capacityLevel: snapshot.capacityLevel,
  };
}

export async function publishSupportInvite(
  profile: BioDigitalTwin,
  member: SupportCircleMember
): Promise<void> {
  if (!isSixDigitInviteCode(member.inviteCode)) return;
  const client = await convexApi();
  if (!client) {
    if (isConvexConfigured()) {
      throw new Error('Could not reach Convex to share this invite.');
    }
    return;
  }
  const snapshot = buildCompanionSnapshot(profile, member);
  await client.convex.mutation(client.api.supportInvites.upsertInvite, {
    code: member.inviteCode,
    memberId: member.id,
    inviterProfileId: profile.id,
    access: snapshot.access,
    snapshot: publishedSnapshot(snapshot),
  });
}

export async function publishAllSupportInvites(profile: BioDigitalTwin): Promise<void> {
  const members = getSupportCircleMembers(profile.settings.supportCircle);
  for (const member of members) {
    try {
      await publishSupportInvite(profile, member);
    } catch (error) {
      console.error('[support-circle] publish invite failed:', member.inviteCode, error);
    }
  }
}

export async function revokeSupportInvite(
  profileId: string,
  memberId: string
): Promise<void> {
  const client = await convexApi();
  if (!client) return;
  await client.convex.mutation(client.api.supportInvites.revokeInvite, {
    memberId,
    inviterProfileId: profileId,
  });
}

export async function syncAcceptedSupportInvites(
  profile: BioDigitalTwin
): Promise<SupportCircleMember[] | null> {
  const client = await convexApi();
  if (!client) return null;
  const accepted = await client.convex.query(client.api.supportInvites.listAcceptedForInviter, {
    inviterProfileId: profile.id,
  });
  const merged = mergeAcceptedInviteCodes(profile.settings.supportCircle, accepted);
  const current = getSupportCircleMembers(profile.settings.supportCircle);
  const changed =
    merged.length !== current.length ||
    merged.some((member, index) => member.status !== current[index]?.status);
  return changed ? merged : null;
}

export type RedeemInviteResult =
  | { ok: true; session: CompanionSession; localMember?: SupportCircleMember }
  | { ok: false; message: string };

export async function redeemCompanionInvite(
  code: string,
  profile: BioDigitalTwin | null,
  updateLocalMembers?: (members: SupportCircleMember[]) => Promise<void>
): Promise<RedeemInviteResult> {
  const inviteCode = normalizeInviteCode(code);
  if (!/^\d{6}$/.test(inviteCode)) {
    return { ok: false, message: 'Enter the 6-digit code from your invite.' };
  }

  const client = await convexApi();
  if (client) {
    try {
      const payload = await client.convex.mutation(client.api.supportInvites.acceptInvite, {
        code: inviteCode,
      });
      if (payload) {
        const session: CompanionSession = {
          inviteCode: payload.inviteCode,
          memberId: payload.memberId,
          inviterProfileId: payload.inviterProfileId,
          snapshot: payload.snapshot as CompanionSnapshot,
          access: payload.access,
        };
        await setCompanionSession(session);
        if (profile && updateLocalMembers) {
          const local = findMemberByInviteCode(profile.settings.supportCircle, inviteCode);
          if (local) {
            await updateLocalMembers(acceptSupportCircleInvite(profile.settings.supportCircle, inviteCode));
          }
        }
        return { ok: true, session };
      }
    } catch (error) {
      console.error('[support-circle] acceptInvite failed:', error);
      return {
        ok: false,
        message: errorMessage(error, 'Could not check this invite code. Try again in a moment.'),
      };
    }
  }

  if (profile) {
    const member = findMemberByInviteCode(profile.settings.supportCircle, inviteCode);
    if (member) {
      if (updateLocalMembers) {
        await updateLocalMembers(acceptSupportCircleInvite(profile.settings.supportCircle, inviteCode));
      }
      const snapshot = buildCompanionSnapshot(profile, { ...member, status: 'accepted' });
      const session: CompanionSession = {
        inviteCode,
        memberId: member.id,
        inviterProfileId: profile.id,
        snapshot,
        access: snapshot.access,
      };
      await setCompanionSession(session);
      try {
        await publishSupportInvite(profile, { ...member, status: 'accepted' });
      } catch (error) {
        console.error('[support-circle] publish after local redeem failed:', error);
      }
      return { ok: true, session, localMember: member };
    }
  }

  if (!isConvexConfigured()) {
    return {
      ok: false,
      message:
        'This code was not found on this phone. Ask her to send a new invite, and make sure you have a connection so the code can be checked.',
    };
  }

  return {
    ok: false,
    message: 'That code was not found. Ask her to open Support Circle and send the invite again.',
  };
}

export async function fetchCompanionSession(inviteCode: string): Promise<CompanionSession | null> {
  const client = await convexApi();
  if (!client) return null;
  try {
    const payload = await client.convex.query(client.api.supportInvites.getCompanionView, {
      code: inviteCode,
    });
    if (!payload?.snapshot) return null;
    return {
      inviteCode: payload.inviteCode,
      memberId: payload.memberId,
      inviterProfileId: payload.inviterProfileId,
      snapshot: payload.snapshot as CompanionSnapshot,
      access: payload.access ?? (payload.snapshot as CompanionSnapshot).access,
    };
  } catch (error) {
    console.error('[support-circle] fetchCompanionSession failed:', error);
    return null;
  }
}

export async function restoreCompanionSession(): Promise<CompanionSession | null> {
  const existing = await getCompanionSession();
  if (existing) return existing;

  const code = await getCompanionInviteCode();
  if (!code) return null;

  const fetched = await fetchCompanionSession(code);
  if (fetched) {
    await setCompanionSession(fetched);
    return fetched;
  }

  const redeemed = await redeemCompanionInvite(code, null);
  return redeemed.ok ? redeemed.session : null;
}

export async function refreshCompanionSnapshot(inviteCode: string): Promise<CompanionSnapshot | null> {
  const session = await fetchCompanionSession(inviteCode);
  return session?.snapshot ?? null;
}
