import { router, Stack, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { MealLogDatePicker } from '@/src/components/meals/MealLogDatePicker';
import { CustomPlanRow, RecipePlanRow } from '@/src/components/meals/RecipePlanRow';
import { savedMealsHeaderOptions } from '@/src/components/meals/saved-meals-header';
import { SavedMealsSheet } from '@/src/components/meals/SavedMealsSheet';
import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, radius, spacing } from '@/src/constants/design';
import { formatSymptomLabel, getLocalDateKey, normalizeCheckInSymptoms, parseLocalDateKey } from '@/src/features/home/check-in-constants';
import {
    formatDayPlanHeading,
    MEAL_SLOT_LABELS,
    MEAL_SLOT_OPTIONS,
} from '@/src/features/meals/day-log';
import {
    countMealPlansByDate,
    defaultSlotForRecipe,
    getCuratedMealsBySlot,
    getHydratedRecipeById,
    getMealPlanItems,
    getRecipeCatalog,
    getSavedMeals,
    groupPlanBySlot,
    isCustomPlanItem,
    isMealSaved,
    isRecipePlanned,
    plannedSlotsForRecipe,
} from '@/src/features/meals/recipe-catalog';
import {
    useCompanionAccess,
    useDashboardMealActions,
    useDashboardProfile,
} from '@/src/features/support-circle/mode';
import { useAppRouter } from '@/src/lib/app-router';
import type { BioDigitalTwin, MealSlot, Recommendation } from '@/src/types';

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function pickedForTodayHeading(profile: BioDigitalTwin, date: Date): string {
  const checkIn = profile.settings.dailyCheckIns?.[getLocalDateKey(date)];
  const latest = normalizeCheckInSymptoms(checkIn?.symptoms).sort((a, b) =>
    (b.loggedAt || '').localeCompare(a.loggedAt || '')
  )[0];
  if (!latest) return copy.curatedMeals.pickedForYou;
  return `Picked for today's ${formatSymptomLabel(latest).toLowerCase()}`;
}

