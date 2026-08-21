import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppModal } from '@/src/components/ui/AppModal';
import { Button } from '@/src/components/ui/Button';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, fonts, layout, radius, shadows, spacing } from '@/src/constants/design';
import { MEAL_SLOT_LABELS, MEAL_SLOT_OPTIONS, type MealSlot } from '@/src/features/meals/day-log';

interface AddCustomMealSheetProps {
  visible: boolean;
  slot?: MealSlot | null;
  onAdd: (title: string, slot: MealSlot) => void;
  onClose: () => void;
}

export function AddCustomMealSheet({ visible, slot, onAdd, onClose }: AddCustomMealSheetProps) {
  const insets = useSafeAreaInsets();
  const statusBarOffset = Platform.OS === 'web' ? layout.statusBarHeight : insets.top;
  const [title, setTitle] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<MealSlot>(slot ?? 'breakfast');

  useEffect(() => {
    if (!visible) return;
    setTitle('');
    setSelectedSlot(slot ?? 'breakfast');
  }, [visible, slot]);

  const canAdd = title.trim().length > 0;

  const submit = () => {
    if (!canAdd) return;
    onAdd(title.trim(), selectedSlot);
  };

  return (
    <AppModal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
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
            {copy.curatedMeals.addCustomTitle}
          </ThemedText>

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
            value={title}
            onChangeText={setTitle}
            placeholder={copy.curatedMeals.addCustomPlaceholder}
            placeholderTextColor={colors.textLight}
            style={styles.input}
            autoFocus={visible}
            autoCorrect
            returnKeyType="done"
            onSubmitEditing={submit}
            accessibilityLabel={copy.curatedMeals.addCustomPlaceholder}
          />

          <Button
            title={copy.curatedMeals.addCustomCta}
            onPress={submit}
            disabled={!canAdd}
          />
          <Button title="Close" variant="ghost" onPress={onClose} />
        </Animated.View>
      </KeyboardAvoidingView>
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
  slots: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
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
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.md,
    fontSize: 16,
    lineHeight: 24,
    color: colors.text,
    backgroundColor: colors.surface,
    fontFamily: fonts.body,
    marginBottom: spacing.xs,
  },
});
