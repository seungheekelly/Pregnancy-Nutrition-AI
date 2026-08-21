import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { LogMealOptionsSheet } from '@/src/components/meals/LogMealOptionsSheet';
import { ManualMealLogSheet } from '@/src/components/meals/ManualMealLogSheet';
import { MealEntryCard } from '@/src/components/meals/MealEntryCard';
import { MealsSectionHeading } from '@/src/components/meals/MealsSectionHeading';
import { MealLogDatePicker } from '@/src/components/meals/MealLogDatePicker';
import { NutrientsTodayCard } from '@/src/components/meals/NutrientsTodayCard';
import { YesterdayShortfallSuggestions } from '@/src/components/meals/YesterdayShortfallSuggestions';
import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, fonts, radius, spacing } from '@/src/constants/design';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import { withCurrentPregnancyTiming } from '@/src/features/bio-twin/pregnancy-timing';
import { useCameraNavStore } from '@/src/features/meals/camera-nav';
import {
    buildDayMealEntries,
    countMealsAndSnacks,
    isSameDay,
} from '@/src/features/meals/day-log';
import {
    aggregateDayTotals,
    buildYesterdayShortfallSuggestions,
} from '@/src/features/meals/nutrient-analysis';
import { getPersonalizedIntakeTargets } from '@/src/features/meals/personalized-targets';
import { buildManualMealLogPayload, type ManualMealLogDraft } from '@/src/features/meals/manual-meal-log';

