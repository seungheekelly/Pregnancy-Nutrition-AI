import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useMemo, useState, type ReactNode } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RecipePlanRow } from '@/src/components/meals/RecipePlanRow';
import { SavedMealsSheet } from '@/src/components/meals/SavedMealsSheet';
import { savedMealsHeaderOptions } from '@/src/components/meals/saved-meals-header';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, fonts, radius, spacing } from '@/src/constants/design';
import {
    defaultSlotForRecipe,
    filterRecipesByQuery,
    getMealPlanItems,
    getSavedMeals,
    isMealSaved,
    plannedSlotsForRecipe,
} from '@/src/features/meals/recipe-catalog';
import { useCompanionAccess, useDashboardMealActions } from '@/src/features/support-circle/mode';
import { appReplace } from '@/src/lib/app-router';
import type { BioDigitalTwin, Recommendation } from '@/src/types';

export interface RecipeBrowseChip {
  id: string;
  label: string;
}

interface RecipeBrowseViewProps {
  profile: BioDigitalTwin;
  recipes: Recommendation[];
  planDate: Date;
  chips?: RecipeBrowseChip[];
  selectedChip?: string;
  onSelectChip?: (id: string) => void;
  chipLayout?: 'spread' | 'wrap';
  savedOpen: boolean;
  onCloseSaved: () => void;
  leading?: ReactNode;
  header?: ReactNode;
}

export function RecipeBrowseStackHeader({
  savedCount,
  onOpenSaved,
}: {
  savedCount: number;
  onOpenSaved?: () => void;
}) {
  return {
    headerLeft: () => (
      <Pressable
        onPress={() => {
          if (router.canGoBack()) {
            router.back();
            return;
          }
          appReplace('/(tabs)');
        }}
        hitSlop={8}
        style={recipeBrowseStyles.headerBack}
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
      savedCount,
      onOpenSaved,
    }),
  };
}

export function RecipeBrowseView({
  profile,
  recipes,
  planDate,
  chips,
  selectedChip,
  onSelectChip,
  chipLayout = 'spread',
  savedOpen,
  onCloseSaved,
  leading,
  header,
}: RecipeBrowseViewProps) {
  const { canEdit, canView } = useCompanionAccess();
  const planEditable = canEdit('mealPlan');
  const canSave = canView('mealPlan');
  const { addMealPlanItem, removeMealPlanItem, saveMeal, unsaveMeal } = useDashboardMealActions();
  const [query, setQuery] = useState('');

  const insets = useSafeAreaInsets();
  const planItems = getMealPlanItems(profile, planDate);
  const savedMeals = getSavedMeals(profile);
  const visible = useMemo(() => filterRecipesByQuery(recipes, query), [recipes, query]);

  const toggleSave = (recipe: Recommendation) => {
    if (isMealSaved(profile.settings.savedMeals, recipe.id)) {
      void unsaveMeal(recipe.id);
      return;
    }
    void saveMeal(recipe.id, defaultSlotForRecipe(recipe));
  };

  return (
    <View style={styles.page}>
      <FlatList
        style={styles.scroll}
        data={visible}
        keyExtractor={(recipe) => recipe.id}
        renderItem={({ item: recipe }) => {
          const already = plannedSlotsForRecipe(planItems, recipe.id);
          return (
          <View style={styles.row}>
            <RecipePlanRow
              recipe={recipe}
              planDate={planDate}
              plannedSlots={already}
              saved={isMealSaved(profile.settings.savedMeals, recipe.id)}
              onToggleSave={canSave ? () => toggleSave(recipe) : undefined}
              onAdd={planEditable ? (slot) => void addMealPlanItem(recipe.id, slot, planDate) : undefined}
              onRemove={
                planEditable && already.length > 0
                  ? () => {
                      planItems
                        .filter((item) => item.recipeId === recipe.id)
                        .forEach((item) => void removeMealPlanItem(item.id));
                    }
                  : undefined
              }
            />
          </View>
          );
        }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator
        initialNumToRender={10}
        windowSize={8}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + spacing.xl },
        ]}
        ListHeaderComponent={
          <View>
            {leading}

            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={copy.recipes.searchPlaceholder}
              placeholderTextColor={colors.textLight}
              style={styles.search}
              autoCorrect={false}
              autoCapitalize="none"
              clearButtonMode="while-editing"
              accessibilityLabel={copy.recipes.searchPlaceholder}
            />

            {header}

            {chips && chips.length > 0 ? (
              <View style={[styles.filters, chipLayout === 'wrap' && styles.filtersWrap]}>
                {chips.map((item) => {
                  const selected = selectedChip === item.id;
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => onSelectChip?.(item.id)}
                      style={[
                        styles.chip,
                        chipLayout === 'wrap' && styles.chipCompact,
                        selected && styles.chipSelected,
                      ]}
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
            ) : null}
          </View>
        }
        ListEmptyComponent={
          <ThemedText variant="bodySmall" muted>
            {copy.recipes.noResults}
          </ThemedText>
        }
      />

      <SavedMealsSheet
        visible={savedOpen}
        profile={profile}
        savedMeals={savedMeals}
        planDate={planDate}
        plannedRecipeIds={planItems
          .map((item) => item.recipeId)
          .filter((id): id is string => Boolean(id))}
        getPlannedSlots={(recipeId) => plannedSlotsForRecipe(planItems, recipeId)}
        onAdd={
          planEditable
            ? (meal, slot) => {
                if (meal.recipeId) {
                  void addMealPlanItem(meal.recipeId, slot, planDate);
                }
              }
            : undefined
        }
        onUnsave={(recipeId) => void unsaveMeal(recipeId)}
        onClose={onCloseSaved}
      />
    </View>
  );
}

export const recipeBrowseStyles = StyleSheet.create({
  headerBack: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const styles = StyleSheet.create({
  search: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: 'rgba(149, 122, 103, 0.58)',
    borderRadius: radius.full,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.md,
    fontSize: 16,
    lineHeight: 24,
    color: colors.text,
    backgroundColor: colors.surface,
    fontFamily: fonts.body,
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  filtersWrap: {
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    gap: spacing.xs,
  },
  chip: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipCompact: {
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: spacing.xs + 2,
  },
  chipText: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 18,
  },
  chipSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentLight,
  },
  chipTextSelected: {
    color: colors.accentDark,
    fontWeight: '500',
  },
  page: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  list: {
    flexGrow: 1,
  },
  row: {
    marginBottom: spacing.sm,
  },
});
