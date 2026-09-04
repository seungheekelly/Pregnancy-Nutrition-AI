import * as Clipboard from 'expo-clipboard';
import * as Linking from 'expo-linking';
import { Share } from 'react-native';

import { copy } from '@/src/constants/copy';
import {
  APP_DOWNLOAD_URL_FALLBACK,
  DEFAULT_FEATURE_ACCESS,
  SUPPORT_CIRCLE_FEATURES,
  SUPPORT_CIRCLE_RELATIONSHIPS,
} from '@/src/features/support-circle/constants';
import type {
  SupportCircleAccessLevel,
  SupportCircleFeatureAccess,
  SupportCircleFeatureId,
  SupportCircleMember,
  SupportCircleRelationship,
} from '@/src/types';

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function normalizeInviteCode(code: string): string {
  const digits = code.replace(/\D/g, '');
  if (digits.length >= 6) return digits.slice(0, 6);
  const compact = code.trim().toUpperCase();
  return compact;
}

export function isSixDigitInviteCode(code: string): boolean {
  return /^\d{6}$/.test(normalizeInviteCode(code));
}

export function generateInviteCode(existingCodes: string[] = []): string {
  const taken = new Set(existingCodes.map(normalizeInviteCode));
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const code = String(Math.floor(Math.random() * 1_000_000)).padStart(6, '0');
    if (!taken.has(code)) return code;
  }
  let next = Math.floor(Math.random() * 1_000_000);
  for (let i = 0; i < 1_000_000; i += 1) {
    const code = String(next).padStart(6, '0');
    if (!taken.has(code)) return code;
    next = (next + 1) % 1_000_000;
  }
  return String(Date.now() % 1_000_000).padStart(6, '0');
}

export function normalizeFeatureAccess(
  access?: Partial<SupportCircleFeatureAccess> & { feeling?: SupportCircleAccessLevel }
): SupportCircleFeatureAccess {
  return {
    meals: access?.meals ?? DEFAULT_FEATURE_ACCESS.meals,
    mealPlan: access?.mealPlan ?? DEFAULT_FEATURE_ACCESS.mealPlan,
    hydration: access?.hydration ?? DEFAULT_FEATURE_ACCESS.hydration,
    symptoms: access?.symptoms ?? access?.feeling ?? DEFAULT_FEATURE_ACCESS.symptoms,
  };
}

function normalizeRelationship(
  relationship: string,
  customRelationship?: string
): { relationship: SupportCircleRelationship; customRelationship?: string } {
  if (relationship === 'doula') {
    return { relationship: 'other', customRelationship: customRelationship?.trim() || 'Doula' };
  }
  if (
    relationship === 'partner' ||
    relationship === 'parent' ||
    relationship === 'sibling' ||
    relationship === 'friend' ||
    relationship === 'other'
  ) {
    return {
      relationship,
      customRelationship: relationship === 'other' ? customRelationship?.trim() || undefined : undefined,
    };
  }
  return { relationship: 'other', customRelationship: customRelationship?.trim() || undefined };
}

export function createSupportCircleMember(input: {
  name?: string;
  relationship: SupportCircleRelationship;
  customRelationship?: string;
  access?: Partial<SupportCircleFeatureAccess>;
  existingCodes?: string[];
}): SupportCircleMember {
  const name = input.name?.trim() ?? '';
  const relationship = normalizeRelationship(input.relationship, input.customRelationship);

  return {
    id: generateId(),
    name,
    ...relationship,
    inviteCode: generateInviteCode(input.existingCodes),
    invitedAt: new Date().toISOString(),
    status: 'pending',
    access: normalizeFeatureAccess(input.access),
  };
}

function inviteIdentityKey(
  member: Pick<SupportCircleMember, 'name' | 'relationship' | 'customRelationship'>
): string {
  const relationship = normalizeRelationship(member.relationship, member.customRelationship);
  return `${member.name.trim().toLowerCase()}|${relationship.relationship}|${(relationship.customRelationship ?? '').trim().toLowerCase()}`;
}

