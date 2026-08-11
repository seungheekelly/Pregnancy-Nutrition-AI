import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { DailyCheckInCard } from '@/src/components/home/DailyCheckInCard';
import { LoggedMealsSection } from '@/src/components/home/LoggedMealsSection';
import { Screen } from '@/src/components/layout/Screen';
import { ProgressiveDisclosure } from '@/src/components/layout/ProgressiveDisclosure';
import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, palette, radius, spacing } from '@/src/constants/design';
import { getProfileFirstName, getTimeOfDayGreeting } from '@/src/features/home/greeting';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import { getHomeState } from '@/src/lib/phase-engine';

function ProfileAvatar({ name, onPress }: { name: string; onPress: () => void }) {
  const initial = name.charAt(0).toUpperCase();
  return (
    <Pressable onPress={onPress} style={styles.avatar} accessibilityRole="button" accessibilityLabel="Open profile">
      <ThemedText variant="body" style={styles.avatarText}>
        {initial}
      </ThemedText>
    </Pressable>
  );
}

export default function HomeScreen() {
  const profile = useBioTwinStore((s) => s.profile);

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
  const firstName = getProfileFirstName(profile);

  return (
    <Screen padded={false} tabBarInset gradientVariant="screenTop">
      <View style={styles.content}>
        <View style={styles.topRow}>
          <ProfileAvatar name={firstName} onPress={() => router.push('/(tabs)/profile')} />
          <View style={styles.topMeta}>
            <ThemedText variant="caption" muted>
              Week {profile.weekOfPregnancy} · Trimester {profile.trimester}
            </ThemedText>
            <ThemedText variant="caption" style={styles.modeLabel}>
              {homeState.isGoodEnoughMode ? 'Calm mode' : 'Full mode'}
            </ThemedText>
          </View>
        </View>

        <View style={styles.header}>
          <ThemedText variant="hero" style={styles.greeting}>
            Good {getTimeOfDayGreeting()},{'\n'}
            {firstName}
          </ThemedText>
        </View>

        <DailyCheckInCard profile={profile} />

        <LoggedMealsSection profile={profile} />

        {homeState.isGoodEnoughMode ? (
          <Card variant="muted" style={styles.section}>
            <ThemedText variant="subtitle">{copy.goodEnough.title}</ThemedText>
            <ThemedText variant="body">{copy.goodEnough.body}</ThemedText>
            <ThemedText variant="bodySmall" muted>
              {copy.goodEnough.affirmation}
            </ThemedText>
          </Card>
        ) : (
          <View style={styles.section}>
            {homeState.primaryRecommendation ? (
              <Card
                variant="glass"
                style={styles.recCard}
                onPress={() => router.push(`/recipe/${homeState.primaryRecommendation!.id}`)}
              >
                <ThemedText variant="caption" muted>
                  Suggested for you today
                </ThemedText>
                <ThemedText variant="subtitle">{homeState.primaryRecommendation.title}</ThemedText>
                <ThemedText variant="bodySmall" muted>
                  {homeState.primaryRecommendation.description}
                </ThemedText>
                <ProgressiveDisclosure
                  summary="Why this suggestion?"
                  details={homeState.primaryRecommendation.plainLanguageWhy}
                />
              </Card>
            ) : null}

            {homeState.secondaryRecommendations.map((rec) => (
              <Card key={rec.id} variant="glass" onPress={() => router.push(`/recipe/${rec.id}`)}>
                <ThemedText variant="body">{rec.title}</ThemedText>
                <ThemedText variant="bodySmall" muted>
                  {rec.description}
                </ThemedText>
              </Card>
            ))}
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.md,
    gap: spacing.lg,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: palette.taupe,
    fontWeight: '600',
  },
  topMeta: {
    alignItems: 'flex-end',
    gap: 2,
  },
  modeLabel: {
    color: palette.taupe,
    fontWeight: '500',
  },
  header: {
    gap: spacing.xs,
  },
  greeting: {
    letterSpacing: -0.8,
  },
  section: {
    gap: spacing.sm,
  },
  recCard: {
    gap: spacing.sm,
  },
});
