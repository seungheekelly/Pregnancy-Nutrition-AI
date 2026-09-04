import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import { SymbolView } from 'expo-symbols';

import { LogSheetHost } from '@/src/components/home/LogSheetHost';
import { LOG_SHEET_TOP_OFFSET, useLogSheetMotion } from '@/src/components/home/useLogSheetMotion';
import { PlanDateCalendar } from '@/src/components/meals/PlanDateCalendar';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, fonts, layout, radius, spacing } from '@/src/constants/design';
import {
  formatAddToPlanSheetDate,
  isSameDay,
  MEAL_SLOT_LABELS,
  MEAL_SLOT_OPTIONS,
  shiftDate,
  startOfLocalDay,
  type MealSlot,
} from '@/src/features/meals/day-log';
import type { Recommendation } from '@/src/types';

function CalendarIcon({ size = 18, color }: { size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect
        x="4"
        y="6"
        width="16"
        height="14"
        rx="2"
        fill="none"
        stroke={color}
        strokeWidth={1.7}
      />
      <Path d="M8 4v4M16 4v4M4 10h16" fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" />
    </Svg>
  );
}

function ChevronIcon({ up, size = 16, color }: { up?: boolean; size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={up ? 'M6 14l6-6 6 6' : 'M6 10l6 6 6-6'}
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

interface AddToPlanSheetProps {
  visible: boolean;
  recipe: Recommendation | null;
  plannedSlots: MealSlot[];
  currentSlot?: MealSlot;
  mode?: 'add' | 'edit';
  title?: string;
  hint?: string;
  planDate?: Date;
  onPlanDateChange?: (date: Date) => void;
  onSelect: (slot: MealSlot) => void;
  onRemove?: () => void;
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
  planDate,
  onPlanDateChange,
  onSelect,
  onRemove,
  onClose,
}: AddToPlanSheetProps) {
  const insets = useSafeAreaInsets();
  const slots = MEAL_SLOT_OPTIONS;
  const heading = title ?? (mode === 'edit' ? copy.curatedMeals.editSlot : copy.curatedMeals.pickSlot);
  const showDatePicker = mode === 'add' && planDate != null && onPlanDateChange != null;
  const today = useMemo(() => startOfLocalDay(), [visible]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const dateOptions = useMemo(() => {
    const options = Array.from({ length: 14 }, (_, index) => shiftDate(today, index));
    if (planDate && !options.some((date) => isSameDay(date, planDate)) && !isSameDay(planDate, today) && startOfLocalDay(planDate) >= today) {
      return [...options, startOfLocalDay(planDate)].sort((a, b) => a.getTime() - b.getTime());
    }
    return options;
  }, [planDate, today]);
  const { presented, sheetStyle, backdropStyle } = useLogSheetMotion(visible);

  useEffect(() => {
    if (!visible) {
      setDropdownOpen(false);
      setCalendarOpen(false);
    }
  }, [visible]);

  useEffect(() => {
    if (!visible || !planDate || !onPlanDateChange) return;
    if (startOfLocalDay(planDate) < today) onPlanDateChange(today);
  }, [visible, planDate, onPlanDateChange, today]);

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
                  top: layout.statusBarHeight + LOG_SHEET_TOP_OFFSET,
                  paddingBottom: Math.max(insets.bottom, spacing.md) + layout.bottomInsetExtra,
                },
                sheetStyle,
              ]}
            >
          <View style={styles.handle} />
          <ScrollView
            bounces={false}
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled
            showsVerticalScrollIndicator={false}
            style={styles.sheetScroll}
            contentContainerStyle={styles.sheetContent}
          >
          <View style={styles.header}>
            <ThemedText variant="title" style={styles.title}>
              {showDatePicker ? copy.curatedMeals.pickDate : heading}
            </ThemedText>
            <Pressable
              onPress={onClose}
              hitSlop={8}
              style={({ pressed }) => [styles.closeButton, pressed && styles.slotPressed]}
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
          {showDatePicker ? (
            <>
              {(hint ?? recipe?.title) ? (
                <ThemedText variant="bodySmall" muted style={styles.hint}>
                  {hint ?? recipe?.title}
                </ThemedText>
              ) : null}
              <View style={styles.dateField}>
                <View style={styles.dateBubble}>
                  <Pressable
                    onPress={() => {
                      setCalendarOpen(false);
                      setDropdownOpen((open) => !open);
                    }}
                    style={({ pressed }) => [styles.dateTrigger, pressed && styles.slotPressed]}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: dropdownOpen }}
                    accessibilityLabel={formatAddToPlanSheetDate(planDate)}
                  >
                    <ThemedText variant="body" numberOfLines={1} style={styles.dateTriggerText}>
                      {formatAddToPlanSheetDate(planDate)}
                    </ThemedText>
                    <ChevronIcon up={dropdownOpen} color={colors.textMuted} />
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      setDropdownOpen(false);
                      setCalendarOpen((open) => !open);
                    }}
                    style={({ pressed }) => [styles.calendarButton, pressed && styles.slotPressed]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: calendarOpen }}
                    accessibilityLabel={calendarOpen ? 'Close calendar' : 'Open calendar'}
                  >
                    <CalendarIcon color={calendarOpen ? colors.cta : colors.text} />
                  </Pressable>
                </View>

                {dropdownOpen ? (
                  <ScrollView
                    nestedScrollEnabled
                    bounces={false}
                    style={styles.dropdown}
                    contentContainerStyle={styles.dropdownContent}
                  >
                    {dateOptions.map((date) => {
                      const selected = isSameDay(date, planDate);
                      return (
                        <Pressable
                          key={date.toISOString()}
                          onPress={() => {
                            onPlanDateChange(date);
                            setDropdownOpen(false);
                          }}
                          style={({ pressed }) => [
                            styles.dropdownItem,
                            selected && styles.dropdownItemSelected,
                            pressed && styles.slotPressed,
                          ]}
                          accessibilityRole="button"
                          accessibilityState={{ selected }}
                          accessibilityLabel={formatAddToPlanSheetDate(date)}
                        >
                          <ThemedText variant="body" style={selected ? styles.dateSelectedText : undefined}>
                            {formatAddToPlanSheetDate(date)}
                          </ThemedText>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                ) : null}

                {calendarOpen ? (
                  <PlanDateCalendar
                    selectedDate={planDate}
                    minDate={today}
                    onSelectDate={onPlanDateChange}
                    onDone={() => setCalendarOpen(false)}
                  />
                ) : null}
              </View>
              <ThemedText variant="title" style={styles.mealTypeHeading}>
                {heading}
              </ThemedText>
            </>
          ) : (
            <>
              {(hint ?? recipe?.title) ? (
                <ThemedText variant="bodySmall" muted style={styles.hint}>
                  {hint ?? recipe?.title}
                </ThemedText>
              ) : null}
            </>
          )}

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

          {onRemove ? (
            <Pressable
              onPress={onRemove}
              style={({ pressed }) => [styles.removeButton, pressed && styles.removePressed]}
              accessibilityRole="button"
              accessibilityLabel={copy.curatedMeals.removeFromPlanLink}
            >
              <ThemedText variant="bodySmall" style={styles.removeText}>
                {copy.curatedMeals.removeFromPlanLink}
              </ThemedText>
            </Pressable>
          ) : null}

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
    backgroundColor: 'rgba(47, 47, 47, 0.28)',
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderCurve: 'continuous',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    overflow: 'hidden',
  },
  sheetScroll: {
    flex: 1,
  },
  sheetContent: {
    gap: spacing.sm,
    paddingBottom: spacing.xs,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.border,
    marginBottom: spacing.sm,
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
  mealTypeHeading: {
    fontFamily: fonts.bodyBold,
    fontWeight: '400',
    letterSpacing: -0.3,
  },
  closeButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: {
    marginBottom: spacing.xs,
  },
  dateField: {
    gap: spacing.sm,
    paddingBottom: spacing.sm,
  },
  dateBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 48,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
  },
  dateTrigger: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingRight: spacing.sm,
  },
  dateTriggerText: {
    flex: 1,
  },
  calendarButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropdown: {
    maxHeight: 220,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  dropdownContent: {
    paddingVertical: spacing.xs,
  },
  dropdownItem: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    justifyContent: 'center',
  },
  dropdownItemSelected: {
    backgroundColor: colors.surfaceMuted,
  },
  dateSelectedText: {
    color: colors.accent,
  },
  slots: {
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  slot: {
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 48,
    borderRadius: radius.full,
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
  removeButton: {
    alignSelf: 'center',
    paddingVertical: spacing.sm,
  },
  removePressed: {
    opacity: 0.7,
  },
  removeText: {
    textDecorationLine: 'underline',
  },
});
