import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  LayoutChangeEvent,
  PanResponder,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { SymbolView } from 'expo-symbols';

import { DisplayNumber } from '@/src/components/ui/DisplayNumber';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, palette, radius, spacing } from '@/src/constants/design';
import { getLocalDateKey } from '@/src/features/home/check-in-constants';
import {
  buildSwipeDayStrip,
  dayOffset,
  formatMonthYear,
  isSameDay,
  shiftDate,
  shiftMonth,
} from '@/src/features/meals/day-log';

export type DatePickerTone = 'blush' | 'warm';

const TONE_COLORS = {
  blush: {
    card: colors.surfaceBlush,
    accent: colors.accent,
  },
  warm: {
    card: colors.surfaceWarm,
    accent: palette.sand,
  },
} as const;

interface MealLogDatePickerProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  onMonthChange: (date: Date) => void;
  mealCountsByDate?: Record<string, number>;
  /** Blush matches the nutrition calendar; warm is the meal planner. */
  tone?: DatePickerTone;
}

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const VISIBLE_DAYS = 7;
const STRIP_DAYS = 9;
const SWIPE_THRESHOLD = 36;
const SLIDE_DURATION = 260;

export function MealLogDatePicker({
  selectedDate,
  onSelectDate,
  onMonthChange,
  mealCountsByDate = {},
  tone = 'blush',
}: MealLogDatePickerProps) {
  const toneColors = TONE_COLORS[tone];
  const slotWidthRef = useRef(0);
  const translateX = useRef(new Animated.Value(0)).current;
  const baseOffset = useRef(new Animated.Value(0)).current;
  const isAnimating = useRef(false);
  const skipWindowSyncRef = useRef(false);
  const [windowCenter, setWindowCenter] = useState(selectedDate);

  useEffect(() => {
    if (skipWindowSyncRef.current) return;
    setWindowCenter(selectedDate);
  }, [selectedDate]);

  const days = useMemo(() => buildSwipeDayStrip(windowCenter), [windowCenter]);

  const onStripLayout = (event: LayoutChangeEvent) => {
    slotWidthRef.current = event.nativeEvent.layout.width / VISIBLE_DAYS;
    baseOffset.setValue(-slotWidthRef.current);
  };

  const finishSwipe = useCallback(
    (direction: -1 | 1) => {
      const slot = slotWidthRef.current;
      if (!slot || isAnimating.current) return;

      isAnimating.current = true;
      Animated.timing(translateX, {
        toValue: direction * -slot,
        duration: 180,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }).start(() => {
        translateX.setValue(0);
        setWindowCenter((current) => shiftDate(current, direction));
        isAnimating.current = false;
      });
    },
    [translateX]
  );

  const animateSelectDay = useCallback(
    (day: Date) => {
      const slot = slotWidthRef.current;
      if (!slot) {
        onSelectDate(day);
        setWindowCenter(day);
        return;
      }

      const offset = dayOffset(windowCenter, day);

      if (offset === 0) {
        onSelectDate(day);
        return;
      }

      if (isAnimating.current) return;
      isAnimating.current = true;
      skipWindowSyncRef.current = true;
      onSelectDate(day);

      translateX.stopAnimation((current) => {
        const start = current ?? 0;
        const target = start - offset * slot;

        Animated.timing(translateX, {
          toValue: target,
          duration: SLIDE_DURATION,
          useNativeDriver: true,
          easing: Easing.out(Easing.cubic),
        }).start(() => {
          translateX.setValue(0);
          setWindowCenter(day);
          skipWindowSyncRef.current = false;
          isAnimating.current = false;
        });
      });
    },
    [onSelectDate, translateX, windowCenter]
  );

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dx) > Math.abs(gesture.dy) && Math.abs(gesture.dx) > 8,
        onPanResponderMove: (_, gesture) => {
          if (isAnimating.current) return;
          const slot = slotWidthRef.current;
          if (!slot) return;
          const clamped = Math.max(-slot, Math.min(slot, gesture.dx));
          translateX.setValue(clamped);
        },
        onPanResponderRelease: (_, gesture) => {
          if (isAnimating.current) return;
          const slot = slotWidthRef.current;
          if (!slot) {
            translateX.setValue(0);
            return;
          }

          if (gesture.dx <= -SWIPE_THRESHOLD) {
            finishSwipe(1);
            return;
          }
          if (gesture.dx >= SWIPE_THRESHOLD) {
            finishSwipe(-1);
            return;
          }

          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
            bounciness: 0,
          }).start();
        },
        onPanResponderTerminate: () => {
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
            bounciness: 0,
          }).start();
        },
      }),
    [finishSwipe, translateX]
  );

  return (
    <View style={[styles.card, { backgroundColor: toneColors.card }]}>
      <View style={styles.monthRow}>
        <Pressable
          onPress={() => onMonthChange(shiftMonth(selectedDate, -1))}
          style={styles.navButton}
          accessibilityRole="button"
          accessibilityLabel="Previous month"
        >
          <SymbolView name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }} size={18} tintColor={colors.text} />
        </Pressable>
        <ThemedText variant="subtitle" style={styles.monthLabel}>
          {formatMonthYear(windowCenter)}
        </ThemedText>
        <Pressable
          onPress={() => onMonthChange(shiftMonth(selectedDate, 1))}
          style={styles.navButton}
          accessibilityRole="button"
          accessibilityLabel="Next month"
        >
          <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={18} tintColor={colors.text} />
        </Pressable>
      </View>

      <View style={styles.stripViewport} onLayout={onStripLayout} {...panResponder.panHandlers}>
        <Animated.View
          style={[
            styles.stripTrack,
            {
              transform: [{ translateX: Animated.add(baseOffset, translateX) }],
            },
          ]}
        >
          {days.map((day) => {
            const selected = isSameDay(day, selectedDate);
            const key = getLocalDateKey(day);
            const hasMeals = (mealCountsByDate[key] ?? 0) > 0;

            return (
              <View key={key} style={styles.daySlot}>
                <Pressable
                  onPress={() => animateSelectDay(day)}
                  style={[
                    styles.dayPill,
                    selected && [styles.dayPillSelected, { borderColor: toneColors.accent }],
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                >
                  <ThemedText variant="caption" style={[styles.dayName, selected && styles.dayTextSelected]}>
                    {DAY_LABELS[day.getDay()]}
                  </ThemedText>
                  <DisplayNumber value={day.getDate()} variant="lg" style={styles.dayNumber} />
                  <View
                    style={[
                      styles.dot,
                      { backgroundColor: toneColors.accent },
                      (!hasMeals || selected) && styles.dotHidden,
                    ]}
                  />
                </Pressable>
              </View>
            );
          })}
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    padding: spacing.md,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  monthLabel: {
    letterSpacing: -0.2,
  },
  navButton: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  stripViewport: {
    overflow: 'hidden',
    width: '100%',
  },
  stripTrack: {
    flexDirection: 'row',
    width: `${(STRIP_DAYS / VISIBLE_DAYS) * 100}%`,
  },
  daySlot: {
    width: `${100 / STRIP_DAYS}%`,
    paddingHorizontal: spacing.xs / 2,
  },
  dayPill: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(255,255,255,0.45)',
    gap: 2,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  dayPillSelected: {
    backgroundColor: palette.cream,
  },
  dayName: {
    color: colors.textMuted,
    fontWeight: '500',
  },
  dayNumber: {
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.35,
  },
  dayTextSelected: {
    color: colors.text,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: radius.full,
    marginTop: 2,
  },
  dotHidden: {
    backgroundColor: 'transparent',
  },
});
