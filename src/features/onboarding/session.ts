import { useBioTwinStore } from '@/src/features/bio-twin/store';
import { useOnboardingStore } from '@/src/features/onboarding/store';
import { resetDatabase } from '@/src/lib/storage/database';
import { setOnboardingComplete } from '@/src/lib/storage/secure';

/** Wipe in-memory draft, saved profile, and onboarding flags for a new local account. */
export async function startFreshOnboardingSession(): Promise<void> {
  useOnboardingStore.getState().reset();
  await resetDatabase();
  await setOnboardingComplete(false);
  useBioTwinStore.setState({ profile: null, error: null });
}
