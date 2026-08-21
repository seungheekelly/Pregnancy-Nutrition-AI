import { StyleSheet, View } from 'react-native';

import { DailyCheckInCard } from '@/src/components/home/DailyCheckInCard';
import { HomeHeroSection } from '@/src/components/home/HomeHeroSection';
import { MealPlannerCard } from '@/src/components/home/MealPlannerCard';
import { RecipesCard } from '@/src/components/home/RecipesCard';
import { SuggestionCard } from '@/src/components/home/SuggestionCard';
import { Screen } from '@/src/components/layout/Screen';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, spacing } from '@/src/constants/design';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import { withCurrentPregnancyTiming } from '@/src/features/bio-twin/pregnancy-timing';
import { getProfileFirstName, getTimeOfDayGreeting } from '@/src/features/home/greeting';
import { getHomeState } from '@/src/lib/phase-engine';

export default function HomeScreen() {
  const profile = useBioTwinStore((s) => s.profile);

  if (!profile) {
    return (
      <Screen backgroundColor={colors.surface}>
        <ThemedText variant="body" muted>
          Complete onboarding to see your personalized home.
        </ThemedText>
      </Screen>
    );
  }

  const effectiveProfile = withCurrentPregnancyTiming(profile);
  const homeState = getHomeState(effectiveProfile);
  const firstName = getProfileFirstName(effectiveProfile);

  return (
    <Screen padded={false} tabBarInset edgeToEdgeTop backgroundColor={colors.surface}>
      <View style={styles.content}>
        <HomeHeroSection
          greeting={`Good ${getTimeOfDayGreeting()}, ${firstName}`}
          weekOfPregnancy={effectiveProfile.weekOfPregnancy}
          trimester={effectiveProfile.trimester}
        />

        <DailyCheckInCard profile={effectiveProfile} />

        <View style={styles.section}>
          <MealPlannerCard profile={effectiveProfile} />

          <RecipesCard meals={homeState.curatedMeals} />

          {homeState.primaryRecommendation ? (
            <SuggestionCard
              recommendation={homeState.primaryRecommendation}
              label={homeState.primaryRecommendation.contextLabel ?? homeState.suggestionLabel}
              featured
            />
          ) : null}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.md,
    gap: spacing.md,
  },
  section: {
    gap: spacing.sm,
  },
});
