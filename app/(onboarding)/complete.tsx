import { useState } from 'react';
import { router } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { OnboardingHeader } from '@/src/components/onboarding/OnboardingHeader';
import { onboardingFieldStyles } from '@/src/components/onboarding/onboarding-styles';
import { Screen } from '@/src/components/layout/Screen';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, spacing } from '@/src/constants/design';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import { useOnboardingStore } from '@/src/features/onboarding/store';

export default function CompleteScreen() {
  const [saving, setSaving] = useState(false);
  const completeOnboarding = useBioTwinStore((s) => s.completeOnboarding);
  const toProfileInput = useOnboardingStore((s) => s.toProfileInput);
  const reset = useOnboardingStore((s) => s.reset);

  const handleComplete = async () => {
    setSaving(true);
    try {
      await completeOnboarding(toProfileInput());
      reset();
      router.replace('/(tabs)');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <View style={onboardingFieldStyles.content}>
        <ThemedText variant="caption" muted style={styles.step}>
          All done
        </ThemedText>
        <OnboardingHeader
          title="You're all set"
          subtitle="Your personal nutrition profile is saved on this device. We'll adapt suggestions as your pregnancy progresses."
        />
        <Card variant="accent" style={styles.card}>
          <ThemedText variant="subtitle">{copy.appName} is ready</ThemedText>
          <ThemedText variant="bodySmall">
            No counting, no streaks, no guilt — just gentle guidance when you need it.
          </ThemedText>
        </Card>

        <View style={onboardingFieldStyles.actions}>
          {saving ? (
            <ActivityIndicator color={colors.accent} />
          ) : (
            <Button title="Go to home" variant="cta" size="lg" style={onboardingFieldStyles.cta} onPress={handleComplete} />
          )}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  step: {
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    fontWeight: '500',
  },
  card: {
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
});
