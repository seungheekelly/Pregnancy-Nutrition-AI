import { Platform } from 'react-native';

import { publishAccount, signInRemoteAccount } from '@/src/features/auth/remote';
import { isCompanionPath } from '@/src/features/support-circle/route';
import { clearCompanionSession, setCompanionInviteCode } from '@/src/features/support-circle/session';
import { deleteSecureItem, getSecureItem, isOnboardingComplete, setSecureItem } from '@/src/lib/storage/secure';

const EMAIL_KEY = 'account_email';
const PASSWORD_KEY = 'account_password';
const ROLE_KEY = 'account_role';
const REGISTRY_KEY = 'account_registry';
const COMPANION_EMAIL_KEY = 'companion_account_email';
const COMPANION_PASSWORD_KEY = 'companion_account_password';
const TAB_EMAIL_KEY = 'tab_email';
const TAB_ROLE_KEY = 'tab_role';
const SIGNED_OUT_KEY = 'tab_signed_out';

export type AccountRole = 'mom' | 'companion';

export const AMANDA_ACCOUNT = {
  email: 'amanda@gmail.com',
  password: 'amandatest',
  role: 'mom' as const,
};

interface StoredAccount {
  email: string;
  password: string;
  role: AccountRole;
  inviteCode?: string;
}

type AccountRegistry = Record<string, StoredAccount>;

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function tabGet(key: string): string | null {
  if (Platform.OS !== 'web') return null;
  try {
    return sessionStorage.getItem(`pnai_${key}`);
  } catch {
    return null;
  }
}

function tabSet(key: string, value: string): void {
  if (Platform.OS !== 'web') return;
  try {
    sessionStorage.setItem(`pnai_${key}`, value);
  } catch {
    // Ignore quota / private-mode failures; SecureStore still holds a fallback.
  }
}

function tabRemove(key: string): void {
  if (Platform.OS !== 'web') return;
  try {
    sessionStorage.removeItem(`pnai_${key}`);
  } catch {
    // Ignore private-mode failures.
  }
}

function parseRegistry(raw: string | null): AccountRegistry {
  if (!raw) return {};
  try {
    const value = JSON.parse(raw) as unknown;
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    return value as AccountRegistry;
  } catch {
    return {};
  }
}

async function getRegistry(): Promise<AccountRegistry> {
  return parseRegistry(await getSecureItem(REGISTRY_KEY));
}

async function setRegistry(registry: AccountRegistry): Promise<void> {
  await setSecureItem(REGISTRY_KEY, JSON.stringify(registry));
}

async function rememberAccount(account: StoredAccount): Promise<void> {
  const email = normalizeEmail(account.email);
  const registry = await getRegistry();
  registry[email] = { ...account, email };
  await setRegistry(registry);
}

async function setCurrentSession(account: StoredAccount): Promise<void> {
  tabRemove(SIGNED_OUT_KEY);
  const email = normalizeEmail(account.email);
  if (account.role === 'companion') {
    tabSet(TAB_EMAIL_KEY, email);
    tabSet(TAB_ROLE_KEY, 'companion');
    await setSecureItem(COMPANION_EMAIL_KEY, email);
    await setSecureItem(COMPANION_PASSWORD_KEY, account.password);
    if (account.inviteCode) {
      await setCompanionInviteCode(account.inviteCode);
    }
    return;
  }

  tabSet(TAB_EMAIL_KEY, email);
  tabSet(TAB_ROLE_KEY, 'mom');
  await setSecureItem(EMAIL_KEY, email);
  await setSecureItem(PASSWORD_KEY, account.password);
  await setSecureItem(ROLE_KEY, 'mom');
}

async function migrateLegacyAccount(): Promise<void> {
  const email = await getSecureItem(EMAIL_KEY);
  const password = await getSecureItem(PASSWORD_KEY);
  const roleValue = await getSecureItem(ROLE_KEY);
  const role = roleValue === 'companion' || roleValue === 'mom' ? roleValue : null;
  if (!email || !password || !role) return;
  await rememberAccount({ email: normalizeEmail(email), password, role });
}

export async function hasAccount(): Promise<boolean> {
  const registry = await getRegistry();
  if (Object.keys(registry).length > 0) return true;
  const email = await getSecureItem(EMAIL_KEY);
  const password = await getSecureItem(PASSWORD_KEY);
  return email !== null && password !== null;
}

export async function getAccountEmail(): Promise<string | null> {
  if (isCompanionPath()) {
    return (await getSecureItem(COMPANION_EMAIL_KEY)) ?? tabGet(TAB_EMAIL_KEY);
  }
  const tabEmail = tabGet(TAB_EMAIL_KEY);
  if (tabEmail) return tabEmail;
  return getSecureItem(EMAIL_KEY);
}

export async function getAccountRole(): Promise<AccountRole | null> {
  if (isCompanionPath()) return 'companion';
  const value = await getSecureItem(ROLE_KEY);
  if (value === 'mom') return 'mom';
  if (await isOnboardingComplete()) return 'mom';
  return null;
}

export async function createAccount(
  email: string,
  password: string,
  role: AccountRole = 'mom',
  inviteCode?: string
): Promise<void> {
  const account: StoredAccount = {
    email: normalizeEmail(email),
    password,
    role,
    inviteCode: role === 'companion' ? inviteCode : undefined,
  };
  await rememberAccount(account);
  await setCurrentSession(account);
  try {
    await publishAccount(account);
  } catch (error) {
    console.error('[auth] publishAccount failed:', error);
  }
}

export async function signOut(): Promise<void> {
  tabSet(SIGNED_OUT_KEY, '1');
  tabRemove(TAB_EMAIL_KEY);
  tabRemove(TAB_ROLE_KEY);

  if (isCompanionPath()) {
    await deleteSecureItem(COMPANION_EMAIL_KEY);
    await deleteSecureItem(COMPANION_PASSWORD_KEY);
    await clearCompanionSession();
    return;
  }

  await deleteSecureItem(EMAIL_KEY);
  await deleteSecureItem(PASSWORD_KEY);
  await deleteSecureItem(ROLE_KEY);
}

export async function signIn(email: string, password: string): Promise<AccountRole | null> {
  const normalized = normalizeEmail(email);
  const registry = await getRegistry();
  const local = registry[normalized];
  if (local && local.password === password) {
    await setCurrentSession(local);
    try {
      await publishAccount(local);
    } catch (error) {
      console.error('[auth] publishAccount failed:', error);
    }
    return local.role;
  }

  const remote = await signInRemoteAccount(normalized, password);
  if (!remote) return null;

  const account: StoredAccount = {
    email: remote.email,
    password,
    role: remote.role,
    inviteCode: remote.inviteCode,
  };
  await rememberAccount(account);
  await setCurrentSession(account);
  return account.role;
}

/** Keep Amanda's mom login, and reopen her session in this tab when her profile is on-device. */
export async function bootstrapAccounts(): Promise<void> {
  await migrateLegacyAccount();
  await rememberAccount(AMANDA_ACCOUNT);
  try {
    await publishAccount(AMANDA_ACCOUNT);
  } catch (error) {
    console.error('[auth] could not save Amanda account to Convex:', error);
  }

  if (tabGet(SIGNED_OUT_KEY) === '1') return;

  const tabAlreadyMom = tabGet(TAB_ROLE_KEY) === 'mom';
  if (tabAlreadyMom || isCompanionPath()) return;

  const onboarded = await isOnboardingComplete();
  if (!onboarded) return;

  await setCurrentSession(AMANDA_ACCOUNT);
}