/** Reuse the same companion's existing invite instead of minting a new code. */
export function findReusableSupportInvite(
  members: SupportCircleMember[] | undefined,
  input: {
    name?: string;
    relationship: SupportCircleRelationship;
    customRelationship?: string;
  }
): SupportCircleMember | undefined {
  const key = inviteIdentityKey({
    name: input.name?.trim() ?? '',
    relationship: input.relationship,
    customRelationship: input.customRelationship,
  });
  const matches = getSupportCircleMembers(members)
    .filter((member) => inviteIdentityKey(member) === key)
    .sort((a, b) => a.invitedAt.localeCompare(b.invitedAt));
  return (
    matches.find((member) => isSixDigitInviteCode(member.inviteCode)) ?? matches[0]
  );
}

export function upsertSupportCircleInvite(
  members: SupportCircleMember[] | undefined,
  input: {
    name?: string;
    relationship: SupportCircleRelationship;
    customRelationship?: string;
    access?: Partial<SupportCircleFeatureAccess>;
  }
): { members: SupportCircleMember[]; member: SupportCircleMember } {
  const existing = getSupportCircleMembers(members);
  const reusable = findReusableSupportInvite(existing, input);
  if (reusable) {
    const inviteCode = isSixDigitInviteCode(reusable.inviteCode)
      ? normalizeInviteCode(reusable.inviteCode)
      : generateInviteCode(existing.map((item) => item.inviteCode));
    const member: SupportCircleMember = {
      ...reusable,
      name: input.name?.trim() ?? reusable.name,
      ...normalizeRelationship(input.relationship, input.customRelationship),
      inviteCode,
      access: normalizeFeatureAccess(input.access ?? reusable.access),
    };
    return {
      members: existing.map((item) => (item.id === reusable.id ? member : item)),
      member,
    };
  }

  const member = createSupportCircleMember({
    ...input,
    existingCodes: existing.map((item) => item.inviteCode),
  });
  return { members: [...existing, member], member };
}

export function getSupportCircleMembers(members?: SupportCircleMember[]): SupportCircleMember[] {
  return (members ?? []).map((member) => {
    const relationship = normalizeRelationship(member.relationship, member.customRelationship);
    return {
      ...member,
      ...relationship,
      status: member.status === 'accepted' ? 'accepted' : 'pending',
      access: normalizeFeatureAccess(
        member.access as Partial<SupportCircleFeatureAccess> & { feeling?: SupportCircleAccessLevel }
      ),
    };
  });
}

export function getAcceptedSupportCircleMembers(members?: SupportCircleMember[]): SupportCircleMember[] {
  return getSupportCircleMembers(members).filter((member) => member.status === 'accepted');
}

export function acceptSupportCircleInvite(
  members: SupportCircleMember[] | undefined,
  inviteCode: string
): SupportCircleMember[] {
  const normalized = normalizeInviteCode(inviteCode);
  const now = new Date().toISOString();
  return getSupportCircleMembers(members).map((member) =>
    normalizeInviteCode(member.inviteCode) === normalized && member.status !== 'accepted'
      ? { ...member, status: 'accepted' as const, acceptedAt: now }
      : member
  );
}

export function mergeAcceptedInviteCodes(
  members: SupportCircleMember[] | undefined,
  accepted: { memberId?: string; inviteCode: string; acceptedAt?: string }[]
): SupportCircleMember[] {
  const byId = new Set(accepted.map((item) => item.memberId).filter(Boolean));
  const byCode = new Set(accepted.map((item) => normalizeInviteCode(item.inviteCode)));
  const acceptedAtByCode = new Map(
    accepted.map((item) => [normalizeInviteCode(item.inviteCode), item.acceptedAt])
  );
  let changed = false;
  const next = getSupportCircleMembers(members).map((member) => {
    const matches = byId.has(member.id) || byCode.has(normalizeInviteCode(member.inviteCode));
    if (!matches || member.status === 'accepted') return member;
    changed = true;
    return {
      ...member,
      status: 'accepted' as const,
      acceptedAt: acceptedAtByCode.get(normalizeInviteCode(member.inviteCode)) ?? new Date().toISOString(),
    };
  });
  return changed ? next : getSupportCircleMembers(members);
}

