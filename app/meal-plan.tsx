import { router, Stack, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { AddCustomMealSheet } from '@/src/components/meals/AddCustomMealSheet';
import { AddToPlanSheet } from '@/src/components/meals/AddToPlanSheet';
import { HeartIcon } from '@/src/components/meals/HeartIcon';
import { MealLogDatePicker } from '@/src/components/meals/MealLogDatePicker';
import { CustomPlanRow, RecipePlanRow } from '@/src/components/meals/RecipePlanRow';
import { SavedMealsSheet } from '@/src/components/meals/SavedMealsSheet';
import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, radius, spacing } from '@/src/constants/design';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import { parseLocalDateKey } from '@/src/features/home/check-in-constants';
import {
    formatDayPlanHeading,
    MEAL_SLOT_LABELS,
    MEAL_SLOT_OPTIONS,
    type MealSlot,
} from '@/src/features/meals/day-log';
import {
    countMealPlansByDate,
    defaultSlotForRecipe,
    describeCuratedMealsReason,
    getCuratedMealsBySlot,
    getHydratedRecipeById,
    getMealPlanItems,
    getRecipeCatalog,
    getRecipesForSlot,
    getSavedMeals,
    groupPlanBySlot,
    isCustomPlanItem,
    isMealSaved,
    isRecipePlanned,
    plannedSlotsForRecipe,
    recipeSlots,
} from '@/src/features/meals/recipe-catalog';
import type { Recommendation } from '@/src/types';

type CatalogFilter = 'all' | MealSlot;

