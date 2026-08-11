import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { MealLogCard } from '@/src/components/home/MealLogCard';
import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, radius, spacing } from '@/src/constants/design';
import { getTodayMealLogs } from '@/src/features/home/meal-insights';
import type { BioDigitalTwin } from '@/src/types';

interface LoggedMealsSectionProps {
  profile: BioDigitalTwin;
}

export function LoggedMealsSection({ profile }: LoggedMealsSectionProps) {
  const todayMeals = getTodayMealLogs(profile.mealLogs);

  return (
    <View style={styles.wrap}>
      <ThemedText variant="subtitle" style={styles.title}>
        Logged meals
      </ThemedText>

      {todayMeals.length === 0 ? (
        <Card variant="glass" style={styles.emptyCard}>
          <ThemedText variant="body" muted>
            Nothing logged yet today — snap a photo or describe what you ate whenever it works.
          </ThemedText>
          <Pressable
            onPress={() => router.push('/(tabs)/log')}
            style={({ pressed }) => [styles.logLink, pressed && styles.logLinkPressed]}
            accessibilityRole="button"
            accessibilityLabel="Go to log a meal"
          >
            <ThemedText variant="bodySmall" style={styles.logLinkText}>
              Log a meal →
            </ThemedText>
          </Pressable>
        </Card>
      ) : (
        <View style={styles.list}>
          {todayMeals.map((log) => (
            <MealLogCard key={log.id} log={log} />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  title: {
    letterSpacing: -0.2,
  },
  list: {
    gap: spacing.sm,
  },
  emptyCard: {
    gap: spacing.sm,
  },
  logLink: {
    alignSelf: 'flex-start',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  logLinkPressed: {
    opacity: 0.85,
  },
  logLinkText: {
    color: colors.accent,
    fontWeight: '500',
  },
});