export default function MealsScreen() {
  const profile = useBioTwinStore((s) => s.profile);
  const effectiveProfile = useMemo(
    () => (profile ? withCurrentPregnancyTiming(profile) : null),
    [profile]
  );
  const addMealLog = useBioTwinStore((s) => s.addMealLog);
  const updateMealLog = useBioTwinStore((s) => s.updateMealLog);
  const deleteMealLog = useBioTwinStore((s) => s.deleteMealLog);
  const setReturnTab = useCameraNavStore((s) => s.setReturnTab);
  const lastLoggedMealId = useCameraNavStore((s) => s.lastLoggedMealId);
  const setLastLoggedMealId = useCameraNavStore((s) => s.setLastLoggedMealId);
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [logOptionsOpen, setLogOptionsOpen] = useState(false);
  const [manualLogOpen, setManualLogOpen] = useState(false);

  useEffect(() => {
    if (!lastLoggedMealId || !profile) return;
    const logged = profile.mealLogs.find((meal) => meal.id === lastLoggedMealId);
    if (!logged) return;
    setSelectedDate(new Date(logged.loggedAt));
  }, [lastLoggedMealId, profile]);

  const mealCountsByDate = useMemo(() => {
    if (!profile) return {};
    const counts: Record<string, number> = {};
    for (const log of profile.mealLogs) {
      const key = log.loggedAt.slice(0, 10);
      counts[key] = (counts[key] ?? 0) + 1;
    }
    return counts;
  }, [profile]);

  const entries = useMemo(
    () =>
      effectiveProfile
        ? buildDayMealEntries(effectiveProfile.mealLogs, selectedDate, effectiveProfile.trimester)
        : [],
    [effectiveProfile, selectedDate]
  );

  const { mealCount, snackCount } = useMemo(() => countMealsAndSnacks(entries), [entries]);

  const dayTotals = useMemo(() => aggregateDayTotals(entries), [entries]);

  const intakeTargets = useMemo(
    () => (effectiveProfile ? getPersonalizedIntakeTargets(effectiveProfile) : null),
    [effectiveProfile]
  );

  const yesterdaySuggestions = useMemo(
    () =>
      effectiveProfile && isSameDay(selectedDate, new Date())
        ? buildYesterdayShortfallSuggestions(effectiveProfile.mealLogs, effectiveProfile.trimester)
        : null,
    [effectiveProfile, selectedDate]
  );

  const isToday = isSameDay(selectedDate, new Date());

  const openLogOptions = () => setLogOptionsOpen(true);

  const handleScanFood = () => {
    setLogOptionsOpen(false);
    setReturnTab('meals');
    router.push('/(tabs)/log');
  };

  const handleOpenManualLog = () => {
    setLogOptionsOpen(false);
    setManualLogOpen(true);
  };

  const handleSaveManualLog = async (draft: ManualMealLogDraft) => {
    const payload = buildManualMealLogPayload(draft, selectedDate);
    const mealId = await addMealLog(payload);
    if (mealId) {
      setLastLoggedMealId(mealId);
      setSelectedDate(new Date(payload.loggedAt));
    }
    setManualLogOpen(false);
  };

  if (!profile || !intakeTargets) {
    return (
      <Screen>
        <ThemedText variant="body" muted>
          Complete onboarding to see your meal log.
        </ThemedText>
      </Screen>
    );
  }

  return (
    <Screen padded={false} tabBarInset backgroundColor={colors.surface}>
      <View style={styles.content}>
        <View style={styles.heroBlock}>
          <ThemedText variant="hero" style={styles.title}>
            Nutrition calendar
          </ThemedText>

          <MealLogDatePicker
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onMonthChange={setSelectedDate}
            mealCountsByDate={mealCountsByDate}
          />
        </View>

        <NutrientsTodayCard
          mealCount={mealCount}
          snackCount={snackCount}
          totals={dayTotals}
          targets={intakeTargets}
          isToday={isToday}
        />

        {isToday && yesterdaySuggestions ? (
          <YesterdayShortfallSuggestions result={yesterdaySuggestions} />
        ) : null}

        <View style={styles.mealsSection}>
          <MealsSectionHeading>
            {isToday ? "Today's meals" : 'Meals'}
          </MealsSectionHeading>

          {entries.length === 0 ? (
            <Card variant="glass" style={styles.emptyCard}>
              <ThemedText variant="body" muted>
                Nothing logged for this day yet. Snap a photo or describe what you ate — whenever works.
              </ThemedText>
            </Card>
          ) : (
            <View style={styles.mealList}>
              {entries.map((entry) => (
                <MealEntryCard
                  key={entry.log.id}
                  entry={entry}
                  highlighted={entry.log.id === lastLoggedMealId}
                  onSave={(mealId, patch) => {
                    void updateMealLog(mealId, patch);
                  }}
                  onDelete={(mealId) => {
                    void deleteMealLog(mealId);
                    if (lastLoggedMealId === mealId) setLastLoggedMealId(null);
                  }}
                />
              ))}
            </View>
          )}

          <Pressable
            onPress={openLogOptions}
            style={({ pressed }) => [styles.logButton, pressed && styles.logButtonPressed]}
            accessibilityRole="button"
            accessibilityLabel="Log a meal"
          >
            <ThemedText variant="bodySmall" style={styles.logButtonText}>
              Log a meal →
            </ThemedText>
          </Pressable>
        </View>
      </View>

      <LogMealOptionsSheet
        visible={logOptionsOpen}
        onScan={handleScanFood}
        onManual={handleOpenManualLog}
        onClose={() => setLogOptionsOpen(false)}
      />

      <ManualMealLogSheet
        visible={manualLogOpen}
        onSave={(draft) => {
          void handleSaveManualLog(draft);
        }}
        onClose={() => setManualLogOpen(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.md,
    gap: spacing.lg,
    marginTop: -spacing.sm,
  },
  heroBlock: {
    gap: spacing.sm + spacing.xs,
  },
  title: {
    fontFamily: fonts.body,
    fontWeight: '400',
    letterSpacing: -0.6,
  },
  mealsSection: {
    gap: spacing.sm,
    marginTop: -spacing.sm,
  },
  mealList: {
    gap: spacing.md,
  },
  emptyCard: {
    gap: spacing.sm,
  },
  logButton: {
    alignSelf: 'flex-start',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  logButtonPressed: {
    opacity: 0.85,
  },
  logButtonText: {
    color: colors.accent,
    fontWeight: '500',
  },
});
