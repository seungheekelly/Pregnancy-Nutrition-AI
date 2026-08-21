import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Platform } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { SuggestionPhoto } from '@/src/components/home/SuggestionCard';
import { HeartIcon } from '@/src/components/meals/HeartIcon';
import { PlusIcon } from '@/src/components/meals/PlusIcon';
import { AppModal } from '@/src/components/ui/AppModal';
import { Button } from '@/src/components/ui/Button';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, layout, radius, shadows, spacing } from '@/src/constants/design';
import { MEAL_SLOT_LABELS } from '@/src/features/meals/day-log';
import { getHydratedRecipeById } from '@/src/features/meals/recipe-catalog';
import type { BioDigitalTwin, SavedMeal } from '@/src/types';

interface SavedMealsSheetProps {
  visible: boolean;
  profile: BioDigitalTwin;
  savedMeals: SavedMeal[];
  /** Recipe IDs already on the date being planned. Omit on pages without a selected plan date. */
  plannedRecipeIds?: string[];
  onAdd: (meal: SavedMeal) => void;
  onUnsave: (recipeId: string) => void;
  onTypeMeal?: () => void;
  onClose: () => void;
}

export function SavedMealsSheet({
  visible,
  profile,
  savedMeals,
  plannedRecipeIds = [],
  onAdd,
  onUnsave,
  onTypeMeal,
  onClose,
}: SavedMealsSheetProps) {
  const insets = useSafeAreaInsets();
  const statusBarOffset = Platform.OS === 'web' ? layout.statusBarHeight : insets.top;

  return (
    <AppModal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Dismiss" />
        <Animated.View
          entering={SlideInDown.springify().damping(18).stiffness(180)}
          exiting={SlideOutDown.duration(220)}
          style={[
            styles.sheet,
            {
              marginTop: statusBarOffset + 10,
              paddingBottom: Math.max(insets.bottom, spacing.md) + layout.bottomInsetExtra,
            },
          ]}
        >
          <View style={styles.handle} />
          <ScrollView
            bounces={false}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={styles.sheetScroll}
            contentContainerStyle={styles.sheetContent}
          >
            <ThemedText variant="title" style={styles.title}>
              {copy.curatedMeals.savedMeals}
            </ThemedText>

            {savedMeals.length === 0 ? (
              <ThemedText variant="bodySmall" muted style={styles.empty}>
                {copy.curatedMeals.savedEmpty}
              </ThemedText>
            ) : (
              savedMeals.map((meal) => {
                const recipe = meal.recipeId
                  ? getHydratedRecipeById(meal.recipeId, profile)
                  : undefined;
                const title = recipe?.title ?? meal.customTitle ?? 'Meal';
                const planned = meal.recipeId ? plannedRecipeIds.includes(meal.recipeId) : false;

                return (
                  <View key={meal.id} style={styles.row}>
                    {recipe ? (
                      <SuggestionPhoto recommendation={recipe} size={56} />
                    ) : (
                      <View style={styles.customMark} />
                    )}
                    <View style={styles.copy}>
                      <ThemedText variant="body" numberOfLines={1}>
                        {title}
                      </ThemedText>
                      <ThemedText variant="caption" muted>
                        {MEAL_SLOT_LABELS[meal.defaultSlot]}
                      </ThemedText>
                    </View>
                    <View style={styles.actions}>
                      <Pressable
                        onPress={() => {
                          if (planned) return;
                          onAdd(meal);
                        }}
                        disabled={planned}
                        style={({ pressed }) => [
                          styles.iconButton,
                          planned && styles.iconButtonPlanned,
                          pressed && !planned && styles.pressed,
                        ]}
                        accessibilityRole="button"
                        accessibilityState={{ disabled: planned }}
                        accessibilityLabel={planned ? copy.curatedMeals.inPlan : copy.curatedMeals.addSaved}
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
                      {meal.recipeId ? (
                        <Pressable
                          onPress={() => onUnsave(meal.recipeId!)}
                          style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
                          accessibilityRole="button"
                          accessibilityLabel="Unsave meal"
                        >
                          <HeartIcon filled size={16} style={styles.heartIcon} />
                        </Pressable>
                      ) : null}
                    </View>
                  </View>
                );
              })
            )}

            {onTypeMeal ? (
              <Pressable
                onPress={onTypeMeal}
                style={({ pressed }) => [styles.typeMeal, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel={copy.curatedMeals.addCustom}
              >
                <ThemedText variant="bodySmall" style={styles.typeMealText}>
                  {copy.curatedMeals.addCustom}
                </ThemedText>
              </Pressable>
            ) : null}

            <Button title="Close" variant="ghost" onPress={onClose} />
          </ScrollView>
        </Animated.View>
      </View>
    </AppModal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(20, 16, 14, 0.35)',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    flex: 1,
    ...shadows.float,
    zIndex: 2,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.border,
    marginBottom: spacing.sm,
  },
  sheetScroll: {
    flex: 1,
  },
  sheetContent: {
    gap: spacing.sm,
    paddingBottom: spacing.xs,
  },
  title: {
    letterSpacing: -0.3,
  },
  empty: {
    paddingVertical: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  copy: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  customMark: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceWarm,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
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
  typeMeal: {
    alignSelf: 'flex-start',
    paddingVertical: spacing.sm,
  },
  typeMealText: {
    color: colors.accent,
    fontWeight: '500',
  },
  pressed: {
    opacity: 0.8,
  },
});
