import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { ProgressiveDisclosure } from '@/src/components/layout/ProgressiveDisclosure';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { ProgressHint } from '@/src/components/ui/ProgressHint';
import { StateBadge } from '@/src/components/ui/StateBadge';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, spacing } from '@/src/constants/design';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import { getHomeState } from '@/src/lib/phase-engine';
import type { CapacityLevel } from '@/src/types';

const DEV_STATES: CapacityLevel[] = ['normal', 'low', 'nausea'];

export default function HomeScreen() {
  const profile = useBioTwinStore((s) => s.profile);
  const setCapacityLevel = useBioTwinStore((s) => s.setCapacityLevel);

  if (!profile) {
    return (
      <Screen>
        <ThemedText variant="body" muted>
          Complete onboarding to see your personalized home.
        </ThemedText>
      </Screen>
    );
  }

  const homeState = getHomeState(profile);

  return (
    <Screen>
      <View style={styles.header}>
        <ThemedText variant="caption" muted>
          Week {profile.weekOfPregnancy} · Trimester {profile.trimester}
        </ThemedText>
        <ThemedText variant="hero">Good {getGreeting()},</ThemedText>
        <StateBadge label={homeState.stateLabel} variant={homeState.isGoodEnoughMode ? 'gentle' : 'default'} />
      </View>

      {homeState.isGoodEnoughMode ? (
        <Card variant="muted" style={styles.goodEnough}>
          <ThemedText variant="subtitle">{copy.goodEnough.title}</ThemedText>
          <ThemedText variant="body">{copy.goodEnough.body}</ThemedText>
          <ThemedText variant="bodySmall" muted style={styles.affirmation}>
            {copy.goodEnough.affirmation}
          </ThemedText>
        </Card>
      ) : (
        <>
          <ProgressHint message={homeState.primaryHint} />

          {homeState.primaryRecommendation && (
            <Card
              variant="accent"
              style={styles.primaryRec}
              onPress={() => router.push(`/recipe/${homeState.primaryRecommendation!.id}`)}
            >
              <ThemedText variant="caption" muted>
                Suggested for you
              </ThemedText>
              <ThemedText variant="subtitle">{homeState.primaryRecommendation.title}</ThemedText>
              <ThemedText variant="bodySmall">{homeState.primaryRecommendation.description}</ThemedText>
              <ProgressiveDisclosure
                summary="Why this suggestion?"
                details={homeState.primaryRecommendation.plainLanguageWhy}
              />
            </Card>
          )}

          {homeState.secondaryRecommendations.map((rec) => (
            <Card key={rec.id} onPress={() => router.push(`/recipe/${rec.id}`)}>
              <ThemedText variant="body">{rec.title}</ThemedText>
              <ThemedText variant="bodySmall" muted>
                {rec.description}
              </ThemedText>
            </Card>
          ))}
        </>
      )}

      <View style={styles.quickLinks}>
        <Button title="Grocery list" variant="secondary" onPress={() => router.push('/grocery-list')} />
        <Button title="Settings" variant="ghost" onPress={() => router.push('/settings')} />
      </View>

      {__DEV__ && (
        <View style={styles.devSection}>
          <ThemedText variant="caption" muted>
            Preview adaptive states (dev only)
          </ThemedText>
          <View style={styles.devStates}>
            {DEV_STATES.map((state) => (
              <Pressable
                key={state}
                onPress={() => setCapacityLevel(state)}
                style={[styles.devChip, profile.capacityLevel === state && styles.devChipActive]}
              >
                <ThemedText variant="caption">{state}</ThemedText>
              </Pressable>
            ))}
          </View>
        </View>
      )}
    </Screen>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  goodEnough: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  affirmation: {
    marginTop: spacing.xs,
  },
  primaryRec: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  quickLinks: {
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  devSection: {
    marginTop: spacing.xl,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.sm,
  },
  devStates: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  devChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    backgroundColor: colors.surfaceMuted,
  },
  devChipActive: {
    backgroundColor: colors.accentLight,
  },
});
