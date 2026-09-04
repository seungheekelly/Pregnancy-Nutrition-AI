import AsyncStorage from '@react-native-async-storage/async-storage';

import { deleteSecureItem, getSecureItem, setSecureItem } from '@/src/lib/storage/secure';
import type { MealLog, MealPlanItem, SavedMeal, SupportCircleFeatureAccess } from '@/src/types';

import {
  emptyCompanionOverlay,
  type CompanionOverlay,
  type CompanionSnapshot,
} from '@/src/features/support-circle/snapshot';

const SESSION_KEY = 'companion_session';
const SESSION_STORAGE_KEY = 'pnai_companion_session';
const INVITE_CODE_KEY = 'companion_invite_code';

export interface CompanionSession {
  inviteCode: string;
  memberId: string;
  inviterProfileId: string;
  snapshot: CompanionSnapshot;
  access: SupportCircleFeatureAccess;
  overlay?: CompanionOverlay;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isAccess(value: unknown): value is SupportCircleFeatureAccess {
  if (!isRecord(value)) return false;
  const levels = ['hidden', 'view', 'edit'];
  return (
    levels.includes(String(value.meals)) &&
    levels.includes(String(value.mealPlan)) &&
    levels.includes(String(value.hydration)) &&
    levels.includes(String(value.symptoms))
  );
}

function parseOverlay(value: unknown): CompanionOverlay {
  if (!isRecord(value)) return emptyCompanionOverlay();
  const savedMeals = Array.isArray(value.savedMeals) ? (value.savedMeals as SavedMeal[]) : [];
  const mealPlans =
    isRecord(value.mealPlans) ? (value.mealPlans as Record<string, MealPlanItem[]>) : {};
  const removedPlanItemIds = Array.isArray(value.removedPlanItemIds)
    ? value.removedPlanItemIds.filter((id): id is string => typeof id === 'string')
    : [];
  const mealLogs = Array.isArray(value.mealLogs) ? (value.mealLogs as MealLog[]) : [];
  const removedMealLogIds = Array.isArray(value.removedMealLogIds)
    ? value.removedMealLogIds.filter((id): id is string => typeof id === 'string')
    : [];
  return { savedMeals, mealPlans, removedPlanItemIds, mealLogs, removedMealLogIds };
}

function parseSession(raw: string): CompanionSession | null {
  try {
    const value = JSON.parse(raw) as unknown;
    if (!isRecord(value)) return null;
    if (typeof value.inviteCode !== 'string' || typeof value.memberId !== 'string') return null;
    if (typeof value.inviterProfileId !== 'string' || !isRecord(value.snapshot)) return null;
    if (!isAccess(value.access) && !isAccess(value.snapshot.access)) return null;
    const snapshot = value.snapshot as unknown as CompanionSnapshot;
    const access = isAccess(value.access) ? value.access : snapshot.access;
    return {
      inviteCode: value.inviteCode,
      memberId: value.memberId,
      inviterProfileId: value.inviterProfileId,
      snapshot,
      access,
      overlay: parseOverlay(value.overlay),
    };
  } catch {
    return null;
  }
}

export async function getCompanionInviteCode(): Promise<string | null> {
  const stored = await getSecureItem(INVITE_CODE_KEY);
  if (stored && /^\d{6}$/.test(stored)) return stored;
  return null;
}

export async function setCompanionInviteCode(code: string): Promise<void> {
  const trimmed = code.replace(/\D/g, '').slice(0, 6);
  if (!/^\d{6}$/.test(trimmed)) return;
  await setSecureItem(INVITE_CODE_KEY, trimmed);
}

export async function getCompanionSession(): Promise<CompanionSession | null> {
  try {
    const fromAsync = await AsyncStorage.getItem(SESSION_STORAGE_KEY);
    const parsedAsync = fromAsync ? parseSession(fromAsync) : null;
    if (parsedAsync) {
      await setCompanionInviteCode(parsedAsync.inviteCode);
      return parsedAsync;
    }
  } catch {
    // Fall through to the legacy SecureStore copy.
  }

  const fromSecure = await getSecureItem(SESSION_KEY);
  const legacy = fromSecure ? parseSession(fromSecure) : null;
  if (!legacy) return null;

  await setCompanionSession(legacy);
  try {
    await deleteSecureItem(SESSION_KEY);
  } catch {
    // Keep the legacy copy if deleting it fails.
  }
  return legacy;
}

export async function setCompanionSession(session: CompanionSession): Promise<void> {
  await setCompanionInviteCode(session.inviteCode);
  await AsyncStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
}

export async function clearCompanionSession(): Promise<void> {
  await AsyncStorage.removeItem(SESSION_STORAGE_KEY);
  await deleteSecureItem(SESSION_KEY);
  await deleteSecureItem(INVITE_CODE_KEY);
}
