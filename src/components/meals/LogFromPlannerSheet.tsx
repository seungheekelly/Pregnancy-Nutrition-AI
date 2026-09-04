import { useMemo } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { SymbolView } from 'expo-symbols';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SuggestionPhoto } from '@/src/components/home/SuggestionCard';
import { LogSheetHost } from '@/src/components/home/LogSheetHost';
import { useLogSheetMotion } from '@/src/components/home/useLogSheetMotion';
import { MealsSectionHeading } from '@/src/components/meals/MealsSectionHeading';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, layout, radius, shadows, spacing } from '@/src/constants/design';
import { MEAL_SLOT_LABELS, MEAL_SLOT_OPTIONS } from '@/src/features/meals/day-log';
import {
  getHydratedRecipeById,
  getMealPlanItems,
  getSavedMeals,
  groupPlanBySlot,
  isCustomPlanItem,
} from '@/src/features/meals/recipe-catalog';
import type { BioDigitalTwin, MealPlanItem, SavedMeal } from '@/src/types';

interface LogFromPlannerSheetProps {
  visible: boolean;
  profile: BioDigitalTwin;
  planDate: Date;
  onSelectPlanItem: (item: MealPlanItem) => void;
  onSelectSavedMeal: (meal: SavedMeal) => void;
  onClose: () => void;
}

