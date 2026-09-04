import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { DailyCheckInCard } from '@/src/components/home/DailyCheckInCard';
import { HomeHeroSection } from '@/src/components/home/HomeHeroSection';
import { MealPlannerCard } from '@/src/components/home/MealPlannerCard';
import { RecipesCard } from '@/src/components/home/RecipesCard';
import { SuggestionCard } from '@/src/components/home/SuggestionCard';
import { Screen } from '@/src/components/layout/Screen';
import { RouteLink } from '@/src/components/ui/RouteLink';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, spacing } from '@/src/constants/design';
import { withCurrentPregnancyTiming } from '@/src/features/bio-twin/pregnancy-timing';
import { getCompanionViewGreeting, getProfileFirstName, getTimeOfDayGreeting } from '@/src/features/home/greeting';
import { useCompanionAccess, useDashboardProfile } from '@/src/features/support-circle/mode';
import { getDashboardMealSuggestion } from '@/src/features/recommendations/service';
import { getHomeState } from '@/src/lib/phase-engine';

export default function HomeScreen() {
  const { ready, active, companionName } = useCompanionAccess();
  const profile = useDashboardProfile();

  if (!ready) {
    return (
      <Screen backgroundColor={colors.surface}>
        <View style={styles.loading}>
          <ActivityIndicator color={colors.accent} size="large" />
        </View>
      </Screen>
    );
  }

  if (!profile) {
    return (
      <Screen backgroundColor={colors.surface}>
        <ThemedText variant="body" muted>
          {active
            ? 'Could not load her dashboard. Sign in again with your companion invite code.'
            : 'Complete onboarding to see your personalized home.'}
        </ThemedText>
        <RouteLink href="/style-guide-glass" style={styles.styleGuideLink} textStyle={styles.styleGuideLinkText}>
          Style guide
        </RouteLink>
      </Screen>
    );
  }

  const effectiveProfile = withCurrentPregnancyTiming(profile);
  const homeState = getHomeState(effectiveProfile);
  const mealSuggestion = getDashboardMealSuggestion(effectiveProfile);
  const firstName = getProfileFirstName(effectiveProfile);
  const greeting = active
    ? getCompanionViewGreeting(firstName, companionName)
    : `Good ${getTimeOfDayGreeting()}, ${firstName}`;

  return (
    <Screen padded={false} tabBarInset edgeToEdgeTop backgroundColor={colors.surface}>
      <View style={styles.content}>
        <HomeHeroSection
          greeting={greeting}
          weekOfPregnancy={effectiveProfile.weekOfPregnancy}
          trimester={effectiveProfile.trimester}
          companion={active}
        />

        <DailyCheckInCard profile={effectiveProfile} />

        <View style={styles.section}>
          <MealPlannerCard />

          <RecipesCard />

          {mealSuggestion ? (
            <SuggestionCard
              recommendation={mealSuggestion}
              label={mealSuggestion.contextLabel ?? homeState.suggestionLabel}
              featured
            />
          ) : null}
        </View>

        <RouteLink href="/style-guide-glass" style={styles.styleGuideLink} textStyle={styles.styleGuideLinkText}>
          Style guide
        </RouteLink>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.md,
    gap: spacing.md,
    backgroundColor: colors.surface,
  },
  section: {
    gap: spacing.md,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
  },
  styleGuideLink: {
    alignSelf: 'center',
    paddingVertical: spacing.md,
  },
  styleGuideLinkText: {
    color: colors.textMuted,
  },
});
