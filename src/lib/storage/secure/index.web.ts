import AsyncStorage from '@react-native-async-storage/async-storage';

const ONBOARDING_KEY = 'onboarding_complete';
const SECURE_PREFIX = 'pnai_';

export async function setSecureItem(key: string, value: string): Promise<void> {
  await AsyncStorage.setItem(`${SECURE_PREFIX}${key}`, value);
}

export async function getSecureItem(key: string): Promise<string | null> {
  return AsyncStorage.getItem(`${SECURE_PREFIX}${key}`);
}

export async function deleteSecureItem(key: string): Promise<void> {
  await AsyncStorage.removeItem(`${SECURE_PREFIX}${key}`);
}

export async function setOnboardingComplete(complete: boolean): Promise<void> {
  await setSecureItem(ONBOARDING_KEY, complete ? 'true' : 'false');
}

export async function isOnboardingComplete(): Promise<boolean> {
  const value = await getSecureItem(ONBOARDING_KEY);
  return value === 'true';
}
