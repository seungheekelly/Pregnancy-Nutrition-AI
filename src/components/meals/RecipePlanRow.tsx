import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { SuggestionPhoto } from '@/src/components/home/SuggestionCard';
import { HeartIcon } from '@/src/components/meals/HeartIcon';
import { PlusIcon } from '@/src/components/meals/PlusIcon';
import { RecipeTags } from '@/src/components/meals/RecipeTags';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, radius, spacing } from '@/src/constants/design';
import { getLocalDateKey } from '@/src/features/home/check-in-constants';
import { MEAL_SLOT_LABELS } from '@/src/features/meals/day-log';
import { recipeSlots } from '@/src/features/meals/recipe-catalog';
import type { MealSlot, Recommendation } from '@/src/types';

interface RecipePlanRowProps {
  recipe: Recommendation;
  planned?: boolean;
  planDate?: Date;
  saved?: boolean;
  labeled?: boolean;
  onAdd?: () => void;
  onRemove?: () => void;
  onToggleSave?: () => void;
}

export function RecipePlanRow({
  recipe,
  planned = false,
  planDate,
  saved = false,
  labeled = false,
  onAdd,
  onRemove,
  onToggleSave,
}: RecipePlanRowProps) {
  const slots = recipeSlots(recipe);
  const slotLabel = slots.map((slot: MealSlot) => MEAL_SLOT_LABELS[slot]).join(' · ');

  const goToRecipe = () =>
    router.push({
      pathname: '/recipe/[id]',
      params: planDate
        ? { id: recipe.id, date: getLocalDateKey(planDate) }
        : { id: recipe.id },
    });

  return (
    <View style={[styles.row, onAdd && styles.suggested]}>
      <View style={styles.main}>
        <Pressable
          onPress={goToRecipe}
          style={({ pressed }) => pressed && styles.pressed}
          accessibilityRole="button"
          accessibilityLabel={recipe.title}
        >
          <SuggestionPhoto recommendation={recipe} size={72} />
        </Pressable>
        <View style={styles.copy}>
          <Pressable onPress={goToRecipe} style={({ pressed }) => pressed && styles.pressed}>
            <ThemedText variant="body">{recipe.title}</ThemedText>
          </Pressable>
          {onAdd ? (
            <ThemedText variant="caption" muted numberOfLines={1}>
              {slotLabel}
              {recipe.prepTime ? ` · ${recipe.prepTime}` : ''}
            </ThemedText>
          ) : recipe.prepTime ? (
            <ThemedText variant="caption" muted numberOfLines={1}>
              {recipe.prepTime}
            </ThemedText>
          ) : null}
          <RecipeTags
            recipe={recipe}
            compact
            dense
            fallback={
              <ThemedText variant="bodySmall" muted numberOfLines={2}>
                {recipe.description}
              </ThemedText>
            }
          />
          {labeled && (onToggleSave || onAdd) ? (
            <View style={styles.pills}>
              {onToggleSave ? (
                <Pressable
                  onPress={onToggleSave}
                  style={({ pressed }) => [styles.pill, saved && styles.pillActive, pressed && styles.actionPressed]}
                  accessibilityRole="button"
                  accessibilityLabel={saved ? copy.curatedMeals.savedMeal : copy.curatedMeals.saveMeal}
                >
                  <HeartIcon filled={saved} size={12} />
                  <ThemedText variant="caption" style={styles.pillText}>
                    {saved ? copy.curatedMeals.savedMeal : copy.curatedMeals.saveMeal}
                  </ThemedText>
                </Pressable>
              ) : null}
              {onAdd ? (
                <Pressable
                  onPress={onAdd}
                  disabled={planned}
                  style={({ pressed }) => [
                    styles.pill,
                    planned && styles.pillActive,
                    pressed && !planned && styles.actionPressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: planned }}
                  accessibilityLabel={planned ? copy.curatedMeals.addedToPlan : copy.curatedMeals.addToPlan}
                >
                  <ThemedText variant="caption" style={styles.pillText}>
                    {planned ? copy.curatedMeals.addedToPlan : copy.curatedMeals.addToPlan}
                  </ThemedText>
                </Pressable>
              ) : null}
            </View>
          ) : null}
        </View>
      </View>
      {labeled ? null : (
      <View style={styles.actions}>
        {onToggleSave ? (
          <Pressable
            onPress={onToggleSave}
            style={({ pressed }) => [styles.iconButton, pressed && styles.actionPressed]}
            accessibilityRole="button"
            accessibilityLabel={saved ? 'Unsave meal' : 'Save meal'}
          >
            <HeartIcon filled={saved} size={16} style={styles.heartIcon} />
          </Pressable>
        ) : null}
        {onAdd ? (
          <Pressable
            onPress={onAdd}
            disabled={planned}
            style={({ pressed }) => [
              styles.iconButton,
              planned && styles.iconButtonPlanned,
              pressed && !planned && styles.actionPressed,
            ]}
            accessibilityRole="button"
            accessibilityState={{ disabled: planned }}
            accessibilityLabel={planned ? copy.curatedMeals.addedToPlan : copy.curatedMeals.addToPlan}
          >
            {planned ? (
              <SymbolView
                name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                size={16}
                weight="medium"
                tintColor={colors.plus}
              />
            ) : (
              <PlusIcon size={16} />
            )}
          </Pressable>
        ) : null}
        {onRemove ? (
          <Pressable
            onPress={onRemove}
            style={({ pressed }) => [styles.iconButton, pressed && styles.actionPressed]}
            accessibilityRole="button"
            accessibilityLabel={copy.curatedMeals.removeFromPlan}
          >
            <SymbolView
              name={{ ios: 'trash', android: 'delete_outline', web: 'delete_outline' }}
              size={16}
              tintColor={colors.textMuted}
            />
          </Pressable>
        ) : null}
      </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  suggested: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
  },
  main: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  pressed: {
    opacity: 0.92,
  },
  copy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  customMark: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceWarm,
    borderWidth: 1,
    borderColor: colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customMarkText: {
    color: colors.accent,
    fontSize: 22,
    lineHeight: 26,
    fontWeight: '500',
  },
  pills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    paddingTop: spacing.xs,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 5,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceWarm,
  },
  pillActive: {
    borderColor: colors.borderLight,
    backgroundColor: colors.accentLight,
  },
  pillText: {
    color: colors.accent,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  iconButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonPlanned: {
    opacity: 0.55,
  },
  heartIcon: {
    marginTop: 1,
  },
  actionPressed: {
    opacity: 0.8,
  },
});

interface CustomPlanRowProps {
  title: string;
  onRemove: () => void;
}

export function CustomPlanRow({ title, onRemove }: CustomPlanRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.main}>
        <View style={styles.customMark}>
          <ThemedText variant="bodySmall" style={styles.customMarkText}>
            +
          </ThemedText>
        </View>
        <View style={styles.copy}>
          <ThemedText variant="body">{title}</ThemedText>
          <ThemedText variant="caption" muted>
            {copy.curatedMeals.customMealCaption}
          </ThemedText>
        </View>
      </View>
      <Pressable
        onPress={onRemove}
        style={({ pressed }) => [styles.iconButton, pressed && styles.actionPressed]}
        accessibilityRole="button"
        accessibilityLabel={copy.curatedMeals.removeFromPlan}
      >
        <SymbolView
          name={{ ios: 'trash', android: 'delete_outline', web: 'delete_outline' }}
          size={16}
          tintColor={colors.textMuted}
        />
      </Pressable>
    </View>
  );
}