export function relationshipLabel(member: Pick<SupportCircleMember, 'relationship' | 'customRelationship'>): string {
  if (member.relationship === 'other' && member.customRelationship) {
    return member.customRelationship;
  }
  return SUPPORT_CIRCLE_RELATIONSHIPS.find((item) => item.id === member.relationship)?.label ?? 'Support person';
}

export function getMemberDisplayName(member: SupportCircleMember): string {
  if (member.name.trim()) return member.name.trim();
  return relationshipLabel(member);
}

export function describeMemberAccess(member: SupportCircleMember): string {
  const access = normalizeFeatureAccess(member.access);
  const visible = SUPPORT_CIRCLE_FEATURES.filter((feature) => access[feature.id] !== 'hidden');
  const editable = visible.filter((feature) => access[feature.id] === 'edit');
  if (visible.length === 0) return 'Nothing shared yet';
  if (editable.length > 0) {
    return `${visible.length} visible · ${editable.length} editable`;
  }
  return `${visible.length} visible · view only`;
}

export function getFeatureAccess(member: Pick<SupportCircleMember, 'access'>, featureId: SupportCircleFeatureId): SupportCircleAccessLevel {
  return normalizeFeatureAccess(member.access)[featureId];
}

export function isFeatureVisible(member: Pick<SupportCircleMember, 'access'>, featureId: SupportCircleFeatureId): boolean {
  return getFeatureAccess(member, featureId) !== 'hidden';
}

export function isFeatureEditable(member: Pick<SupportCircleMember, 'access'>, featureId: SupportCircleFeatureId): boolean {
  return getFeatureAccess(member, featureId) === 'edit';
}

export function getAppDownloadUrl(): string {
  return process.env.EXPO_PUBLIC_APP_DOWNLOAD_URL?.trim() || APP_DOWNLOAD_URL_FALLBACK;
}

export function getCompanionInviteUrl(inviteCode: string): string {
  return Linking.createURL('/companion-join', { queryParams: { invite: inviteCode } });
}

export function buildInviteMessage(firstName: string, member: SupportCircleMember): {
  message: string;
  url: string;
  title: string;
} {
  const downloadUrl = getAppDownloadUrl();
  const who = firstName && firstName !== 'there' ? firstName : null;
  const relation = relationshipLabel(member).toLowerCase();
  const message = [
    `I'm inviting you to my ${copy.appName} support circle as my ${relation}.`,
    `Download ${copy.appName}:`,
    downloadUrl,
    'Then open the app as a companion and enter this 6-digit invite code:',
    member.inviteCode,
  ].join('\n\n');

  return {
    title: who ? `Join ${who}'s ${copy.appName} support circle` : `Join my ${copy.appName} support circle`,
    message,
    url: downloadUrl,
  };
}

export async function shareCompanionInvite(firstName: string, member: SupportCircleMember): Promise<'shared' | 'dismissed'> {
  const invite = buildInviteMessage(firstName, member);
  const result = await Share.share({
    title: invite.title,
    message: invite.message,
  });
  if (result.action === Share.dismissedAction) return 'dismissed';
  return 'shared';
}

export async function copyCompanionInviteLink(member: SupportCircleMember, firstName = ''): Promise<string> {
  const invite = buildInviteMessage(firstName, member);
  await Clipboard.setStringAsync(invite.message);
  return invite.message;
}

export function findMemberByInviteCode(
  members: SupportCircleMember[] | undefined,
  inviteCode: string | undefined
): SupportCircleMember | undefined {
  if (!inviteCode) return undefined;
  const normalized = normalizeInviteCode(inviteCode);
  return getSupportCircleMembers(members).find(
    (member) => normalizeInviteCode(member.inviteCode) === normalized
  );
}
