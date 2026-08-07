import * as SecureStore from 'expo-secure-store';

const ONBOARDING_KEY = 'onboarding_complete';
const SECURE_PREFIX = 'pnai_';

export async function setSecureItem(key: string, value: string): Promise<void> {
  await SecureStore.setItemAsync(`${SECURE_PREFIX}${key}`, value);
}

export async function getSecureItem(key: string): Promise<string | null> {
  return SecureStore.getItemAsync(`${SECURE_PREFIX}${key}`);
}

export async function deleteSecureItem(key: string): Promise<void> {
  await SecureStore.deleteItemAsync(`${SECURE_PREFIX}${key}`);
}

export async function setOnboardingComplete(complete: boolean): Promise<void> {
  await setSecureItem(ONBOARDING_KEY, complete ? 'true' : 'false');
}

export async function isOnboardingComplete(): Promise<boolean> {
  const value = await getSecureItem(ONBOARDING_KEY);
  return value === 'true';
}
