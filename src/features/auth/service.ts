import { getSecureItem, setSecureItem } from '@/src/lib/storage/secure';

const EMAIL_KEY = 'account_email';
const PASSWORD_KEY = 'account_password';

export async function hasAccount(): Promise<boolean> {
  const email = await getSecureItem(EMAIL_KEY);
  const password = await getSecureItem(PASSWORD_KEY);
  return email !== null && password !== null;
}

export async function getAccountEmail(): Promise<string | null> {
  return getSecureItem(EMAIL_KEY);
}

export async function createAccount(email: string, password: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  await setSecureItem(EMAIL_KEY, normalized);
  await setSecureItem(PASSWORD_KEY, password);
}

export async function signIn(email: string, password: string): Promise<boolean> {
  const storedEmail = await getSecureItem(EMAIL_KEY);
  const storedPassword = await getSecureItem(PASSWORD_KEY);
  if (!storedEmail || !storedPassword) return false;
  return email.trim().toLowerCase() === storedEmail && password === storedPassword;
}
