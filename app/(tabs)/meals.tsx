import { useAppRouter } from '@/src/lib/app-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { LogFromPlannerSheet } from '@/src/components/meals/LogFromPlannerSheet';
import { LogMealOptionsSheet } from '@/src/components/meals/LogMealOptionsSheet';
import { ManualMealLogSheet } from '@/src/components/meals/ManualMealLogSheet';
import { MealEntryCard } from '@/src/components/meals/MealEntryCard';
import { MealLogDatePicker } from '@/src/components/meals/MealLogDatePicker';
import { MealsSectionHeading } from '@/src/components/meals/MealsSectionHeading';
import { NutrientsTodayCard } from '@/src/components/meals/NutrientsTodayCard';
import { YesterdayShortfallSuggestions } from '@/src/components/meals/YesterdayShortfallSuggestions';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, spacing } from '@/src/constants/design';
import { withCurrentPregnancyTiming } from '@/src/features/bio-twin/pregnancy-timing';
import { useCameraNavStore } from '@/src/features/meals/camera-nav';
import {
    buildDayMealEntries,
    countMealsAndSnacks,
    isSameDay,
} from '@/src/features/meals/day-log';
import { buildManualMealLogPayload, type ManualMealLogDraft } from '@/src/features/meals/manual-meal-log';
import { buildMealLogFromPlanItem, buildMealLogFromSavedMeal } from '@/src/features/meals/plan-meal-log';
import {
    aggregateDayTotals,
    buildYesterdayShortfallSuggestions,
} from '@/src/features/meals/nutrient-analysis';
import { getPersonalizedIntakeTargets } from '@/src/features/meals/personalized-targets';
import {
  applyUsdaNutritionToLoggedMeal,
  shouldEnrichMealLogWithUsda,
} from '@/src/features/meals/usda-meal-nutrition';
import { resolveMealLogThumbnail } from '@/src/features/meals/scan-detection';
import { useCompanionAccess, useDashboardMealActions, useDashboardProfile } from '@/src/features/support-circle/mode';
import type { MealPlanItem, SavedMeal } from '@/src/types';

