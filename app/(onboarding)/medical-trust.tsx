import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { OnboardingHeader } from '@/src/components/onboarding/OnboardingHeader';
import { OnboardingStep } from '@/src/components/onboarding/OnboardingStep';
import { TrustPointRow } from '@/src/components/onboarding/TrustPointRow';
import { Screen } from '@/src/components/layout/Screen';
import { Button } from '@/src/components/ui/Button';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, radius, spacing } from '@/src/constants/design';

export default function MedicalTrustScreen() {
  return (
    <Screen>
      <View style={styles.content}>
        <OnboardingStep step={2} />

        <View style={styles.heroVisual}>
          <View style={styles.heroRingOuter}>
            <View style={styles.heroRingInner}>
              <ThemedText variant="title" style={styles.heroIcon}>
                🔐
              </ThemedText>
            </View>
          </View>
        </View>

        <OnboardingHeader title={copy.onboarding.trustTitle} subtitle={copy.onboarding.trustTagline} align="center" />

        <View style={styles.pointsCard}>
          {copy.onboarding.trustPoints.map((point, index) => (
            <View key={point.title}>
              <TrustPointRow
                icon={point.icon}
                title={point.title}
                body={point.body}
                tint={point.tint}
              />
              {index < copy.onboarding.trustPoints.length - 1 ? <View style={styles.divider} /> : null}
            </View>
          ))}
        </View>

        <View style={styles.actions}>
          <Button
            title={copy.onboarding.trustCta}
            variant="cta"
            size="lg"
            style={styles.cta}
            onPress={() => router.push('/(onboarding)/scan-documents')}
          />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    gap: spacing.lg,
    paddingTop: spacing.md,
  },
  heroVisual: {
    alignItems: 'center',
    paddingTop: spacing.sm,
  },
  heroRingOuter: {
    width: 112,
    height: 112,
    borderRadius: radius.full,
    backgroundColor: colors.warmLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroRingInner: {
    width: 80,
    height: 80,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 2,
  },
  heroIcon: {
    fontSize: 36,
    lineHeight: 42,
  },
  pointsCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 1,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: 48 + spacing.md,
  },
  actions: {
    marginTop: 'auto',
    paddingBottom: spacing.lg,
  },
  cta: {
    alignSelf: 'stretch',
  },
});