const FILTERS: { id: CatalogFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  ...MEAL_SLOT_OPTIONS.map((slot) => ({ id: slot, label: MEAL_SLOT_LABELS[slot] })),
];

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default function MealPlanScreen() {
  const { date: dateParam } = useLocalSearchParams<{ date?: string | string[] }>();
  const profile = useBioTwinStore((s) => s.profile);
  const addMealPlanItem = useBioTwinStore((s) => s.addMealPlanItem);
  const addCustomMealPlanItem = useBioTwinStore((s) => s.addCustomMealPlanItem);
  const removeMealPlanItem = useBioTwinStore((s) => s.removeMealPlanItem);
  const saveMeal = useBioTwinStore((s) => s.saveMeal);
  const unsaveMeal = useBioTwinStore((s) => s.unsaveMeal);
  const [selectedDate, setSelectedDate] = useState(
    () => parseLocalDateKey(firstParam(dateParam) ?? '') ?? new Date()
  );
  const [filter, setFilter] = useState<CatalogFilter>('all');
  const [pendingRecipe, setPendingRecipe] = useState<Recommendation | null>(null);
  const [customOpen, setCustomOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);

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
  const curatedReason = profile ? describeCuratedMealsReason(profile) : '';
  const totalRecipes = profile ? getRecipeCatalog(profile).length : 0;

  const slotRecipes = useMemo(() => {
    if (!profile || filter === 'all') return [];
    return getRecipesForSlot(profile, filter).slice(0, 6);
  }, [profile, filter]);

  const forYouList = useMemo(() => {
    if (!curatedBySlot) return [];
    return MEAL_SLOT_OPTIONS.flatMap((slot) => curatedBySlot[slot]);
  }, [curatedBySlot]);

  const visibleRecipes = filter === 'all' ? forYouList : slotRecipes;

  const handleAdd = (recipe: Recommendation) => {
    const slots = recipeSlots(recipe);
    const already = plannedSlotsForRecipe(planItems, recipe.id);
    const remaining = slots.filter((slot) => !already.includes(slot));
    if (remaining.length === 1) {
      void addMealPlanItem(recipe.id, remaining[0], selectedDate);
      return;
    }
    if (remaining.length === 0) return;
    setPendingRecipe(recipe);
  };

  const toggleSave = (recipe: Recommendation) => {
    if (isMealSaved(profile?.settings.savedMeals, recipe.id)) {
      void unsaveMeal(recipe.id);
      return;
    }
    void saveMeal(recipe.id, defaultSlotForRecipe(recipe));
  };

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
                router.replace('/(tabs)');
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
          headerRight: () => (
            <Pressable
              onPress={() => setSavedOpen(true)}
              hitSlop={8}
              style={styles.headerHeart}
              accessibilityRole="button"
              accessibilityLabel={copy.curatedMeals.savedMeals}
            >
              <HeartIcon
                filled={savedMeals.length > 0}
                size={16}
                style={styles.headerHeartIcon}
              />
            </Pressable>
          ),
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
        <ThemedText variant="body" muted>
          {copy.curatedMeals.pageIntro}
        </ThemedText>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <ThemedText variant="subtitle" style={styles.sectionTitle}>
            {formatDayPlanHeading(selectedDate)}
          </ThemedText>
          <Pressable
            onPress={() => setSavedOpen(true)}
            style={({ pressed }) => [styles.addCustom, pressed && styles.addCustomPressed]}
            accessibilityRole="button"
            accessibilityLabel={copy.curatedMeals.addCustom}
          >
            <ThemedText variant="bodySmall" style={styles.addCustomText}>
              {copy.curatedMeals.addCustom}
            </ThemedText>
          </Pressable>
        </View>
        {planItems.length === 0 ? (
          <Card variant="glass" style={styles.planCard}>
            <ThemedText variant="bodySmall" muted>
              {copy.curatedMeals.emptyDay}
            </ThemedText>
          </Card>
        ) : (
          MEAL_SLOT_OPTIONS.map((slot) => {
            const items = planBySlot[slot];
            if (items.length === 0) return null;
            return (
              <Card key={slot} variant="glass" style={styles.planCard}>
                <ThemedText variant="labelCaps" muted>
                  {MEAL_SLOT_LABELS[slot]}
                </ThemedText>
                {items.map((item) => {
                  if (isCustomPlanItem(item) && item.customTitle) {
                    return (
                      <CustomPlanRow
                        key={item.id}
                        title={item.customTitle}
                        onRemove={() => void removeMealPlanItem(item.id)}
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
                      onRemove={() => void removeMealPlanItem(item.id)}
                    />
                  );
                })}
              </Card>
            );
          })
        )}
      </View>

      <View style={styles.section}>
        <ThemedText variant="subtitle" style={styles.sectionTitle}>
          {copy.curatedMeals.title}
        </ThemedText>
        {curatedReason ? (
          <ThemedText variant="bodySmall" muted>
            {curatedReason}
          </ThemedText>
        ) : null}

        <Pressable
          onPress={() => router.push('/recipes')}
          style={({ pressed }) => [styles.browseLink, pressed && styles.browseLinkPressed]}
          accessibilityRole="button"
          accessibilityLabel={copy.curatedMeals.browseAllRecipes}
        >
          <ThemedText variant="bodySmall" style={styles.browseLinkText}>
            {copy.curatedMeals.browseAllRecipes}
            {totalRecipes > 0 ? ` (${totalRecipes})` : ''} →
          </ThemedText>
        </Pressable>

        <View style={styles.filters}>
          {FILTERS.map((item) => {
            const selected = filter === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => setFilter(item.id)}
                style={[styles.chip, selected && styles.chipSelected]}
                accessibilityRole="button"
                accessibilityState={{ selected }}
              >
                <ThemedText
                  variant="caption"
                  numberOfLines={1}
                  style={[styles.chipText, selected && styles.chipTextSelected]}
                >
                  {item.label}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>

        {visibleRecipes.length === 0 ? (
          <ThemedText variant="bodySmall" muted>
            {copy.curatedMeals.noResults}
          </ThemedText>
        ) : filter === 'all' && curatedBySlot ? (
          MEAL_SLOT_OPTIONS.map((slot) =>
            curatedBySlot[slot].length === 0 ? null : (
              <View key={slot} style={styles.curatedGroup}>
                <ThemedText variant="labelCaps" muted>
                  {MEAL_SLOT_LABELS[slot]}
                </ThemedText>
                {curatedBySlot[slot].map((recipe) => (
                  <RecipePlanRow
                    key={`${slot}-${recipe.id}`}
                    recipe={recipe}
                    planned={isRecipePlanned(planItems, recipe.id)}
                    planDate={selectedDate}
                    saved={isMealSaved(profile.settings.savedMeals, recipe.id)}
                    onToggleSave={() => toggleSave(recipe)}
                    onAdd={() => handleAdd(recipe)}
                  />
                ))}
              </View>
            )
          )
        ) : (
          visibleRecipes.map((recipe) => (
            <RecipePlanRow
              key={recipe.id}
              recipe={recipe}
              planned={isRecipePlanned(planItems, recipe.id)}
              planDate={selectedDate}
              saved={isMealSaved(profile.settings.savedMeals, recipe.id)}
              onToggleSave={() => toggleSave(recipe)}
              onAdd={() => handleAdd(recipe)}
            />
          ))
        )}
      </View>

      <AddToPlanSheet
        visible={pendingRecipe != null}
        recipe={pendingRecipe}
        plannedSlots={pendingRecipe ? plannedSlotsForRecipe(planItems, pendingRecipe.id) : []}
        onSelect={(slot) => {
          if (!pendingRecipe) return;
          void addMealPlanItem(pendingRecipe.id, slot, selectedDate);
          setPendingRecipe(null);
        }}
        onClose={() => setPendingRecipe(null)}
      />
      <AddCustomMealSheet
        visible={customOpen}
        onAdd={(title, slot) => {
          void addCustomMealPlanItem(title, slot, selectedDate);
          setCustomOpen(false);
        }}
        onClose={() => setCustomOpen(false)}
      />
      <SavedMealsSheet
        visible={savedOpen}
        profile={profile}
        savedMeals={savedMeals}
        plannedRecipeIds={planItems
          .map((item) => item.recipeId)
          .filter((id): id is string => Boolean(id))}
        onAdd={(meal) => {
          if (meal.recipeId) {
            void addMealPlanItem(meal.recipeId, meal.defaultSlot, selectedDate);
          } else if (meal.customTitle) {
            void addCustomMealPlanItem(meal.customTitle, meal.defaultSlot, selectedDate);
          }
        }}
        onUnsave={(recipeId) => void unsaveMeal(recipeId)}
        onTypeMeal={() => {
          setSavedOpen(false);
          setCustomOpen(true);
        }}
        onClose={() => setSavedOpen(false)}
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
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  sectionTitle: {
    flex: 1,
  },
  browseLink: {
    alignSelf: 'flex-start',
    paddingVertical: spacing.xs,
  },
  browseLinkPressed: {
    opacity: 0.85,
  },
  browseLinkText: {
    color: colors.accent,
    fontWeight: '500',
  },
  planCard: {
    gap: spacing.sm,
  },
  headerBack: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerHeart: {
    width: 32,
    height: 32,
    marginRight: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerHeartIcon: {
    marginTop: 1,
  },
  addCustom: {
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  addCustomPressed: {
    opacity: 0.8,
  },
  addCustomText: {
    color: colors.accent,
    fontWeight: '500',
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  chip: {
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 7,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipText: {
    fontSize: 12,
    lineHeight: 16,
  },
  chipSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentLight,
  },
  chipTextSelected: {
    color: colors.accentDark,
    fontWeight: '500',
  },
  curatedGroup: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
});
