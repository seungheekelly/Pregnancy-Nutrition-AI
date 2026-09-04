import { useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';

import { LogSheetHost } from '@/src/components/home/LogSheetHost';
import { useLogSheetMotion } from '@/src/components/home/useLogSheetMotion';
import { CustomPlanRow, RecipePlanRow } from '@/src/components/meals/RecipePlanRow';
import { Button } from '@/src/components/ui/Button';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { capsule, colors, fonts, layout, radius, shadows, spacing } from '@/src/constants/design';
import { MEAL_SLOT_LABELS, MEAL_SLOT_OPTIONS, type MealSlot } from '@/src/features/meals/day-log';
import { getHydratedRecipeById } from '@/src/features/meals/recipe-catalog';
import type { BioDigitalTwin, SavedMeal } from '@/src/types';

interface SavedMealsSheetProps {
  visible: boolean;
  profile: BioDigitalTwin;
  savedMeals: SavedMeal[];
  /** Recipe IDs already on the date being planned. Omit on pages without a selected plan date. */
  plannedRecipeIds?: string[];
  getPlannedSlots?: (recipeId: string) => MealSlot[];
  planDate?: Date;
  mode?: 'view' | 'add';
  onAdd?: (meal: SavedMeal, slot: MealSlot) => void;
  onAddCustom?: (title: string, slot: MealSlot) => void;
  onUnsave: (recipeId: string) => void;
  onClose: () => void;
}

export function SavedMealsSheet({
  visible,
  profile,
  savedMeals,
  plannedRecipeIds = [],
  getPlannedSlots,
  planDate,
  mode = 'view',
  onAdd,
  onAddCustom,
  onUnsave,
  onClose,
}: SavedMealsSheetProps) {
  const insets = useSafeAreaInsets();
  const statusBarOffset = Platform.OS === 'web' ? layout.statusBarHeight : insets.top;
  const { presented, sheetStyle, backdropStyle } = useLogSheetMotion(visible);
  const [customTitle, setCustomTitle] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<MealSlot>('breakfast');

  useEffect(() => {
    if (!visible) return;
    setCustomTitle('');
    setSelectedSlot('breakfast');
  }, [visible]);

  const canAddCustom = customTitle.trim().length > 0;

  const submitCustom = () => {
    if (!canAddCustom || !onAddCustom) return;
    onAddCustom(customTitle.trim(), selectedSlot);
    setCustomTitle('');
  };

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
                {mode === 'add' ? copy.curatedMeals.addCustomTitle : copy.curatedMeals.savedMeals}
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

            {mode === 'add' && onAddCustom ? (
              <View style={styles.customForm}>
                <View style={styles.slots}>
                  {MEAL_SLOT_OPTIONS.map((option) => {
                    const selected = selectedSlot === option;
                    return (
                      <Pressable
                        key={option}
                        onPress={() => setSelectedSlot(option)}
                        style={[styles.slotChip, selected && styles.slotChipSelected]}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                      >
                        <ThemedText
                          variant="bodySmall"
                          style={selected ? styles.slotChipTextSelected : undefined}
                        >
                          {MEAL_SLOT_LABELS[option]}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>
                <TextInput
                  value={customTitle}
                  onChangeText={setCustomTitle}
                  placeholder={copy.curatedMeals.addCustomPlaceholder}
                  placeholderTextColor={colors.textLight}
                  style={styles.input}
                  autoCorrect
                  returnKeyType="done"
                  onSubmitEditing={submitCustom}
                  accessibilityLabel={copy.curatedMeals.addCustomPlaceholder}
                />
                <Button
                  title={copy.curatedMeals.addCustomCta}
                  onPress={submitCustom}
                  disabled={!canAddCustom}
                />
              </View>
            ) : null}

            {mode === 'add' ? (
              <ThemedText variant="labelCaps" style={styles.savedHeading}>
                {copy.curatedMeals.addFromSavedMeals}
              </ThemedText>
            ) : null}

            {savedMeals.length === 0 ? (
              <ThemedText variant="bodySmall" muted style={styles.empty}>
                {copy.curatedMeals.savedEmpty}
              </ThemedText>
            ) : (
              savedMeals.map((meal) => {
                const recipe = meal.recipeId
                  ? getHydratedRecipeById(meal.recipeId, profile)
                  : undefined;
                const planned = meal.recipeId ? plannedRecipeIds.includes(meal.recipeId) : false;
                const plannedSlots =
                  meal.recipeId && getPlannedSlots ? getPlannedSlots(meal.recipeId) : [];

                if (recipe) {
                  return (
                    <RecipePlanRow
                      key={meal.id}
                      recipe={recipe}
                      planned={planned}
                      plannedSlots={plannedSlots}
                      planDate={planDate}
                      saved
                      onToggleSave={() => onUnsave(meal.recipeId!)}
                      onAdd={onAdd ? (slot) => onAdd(meal, slot) : undefined}
                    />
                  );
                }

                return (
                  <CustomPlanRow
                    key={meal.id}
                    title={meal.customTitle ?? 'Meal'}
                    currentSlot={meal.defaultSlot}
                    onAdd={onAdd ? (slot) => onAdd(meal, slot) : undefined}
                  />
                );
              })
            )}
          </ScrollView>
            </Animated.View>
          </>
        ) : null}
      </View>
    </LogSheetHost>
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
    borderCurve: 'continuous',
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
  customForm: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  slots: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  slotChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  slotChipSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentLight,
  },
  slotChipTextSelected: {
    color: colors.accentDark,
    fontWeight: '500',
  },
  input: {
    ...capsule,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.md,
    fontSize: 16,
    lineHeight: 24,
    color: colors.text,
    backgroundColor: colors.surface,
    fontFamily: fonts.body,
  },
  savedHeading: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 1.8,
    color: 'rgba(47, 47, 47, 0.78)',
    paddingTop: spacing.lg,
  },
  empty: {
    paddingVertical: spacing.md,
  },
  pressed: {
    opacity: 0.8,
  },
});
