import { Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import {
    RecipeBrowseStackHeader,
    RecipeBrowseView,
} from '@/src/components/meals/RecipeBrowseView';
import { RecipeThemeGrid } from '@/src/components/meals/RecipeThemeGrid';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, spacing } from '@/src/constants/design';
import { useCompanionAccess, useDashboardProfile } from '@/src/features/support-circle/mode';
import { parseLocalDateKey } from '@/src/features/home/check-in-constants';
import { MEAL_SLOT_LABELS, MEAL_SLOT_OPTIONS, type MealSlot } from '@/src/features/meals/day-log';
import { getSavedMeals, searchRecipes } from '@/src/features/meals/recipe-catalog';

type CatalogFilter = 'all' | MealSlot;

const FILTERS: { id: CatalogFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  ...MEAL_SLOT_OPTIONS.map((slot) => ({ id: slot, label: MEAL_SLOT_LABELS[slot] })),
];

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default function RecipesScreen() {
  const { date: dateParam } = useLocalSearchParams<{ date?: string | string[] }>();
  const profile = useDashboardProfile();
  const { canView } = useCompanionAccess();
  const canSave = canView('mealPlan');
  const planDate = parseLocalDateKey(firstParam(dateParam) ?? '') ?? new Date();
  const [filter, setFilter] = useState<CatalogFilter>('all');
  const [savedOpen, setSavedOpen] = useState(false);

  const recipes = useMemo(() => {
    if (!profile) return [];
    return searchRecipes(profile, '', filter);
  }, [profile, filter]);

  const savedMeals = profile ? getSavedMeals(profile) : [];

  if (!profile) {
    return (
      <Screen stackHeader backgroundColor={colors.surface}>
        <ThemedText variant="body" muted>
          Complete onboarding to browse recipes.
        </ThemedText>
      </Screen>
    );
  }

  return (
    <>
      <Stack.Screen
        options={RecipeBrowseStackHeader({
          savedCount: savedMeals.length,
          onOpenSaved: canSave ? () => setSavedOpen(true) : undefined,
        })}
      />
      <Screen scroll={false} stackHeader tabBarInset={false} backgroundColor={colors.surface}>
        <RecipeBrowseView
          profile={profile}
          recipes={recipes}
          planDate={planDate}
          chips={FILTERS}
          selectedChip={filter}
          onSelectChip={(id) => setFilter(id as CatalogFilter)}
          savedOpen={savedOpen}
          onCloseSaved={() => setSavedOpen(false)}
          leading={<RecipeThemeGrid planDate={planDate} />}
          header={
            <ThemedText variant="caption" muted style={styles.intro}>
              {copy.recipes.pageIntro}
            </ThemedText>
          }
        />
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  intro: {
    marginBottom: spacing.md,
    fontSize: 13,
    lineHeight: 18,
  },
});
