import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Platform } from 'react-native';

import { AppModal } from '@/src/components/ui/AppModal';
import { Button } from '@/src/components/ui/Button';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, layout, radius, shadows, spacing } from '@/src/constants/design';
import { MEAL_SLOT_LABELS, MEAL_SLOT_OPTIONS, type MealSlot } from '@/src/features/meals/day-log';
import { recipeSlots } from '@/src/features/meals/recipe-catalog';
import type { Recommendation } from '@/src/types';

interface AddToPlanSheetProps {
  visible: boolean;
  recipe: Recommendation | null;
  plannedSlots: MealSlot[];
  currentSlot?: MealSlot;
  mode?: 'add' | 'edit';
  title?: string;
  hint?: string;
  onSelect: (slot: MealSlot) => void;
  onClose: () => void;
}

export function AddToPlanSheet({
  visible,
  recipe,
  plannedSlots,
  currentSlot,
  mode = 'add',
  title,
  hint,
  onSelect,
  onClose,
}: AddToPlanSheetProps) {
  const insets = useSafeAreaInsets();
  const statusBarOffset = Platform.OS === 'web' ? layout.statusBarHeight : insets.top;
  const slots = mode === 'edit' || !recipe ? MEAL_SLOT_OPTIONS : recipeSlots(recipe);
  const heading = title ?? (mode === 'edit' ? copy.curatedMeals.editSlot : copy.curatedMeals.pickSlot);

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
          <ThemedText variant="title" style={styles.title}>
            {heading}
          </ThemedText>
          {(hint ?? recipe?.title) ? (
            <ThemedText variant="bodySmall" muted style={styles.hint}>
              {hint ?? recipe?.title}
            </ThemedText>
          ) : null}

          <View style={styles.slots}>
            {slots.map((slot) => {
              const selected = currentSlot === slot;
              const planned = mode === 'add' && plannedSlots.includes(slot);
              const disabled = planned && !selected;
              return (
                <Pressable
                  key={slot}
                  onPress={() => {
                    if (disabled) return;
                    onSelect(slot);
                  }}
                  style={({ pressed }) => [
                    styles.slot,
                    (planned || selected) && styles.slotPlanned,
                    pressed && !disabled && styles.slotPressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ disabled, selected }}
                  accessibilityLabel={MEAL_SLOT_LABELS[slot]}
                >
                  <ThemedText variant="body" style={planned || selected ? styles.slotPlannedText : undefined}>
                    {MEAL_SLOT_LABELS[slot]}
                  </ThemedText>
                  {selected ? (
                    <ThemedText variant="caption" style={styles.slotPlannedText}>
                      {copy.curatedMeals.inPlan}
                    </ThemedText>
                  ) : planned ? (
                    <ThemedText variant="caption" style={styles.slotPlannedText}>
                      {copy.curatedMeals.addedToPlan}
                    </ThemedText>
                  ) : null}
                </Pressable>
              );
            })}
          </View>

          <Button title="Close" variant="ghost" onPress={onClose} />
        </Animated.View>
      </View>
    </AppModal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(89, 70, 61, 0.28)',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.sm,
    ...shadows.float,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.border,
    marginBottom: spacing.sm,
  },
  title: {
    letterSpacing: -0.3,
  },
  hint: {
    marginBottom: spacing.xs,
  },
  slots: {
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  slot: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
  },
  slotPressed: {
    backgroundColor: colors.surfaceWarm,
  },
  slotPlanned: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.borderLight,
  },
  slotPlannedText: {
    color: colors.accent,
  },
});
