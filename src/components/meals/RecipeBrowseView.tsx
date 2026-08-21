import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useMemo, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AddToPlanSheet } from '@/src/components/meals/AddToPlanSheet';
import { HeartIcon } from '@/src/components/meals/HeartIcon';
import { RecipePlanRow } from '@/src/components/meals/RecipePlanRow';
import { SavedMealsSheet } from '@/src/components/meals/SavedMealsSheet';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, fonts, radius, spacing } from '@/src/constants/design';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import {
  defaultSlotForRecipe,
  filterRecipesByQuery,
  getMealPlanItems,
  getSavedMeals,
  isMealSaved,
  plannedSlotsForRecipe,
  recipeSlots,
} from '@/src/features/meals/recipe-catalog';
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
  onOpenSaved: () => void;
}) {
  return {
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
    headerRight: () => (
      <Pressable
        onPress={onOpenSaved}
        hitSlop={8}
        style={recipeBrowseStyles.headerHeart}
        accessibilityRole="button"
        accessibilityLabel={copy.curatedMeals.savedMeals}
      >
        <HeartIcon filled={savedCount > 0} size={18} style={recipeBrowseStyles.headerHeartIcon} />
      </Pressable>
    ),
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
  const addMealPlanItem = useBioTwinStore((s) => s.addMealPlanItem);
  const saveMeal = useBioTwinStore((s) => s.saveMeal);
  const unsaveMeal = useBioTwinStore((s) => s.unsaveMeal);
  const [query, setQuery] = useState('');
  const [pendingRecipe, setPendingRecipe] = useState<Recommendation | null>(null);

  const planItems = getMealPlanItems(profile, planDate);
  const savedMeals = getSavedMeals(profile);
  const visible = useMemo(() => filterRecipesByQuery(recipes, query), [recipes, query]);

  const handleAdd = (recipe: Recommendation) => {
    const slots = recipeSlots(recipe);
    const already = plannedSlotsForRecipe(planItems, recipe.id);
    const remaining = slots.filter((item) => !already.includes(item));
    if (remaining.length <= 1) {
      void addMealPlanItem(recipe.id, remaining[0] ?? defaultSlotForRecipe(recipe), planDate);
      return;
    }
    setPendingRecipe(recipe);
  };

  const toggleSave = (recipe: Recommendation) => {
    if (isMealSaved(profile.settings.savedMeals, recipe.id)) {
      void unsaveMeal(recipe.id);
      return;
    }
    void saveMeal(recipe.id, defaultSlotForRecipe(recipe));
  };

  return (
    <>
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

      <View style={styles.list}>
        {visible.length === 0 ? (
          <ThemedText variant="bodySmall" muted>
            {copy.recipes.noResults}
          </ThemedText>
        ) : (
          visible.map((recipe) => (
            <RecipePlanRow
              key={recipe.id}
              recipe={recipe}
              planDate={planDate}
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
          void addMealPlanItem(pendingRecipe.id, slot, planDate);
          setPendingRecipe(null);
        }}
        onClose={() => setPendingRecipe(null)}
      />
      <SavedMealsSheet
        visible={savedOpen}
        profile={profile}
        savedMeals={savedMeals}
        onAdd={(meal) => {
          if (meal.recipeId) {
            void addMealPlanItem(meal.recipeId, meal.defaultSlot, planDate);
          }
        }}
        onUnsave={(recipeId) => void unsaveMeal(recipeId)}
        onClose={onCloseSaved}
      />
    </>
  );
}

export const recipeBrowseStyles = StyleSheet.create({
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
});

const styles = StyleSheet.create({
  search: {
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
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 7,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipCompact: {
    paddingHorizontal: 12,
    paddingVertical: 6,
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
  list: {
    gap: spacing.sm,
  },
});