export default function MealsScreen() {
  const { canView, canEdit } = useCompanionAccess();
  const { push } = useAppRouter();
  const profile = useDashboardProfile();
  const effectiveProfile = useMemo(
    () => (profile ? withCurrentPregnancyTiming(profile) : null),
    [profile]
  );
  const { addMealLog, updateMealLog, deleteMealLog } = useDashboardMealActions();
  const setReturnTab = useCameraNavStore((s) => s.setReturnTab);
  const lastLoggedMealId = useCameraNavStore((s) => s.lastLoggedMealId);
  const setLastLoggedMealId = useCameraNavStore((s) => s.setLastLoggedMealId);
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [logOptionsOpen, setLogOptionsOpen] = useState(false);
  const [manualLogOpen, setManualLogOpen] = useState(false);
  const [plannerLogOpen, setPlannerLogOpen] = useState(false);
  const enrichedMealIdsRef = useRef<Set<string>>(new Set());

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
  const mealsEditable = canEdit('meals');

  useEffect(() => {
    if (!profile || !mealsEditable) return;

    const pending = profile.mealLogs.filter(
      (log) => shouldEnrichMealLogWithUsda(log) && !enrichedMealIdsRef.current.has(log.id)
    );
    if (pending.length === 0) return;

    let cancelled = false;
    void (async () => {
      for (const log of pending.slice(0, 4)) {
        if (cancelled) return;
        enrichedMealIdsRef.current.add(log.id);
        await applyUsdaNutritionToLoggedMeal(log.id, log.inferredItems, updateMealLog);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [profile, mealsEditable, updateMealLog]);

  const openLogOptions = () => {
    if (!mealsEditable) return;
    setLogOptionsOpen(true);
  };

  const handleScanFood = () => {
    setLogOptionsOpen(false);
    setReturnTab('meals');
    push('/(tabs)/log');
  };

  const handleOpenManualLog = () => {
    setLogOptionsOpen(false);
    setManualLogOpen(true);
  };

  const handleOpenPlannerLog = () => {
    setLogOptionsOpen(false);
    setPlannerLogOpen(true);
  };

  const handleSaveManualLog = async (draft: ManualMealLogDraft) => {
    const existingLogs = effectiveProfile?.mealLogs ?? [];
    const payload = buildManualMealLogPayload(draft, selectedDate, existingLogs);
    if (draft.imageUri) {
      payload.imageUri = await resolveMealLogThumbnail(draft.imageUri);
    }
    const mealId = await addMealLog(payload);
    if (mealId) {
      setLastLoggedMealId(mealId);
      setSelectedDate(new Date(payload.loggedAt));
      void applyUsdaNutritionToLoggedMeal(mealId, payload.inferredItems, updateMealLog);
    }
    setManualLogOpen(false);
  };

  const logPickerMeal = async (payload: ReturnType<typeof buildMealLogFromPlanItem>) => {
    if (!payload) return;
    const mealId = await addMealLog(payload);
    if (mealId) {
      setLastLoggedMealId(mealId);
      setSelectedDate(new Date(payload.loggedAt));
      void applyUsdaNutritionToLoggedMeal(mealId, payload.inferredItems, updateMealLog);
    }
    setPlannerLogOpen(false);
  };

  const handleLogFromPlanner = async (item: MealPlanItem) => {
    if (!effectiveProfile) return;
    await logPickerMeal(
      buildMealLogFromPlanItem(item, effectiveProfile, selectedDate, effectiveProfile.mealLogs)
    );
  };

  const handleLogFromSavedMeal = async (meal: SavedMeal) => {
    if (!effectiveProfile) return;
    await logPickerMeal(
      buildMealLogFromSavedMeal(meal, effectiveProfile, selectedDate, effectiveProfile.mealLogs)
    );
  };

  if (!canView('meals')) {
    return (
      <Screen>
        <ThemedText variant="body" muted>
          This meal log isn't shared with you.
        </ThemedText>
      </Screen>
    );
  }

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
            <Card variant="default" style={styles.emptyCard}>
              <View style={styles.emptyBody}>
                <ThemedText variant="bodySmall" style={styles.emptyText}>
                  Nothing logged for this day yet.
                </ThemedText>
                {mealsEditable ? (
                  <Button title="Log a meal" onPress={openLogOptions} style={styles.logMealButton} />
                ) : null}
              </View>
            </Card>
          ) : (
            <View style={styles.mealList}>
              {entries.map((entry) => (
                <MealEntryCard
                  key={entry.log.id}
                  entry={entry}
                  onSave={
                    mealsEditable
                      ? (mealId, patch) => {
                          void updateMealLog(mealId, patch);
                        }
                      : undefined
                  }
                  onDelete={
                    mealsEditable
                      ? (mealId) => {
                          void deleteMealLog(mealId);
                          if (lastLoggedMealId === mealId) setLastLoggedMealId(null);
                        }
                      : undefined
                  }
                />
              ))}
              {mealsEditable ? (
                <Button title="Log a meal" onPress={openLogOptions} style={styles.logMealButton} />
              ) : null}
            </View>
          )}
        </View>
      </View>

      <LogMealOptionsSheet
        visible={logOptionsOpen}
        onScan={handleScanFood}
        onManual={handleOpenManualLog}
        onPlanner={handleOpenPlannerLog}
        onClose={() => setLogOptionsOpen(false)}
      />

      <ManualMealLogSheet
        visible={manualLogOpen}
        logDate={selectedDate}
        existingMealLogs={effectiveProfile?.mealLogs ?? []}
        onSave={(draft) => {
          void handleSaveManualLog(draft);
        }}
        onClose={() => setManualLogOpen(false)}
      />

      {effectiveProfile ? (
        <LogFromPlannerSheet
          visible={plannerLogOpen}
          profile={effectiveProfile}
          planDate={selectedDate}
          onSelectPlanItem={(item) => {
            void handleLogFromPlanner(item);
          }}
          onSelectSavedMeal={(meal) => {
            void handleLogFromSavedMeal(meal);
          }}
          onClose={() => setPlannerLogOpen(false)}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.md,
    gap: spacing.lg,
    marginTop: -10,
  },
  heroBlock: {
    paddingTop: spacing.md,
  },
  mealsSection: {
    gap: spacing.sm,
    marginTop: -spacing.sm,
  },
  mealList: {
    gap: spacing.md,
  },
  emptyCard: {
    minHeight: 220,
    backgroundColor: '#FFF8FA',
    borderColor: '#F4E0E6',
  },
  emptyBody: {
    flex: 1,
    minHeight: 188,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingVertical: spacing.lg,
  },
  emptyText: {
    color: 'rgba(47, 47, 47, 0.48)',
    textAlign: 'center',
  },
  logMealButton: {
    alignSelf: 'stretch',
  },
});