export default function MealPlanScreen() {
  const { date: dateParam } = useLocalSearchParams<{ date?: string | string[] }>();
  const { canView, canEdit } = useCompanionAccess();
  const { replace } = useAppRouter();
  const profile = useDashboardProfile();
  const planEditable = canEdit('mealPlan');
  const canSave = canView('mealPlan');
  const {
    addMealPlanItem,
    addCustomMealPlanItem,
    removeMealPlanItem,
    updateMealPlanItemSlot,
    saveMeal,
    unsaveMeal,
  } = useDashboardMealActions();
  const [selectedDate, setSelectedDate] = useState(
    () => parseLocalDateKey(firstParam(dateParam) ?? '') ?? new Date()
  );
  const [savedSheet, setSavedSheet] = useState<'view' | 'add' | null>(null);

  useEffect(() => {
    const parsed = parseLocalDateKey(firstParam(dateParam) ?? '');
    if (parsed) setSelectedDate(parsed);
  }, [dateParam]);

  const planCountsByDate = useMemo(
    () => countMealPlansByDate(profile?.settings.mealPlans),
    [profile?.settings.mealPlans]
  );
  const planItems = profile ? getMealPlanItems(profile, selectedDate) : [];
  const planBySlot = useMemo(() => groupPlanBySlot(planItems), [planItems]);
  const savedMeals = profile ? getSavedMeals(profile) : [];

  const curatedBySlot = useMemo(
    () => (profile ? getCuratedMealsBySlot(profile) : null),
    [profile]
  );
  const pickedHeading = profile ? pickedForTodayHeading(profile, selectedDate) : '';
  const catalog = useMemo(
    () => (profile ? getRecipeCatalog(profile) : []),
    [profile]
  );

  const pickedRecipes = useMemo(() => {
    if (!curatedBySlot) return [];
    return MEAL_SLOT_OPTIONS.flatMap((slot) => curatedBySlot[slot]);
  }, [curatedBySlot]);

  const otherRecipes = useMemo(() => {
    const pickedIds = new Set(pickedRecipes.map((recipe) => recipe.id));
    return catalog.filter((recipe) => !pickedIds.has(recipe.id));
  }, [catalog, pickedRecipes]);

  const handleAdd = (recipe: Recommendation, slot: MealSlot) => {
    if (!planEditable) return;
    void addMealPlanItem(recipe.id, slot, selectedDate);
  };

  const handleRemoveFromPlan = (recipeId: string) => {
    if (!planEditable) return;
    planItems
      .filter((item) => item.recipeId === recipeId)
      .forEach((item) => void removeMealPlanItem(item.id));
  };

  const toggleSave = (recipe: Recommendation) => {
    if (!canSave) return;
    if (isMealSaved(profile?.settings.savedMeals, recipe.id)) {
      void unsaveMeal(recipe.id);
      return;
    }
    void saveMeal(recipe.id, defaultSlotForRecipe(recipe));
  };

  if (!canView('mealPlan')) {
    return (
      <Screen stackHeader backgroundColor={colors.surface}>
        <ThemedText variant="body" muted>
          This meal plan isn't shared with you.
        </ThemedText>
      </Screen>
    );
  }

  if (!profile) {
    return (
      <Screen stackHeader backgroundColor={colors.surface}>
        <ThemedText variant="body" muted>
          Complete onboarding to see curated meals.
        </ThemedText>
      </Screen>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerLeft: () => (
            <Pressable
              onPress={() => {
                if (router.canGoBack()) {
                  router.back();
                  return;
                }
                replace('/(tabs)');
              }}
              hitSlop={8}
              style={styles.headerBack}
              accessibilityRole="button"
              accessibilityLabel={copy.curatedMeals.backHome}
            >
              <SymbolView
                name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
                size={20}
                tintColor={colors.text}
              />
            </Pressable>
          ),
          ...savedMealsHeaderOptions({
            savedCount: savedMeals.length,
            onOpenSaved: canSave ? () => setSavedSheet('view') : undefined,
          }),
        }}
      />
      <Screen stackHeader tabBarInset={false} backgroundColor={colors.surface}>
      <View style={styles.heroBlock}>
        <MealLogDatePicker
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          onMonthChange={setSelectedDate}
          mealCountsByDate={planCountsByDate}
          tone="warm"
        />
      </View>

      <View style={styles.section}>
        <ThemedText variant="subtitle">{formatDayPlanHeading(selectedDate)}</ThemedText>
        <Card variant="default" style={styles.planCard}>
          {planItems.length === 0 ? (
            <View style={styles.emptyPlan}>
              <ThemedText variant="bodySmall" style={styles.emptyPlanText}>
                {copy.curatedMeals.emptyDay}
              </ThemedText>
              {planEditable ? (
              <Pressable
                onPress={() => setSavedSheet('add')}
                style={({ pressed }) => [styles.addCustom, pressed && styles.addCustomPressed]}
                accessibilityRole="button"
                accessibilityLabel={copy.curatedMeals.addCustom}
              >
                <ThemedText variant="bodySmall" style={styles.addCustomText}>
                  {copy.curatedMeals.addCustom}
                </ThemedText>
              </Pressable>
              ) : null}
            </View>
          ) : (
            <>
              <View style={styles.planBody}>
                {MEAL_SLOT_OPTIONS.map((slot) => {
                  const items = planBySlot[slot];
                  if (items.length === 0) return null;
                  return (
                    <View key={slot} style={styles.planSlot}>
                      <ThemedText variant="labelCaps" muted>
                        {MEAL_SLOT_LABELS[slot]}
                      </ThemedText>
                      {items.map((item) => {
                        if (isCustomPlanItem(item) && item.customTitle) {
                          return (
                            <CustomPlanRow
                              key={item.id}
                              title={item.customTitle}
                              currentSlot={item.slot}
                              onChangeSlot={
                                planEditable
                                  ? (slot) => void updateMealPlanItemSlot(item.id, slot)
                                  : undefined
                              }
                              onRemove={planEditable ? () => void removeMealPlanItem(item.id) : undefined}
                            />
                          );
                        }
                        const recipe = item.recipeId
                          ? getHydratedRecipeById(item.recipeId, profile)
                          : undefined;
                        if (!recipe) return null;
                        return (
                          <RecipePlanRow
                            key={item.id}
                            recipe={recipe}
                            planned
                            planDate={selectedDate}
                            currentSlot={item.slot}
                            onChangeSlot={
                              planEditable
                                ? (slot) => void updateMealPlanItemSlot(item.id, slot)
                                : undefined
                            }
                            onRemove={planEditable ? () => void removeMealPlanItem(item.id) : undefined}
                          />
                        );
                      })}
                    </View>
                  );
                })}
              </View>
              {planEditable ? (
              <Pressable
                onPress={() => setSavedSheet('add')}
                style={({ pressed }) => [styles.addCustom, styles.addCustomAfterMeals, pressed && styles.addCustomPressed]}
                accessibilityRole="button"
                accessibilityLabel={copy.curatedMeals.addCustom}
              >
                <ThemedText variant="bodySmall" style={styles.addCustomText}>
                  {copy.curatedMeals.addCustom}
                </ThemedText>
              </Pressable>
              ) : null}
            </>
          )}
        </Card>
      </View>

      <View style={styles.section}>
        <ThemedText variant="subtitle" style={styles.sectionTitle}>
          {copy.curatedMeals.title}
        </ThemedText>

        <View style={styles.curatedGroup}>
          <ThemedText variant="labelCaps" style={styles.groupHeading}>
            {pickedHeading}
          </ThemedText>
          {pickedRecipes.length === 0 ? (
            <ThemedText variant="bodySmall" muted>
              {copy.curatedMeals.noResults}
            </ThemedText>
          ) : (
            pickedRecipes.map((recipe) => {
              const already = plannedSlotsForRecipe(planItems, recipe.id);
              return (
              <RecipePlanRow
                key={recipe.id}
                recipe={recipe}
                planned={isRecipePlanned(planItems, recipe.id)}
                plannedSlots={already}
                planDate={selectedDate}
                saved={isMealSaved(profile.settings.savedMeals, recipe.id)}
                onToggleSave={canSave ? () => toggleSave(recipe) : undefined}
                onAdd={planEditable ? (slot) => handleAdd(recipe, slot) : undefined}
                onRemove={planEditable && already.length > 0 ? () => handleRemoveFromPlan(recipe.id) : undefined}
              />
              );
            })
          )}
        </View>

        {otherRecipes.length > 0 ? (
          <View style={[styles.curatedGroup, styles.otherGroup]}>
            <ThemedText variant="labelCaps" style={styles.groupHeading}>
              {copy.curatedMeals.browseOtherMeals}
            </ThemedText>
            {otherRecipes.map((recipe) => {
              const already = plannedSlotsForRecipe(planItems, recipe.id);
              return (
              <RecipePlanRow
                key={recipe.id}
                recipe={recipe}
                planned={isRecipePlanned(planItems, recipe.id)}
                plannedSlots={already}
                planDate={selectedDate}
                saved={isMealSaved(profile.settings.savedMeals, recipe.id)}
                onToggleSave={canSave ? () => toggleSave(recipe) : undefined}
                onAdd={planEditable ? (slot) => handleAdd(recipe, slot) : undefined}
                onRemove={planEditable && already.length > 0 ? () => handleRemoveFromPlan(recipe.id) : undefined}
              />
              );
            })}
          </View>
        ) : null}
      </View>

      <SavedMealsSheet
        visible={savedSheet != null}
        mode={savedSheet === 'add' ? 'add' : 'view'}
        profile={profile}
        savedMeals={savedMeals}
        plannedRecipeIds={planItems
          .map((item) => item.recipeId)
          .filter((id): id is string => Boolean(id))}
        planDate={selectedDate}
        getPlannedSlots={(recipeId) => plannedSlotsForRecipe(planItems, recipeId)}
        onAdd={
          savedSheet === 'add' && planEditable
            ? (meal, slot) => {
                if (meal.recipeId) {
                  void addMealPlanItem(meal.recipeId, slot, selectedDate);
                } else if (meal.customTitle) {
                  void addCustomMealPlanItem(meal.customTitle, slot, selectedDate);
                }
              }
            : undefined
        }
        onAddCustom={
          savedSheet === 'add' && planEditable
            ? (title, slot) => {
                void addCustomMealPlanItem(title, slot, selectedDate);
              }
            : undefined
        }
        onUnsave={(recipeId) => void unsaveMeal(recipeId)}
        onClose={() => setSavedSheet(null)}
      />
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  heroBlock: {
    gap: spacing.sm + spacing.xs,
    paddingTop: spacing.md,
    marginBottom: spacing.lg,
  },
  section: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    flex: 1,
  },
  planCard: {
    minHeight: 220,
    gap: spacing.sm,
    backgroundColor: '#F6F1FE',
    borderColor: '#E6D9FE',
  },
  planBody: {
    gap: spacing.sm,
  },
  planSlot: {
    gap: spacing.sm,
  },
  emptyPlan: {
    flex: 1,
    minHeight: 188,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingVertical: spacing.lg,
  },
  emptyPlanText: {
    color: 'rgba(47, 47, 47, 0.48)',
    textAlign: 'center',
  },
  headerBack: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addCustom: {
    alignSelf: 'center',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.text,
    backgroundColor: colors.surface,
  },
  addCustomAfterMeals: {
    marginTop: spacing.md - 8,
    marginBottom: 2,
  },
  addCustomPressed: {
    opacity: 0.8,
  },
  addCustomText: {
    color: colors.text,
    fontWeight: '500',
  },
  curatedGroup: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
    alignItems: 'stretch',
  },
  otherGroup: {
    paddingTop: spacing.lg,
  },
  groupHeading: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 1.8,
    color: 'rgba(47, 47, 47, 0.78)',
    textAlign: 'left',
    alignSelf: 'stretch',
  },
});
