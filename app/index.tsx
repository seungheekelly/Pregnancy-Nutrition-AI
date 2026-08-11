import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Redirect } from 'expo-router';

import { useBioTwinStore } from '@/src/features/bio-twin/store';
import { isOnboardingComplete } from '@/src/lib/storage/secure';
import { colors } from '@/src/constants/design';

export default function Index() {
  const [ready, setReady] = useState(false);
  const [onboarded, setOnboarded] = useState(false);
  const isInitialized = useBioTwinStore((s) => s.isInitialized);
  const profile = useBioTwinStore((s) => s.profile);

  useEffect(() => {
    async function check() {
      try {
        const complete = await isOnboardingComplete();
        setOnboarded(complete || profile?.settings.onboardingComplete === true || Boolean(profile));
      } catch {
        setOnboarded(profile?.settings.onboardingComplete === true || Boolean(profile));
      } finally {
        setReady(true);
      }
    }
    if (isInitialized) check();
  }, [isInitialized, profile]);

  if (!isInitialized || !ready) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.accent} size="large" />
      </View>
    );
  }

  if (onboarded) {
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/(onboarding)/welcome" />;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
