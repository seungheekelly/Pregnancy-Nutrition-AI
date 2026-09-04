import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';

import { Screen } from '@/src/components/layout/Screen';
import {
    RecipeBrowseStackHeader,
    RecipeBrowseView,
} from '@/src/components/meals/RecipeBrowseView';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors } from '@/src/constants/design';
import { parseLocalDateKey } from '@/src/features/home/check-in-constants';
import { getRecipeCatalog, getSavedMeals } from '@/src/features/meals/recipe-catalog';
import { useCompanionAccess, useDashboardProfile } from '@/src/features/support-circle/mode';
import { appReplace } from '@/src/lib/app-router';
import {
    CRAVING_TASTE_OPTIONS,
    isRecipeThemeId,
    recipeMatchesCraving,
    recipeMatchesTheme,
    type CravingTaste,
} from '@/src/features/meals/recipe-themes';

const CRAVING_CHIPS: { id: 'all' | CravingTaste; label: string }[] = [
  { id: 'all', label: 'All' },
  ...CRAVING_TASTE_OPTIONS,
];

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default function RecipeThemeScreen() {
  const { theme: themeParam, date: dateParam } = useLocalSearchParams<{
    theme?: string | string[];
    date?: string | string[];
  }>();
  const themeId = firstParam(themeParam);
  const profile = useDashboardProfile();
  const { canView } = useCompanionAccess();
  const canSave = canView('mealPlan');
  const planDate = parseLocalDateKey(firstParam(dateParam) ?? '') ?? new Date();
  const [craving, setCraving] = useState<'all' | CravingTaste>('all');
  const [savedOpen, setSavedOpen] = useState(false);

  useEffect(() => {
    if (themeId && !isRecipeThemeId(themeId)) {
      appReplace('/recipes');
    }
  }, [themeId]);

  const recipes = useMemo(() => {
    if (!profile || !isRecipeThemeId(themeId)) return [];
    const curated = getRecipeCatalog(profile).filter((recipe) => recipeMatchesTheme(recipe, themeId));
    if (themeId !== 'craving') return curated;
    return curated.filter((recipe) => recipeMatchesCraving(recipe, craving));
  }, [profile, themeId, craving]);

  const savedMeals = profile ? getSavedMeals(profile) : [];
  const title = isRecipeThemeId(themeId) ? copy.recipes.themes[themeId].title : copy.recipes.title;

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
        options={{
          title,
          ...RecipeBrowseStackHeader({
            savedCount: savedMeals.length,
            onOpenSaved: canSave ? () => setSavedOpen(true) : undefined,
          }),
        }}
      />
      <Screen scroll={false} stackHeader tabBarInset={false} backgroundColor={colors.surface}>
        <RecipeBrowseView
          profile={profile}
          recipes={recipes}
          planDate={planDate}
          chips={themeId === 'craving' ? CRAVING_CHIPS : undefined}
          selectedChip={craving}
          onSelectChip={(id) => setCraving(id as 'all' | CravingTaste)}
          chipLayout="wrap"
          savedOpen={savedOpen}
          onCloseSaved={() => setSavedOpen(false)}
        />
      </Screen>
    </>
  );
}