export function LogFromPlannerSheet({
  visible,
  profile,
  planDate,
  onSelectPlanItem,
  onSelectSavedMeal,
  onClose,
}: LogFromPlannerSheetProps) {
  const insets = useSafeAreaInsets();
  const statusBarOffset = Platform.OS === 'web' ? layout.statusBarHeight : insets.top;
  const { presented, sheetStyle, backdropStyle } = useLogSheetMotion(visible);

  const planItems = useMemo(() => getMealPlanItems(profile, planDate), [profile, planDate]);
  const planBySlot = useMemo(() => groupPlanBySlot(planItems), [planItems]);
  const savedMeals = useMemo(() => getSavedMeals(profile), [profile]);
  const hasPlanItems = planItems.length > 0;
  const hasSavedMeals = savedMeals.length > 0;

  return (
    <LogSheetHost visible={visible} presented={presented} onRequestClose={onClose}>
      <View style={styles.overlay}>
        {presented ? (
          <>
            <Animated.View style={[styles.backdrop, backdropStyle]}>
              <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Dismiss" />
            </Animated.View>
            <Animated.View
              style={[
                styles.sheet,
                {
                  marginTop: statusBarOffset + 10,
                  paddingBottom: Math.max(insets.bottom, spacing.md) + layout.bottomInsetExtra,
                },
                sheetStyle,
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
                <View style={styles.header}>
                  <ThemedText variant="title" style={styles.title}>
                    {copy.logging.logFromPlannerTitle}
                  </ThemedText>
                  <Pressable
                    onPress={onClose}
                    hitSlop={8}
                    style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}
                    accessibilityRole="button"
                    accessibilityLabel="Close"
                  >
                    <SymbolView
                      name={{ ios: 'xmark', android: 'close', web: 'close' }}
                      size={18}
                      tintColor={colors.text}
                    />
                  </Pressable>
                </View>

                <View style={styles.sections}>
                  <View style={styles.section}>
                    {!hasPlanItems ? (
                      <ThemedText variant="bodySmall" muted style={styles.sectionEmpty}>
                        {copy.logging.logFromPlannerPlanEmpty}
                      </ThemedText>
                    ) : (
                      <View style={styles.planBody}>
                        {MEAL_SLOT_OPTIONS.map((slot) => {
                          const items = planBySlot[slot];
                          if (items.length === 0) return null;
                          return (
                            <View key={slot} style={styles.planSlot}>
                              <ThemedText variant="labelCaps" muted>
                                {MEAL_SLOT_LABELS[slot]}
                              </ThemedText>
                              {items.map((item) => (
                                <PlannerLogRow
                                  key={item.id}
                                  item={item}
                                  profile={profile}
                                  onSelect={() => onSelectPlanItem(item)}
                                />
                              ))}
                            </View>
                          );
                        })}
                      </View>
                    )}
                  </View>

                  <View style={styles.section}>
                    <MealsSectionHeading>{copy.logging.logFromPlannerSavedSection}</MealsSectionHeading>
                    {!hasSavedMeals ? (
                      <ThemedText variant="bodySmall" muted style={styles.sectionEmpty}>
                        {copy.curatedMeals.savedEmpty}
                      </ThemedText>
                    ) : (
                      <View style={styles.savedList}>
                        {savedMeals.map((meal) => (
                          <SavedMealLogRow
                            key={meal.id}
                            meal={meal}
                            profile={profile}
                            onSelect={() => onSelectSavedMeal(meal)}
                          />
                        ))}
                      </View>
                    )}
                  </View>
                </View>
              </ScrollView>
            </Animated.View>
          </>
        ) : null}
      </View>
    </LogSheetHost>
  );
}

function PlannerLogRow({
  item,
  profile,
  onSelect,
}: {
  item: MealPlanItem;
  profile: BioDigitalTwin;
  onSelect: () => void;
}) {
  if (isCustomPlanItem(item) && item.customTitle) {
    return (
      <MealLogRow
        title={item.customTitle}
        subtitle={copy.curatedMeals.customMealCaption}
        onSelect={onSelect}
        custom
      />
    );
  }

  const recipe = item.recipeId ? getHydratedRecipeById(item.recipeId, profile) : undefined;
  if (!recipe) return null;

  return (
    <MealLogRow
      title={recipe.title}
      subtitle={recipe.prepTime}
      onSelect={onSelect}
      recipe={recipe}
    />
  );
}

function SavedMealLogRow({
  meal,
  profile,
  onSelect,
}: {
  meal: SavedMeal;
  profile: BioDigitalTwin;
  onSelect: () => void;
}) {
  if (meal.customTitle && !meal.recipeId) {
    return (
      <MealLogRow
        title={meal.customTitle}
        subtitle={`${MEAL_SLOT_LABELS[meal.defaultSlot]} · ${copy.curatedMeals.customMealCaption}`}
        onSelect={onSelect}
        custom
      />
    );
  }

  const recipe = meal.recipeId ? getHydratedRecipeById(meal.recipeId, profile) : undefined;
  if (!recipe) return null;

  const subtitle = [MEAL_SLOT_LABELS[meal.defaultSlot], recipe.prepTime].filter(Boolean).join(' · ');

  return (
    <MealLogRow title={recipe.title} subtitle={subtitle} onSelect={onSelect} recipe={recipe} />
  );
}

function MealLogRow({
  title,
  subtitle,
  onSelect,
  recipe,
  custom = false,
}: {
  title: string;
  subtitle?: string;
  onSelect: () => void;
  recipe?: ReturnType<typeof getHydratedRecipeById>;
  custom?: boolean;
}) {
  return (
    <Pressable
      onPress={onSelect}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      accessibilityRole="button"
      accessibilityLabel={`Log ${title}`}
    >
      {custom ? (
        <View style={styles.customMark}>
          <ThemedText variant="bodySmall" style={styles.customMarkText}>
            +
          </ThemedText>
        </View>
      ) : recipe ? (
        <SuggestionPhoto recommendation={recipe} size={56} cornerRadius={radius.md} />
      ) : null}
      <View style={styles.rowCopy}>
        <ThemedText variant="body">{title}</ThemedText>
        {subtitle ? (
          <ThemedText variant="caption" muted numberOfLines={1}>
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
      <SymbolView
        name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
        size={16}
        tintColor={colors.textLight}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(47, 47, 47, 0.28)',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderCurve: 'continuous',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    flex: 1,
    ...shadows.float,
    zIndex: 2,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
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
    paddingBottom: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
    letterSpacing: -0.3,
  },
  closeButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
  sections: {
    gap: spacing.lg,
    paddingTop: spacing.xs,
  },
  section: {
    gap: spacing.sm,
  },
  sectionEmpty: {
    lineHeight: 20,
  },
  planBody: {
    gap: spacing.md,
  },
  planSlot: {
    gap: spacing.sm,
  },
  savedList: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.borderLight,
    backgroundColor: colors.background,
  },
  rowPressed: {
    opacity: 0.9,
  },
  rowCopy: {
    flex: 1,
    gap: 2,
  },
  customMark: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.backgroundWarm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customMarkText: {
    color: colors.accent,
    fontWeight: '600',
  },
});
