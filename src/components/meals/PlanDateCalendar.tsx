import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, fonts, radius, spacing } from '@/src/constants/design';
import {
  formatMonthYear,
  isBeforeDay,
  isSameDay,
  shiftDate,
  shiftMonth,
  startOfLocalDay,
} from '@/src/features/meals/day-log';

function NavChevron({ direction, color }: { direction: 'left' | 'right'; color: string }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24">
      <Path
        d={direction === 'left' ? 'M14 6l-6 6 6 6' : 'M10 6l6 6-6 6'}
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function monthCells(month: Date): Date[] {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const mondayIndex = (first.getDay() + 6) % 7;
  const start = shiftDate(first, -mondayIndex);
  return Array.from({ length: 42 }, (_, index) => shiftDate(start, index));
}

interface PlanDateCalendarProps {
  selectedDate: Date;
  minDate: Date;
  onSelectDate: (date: Date) => void;
  onDone: () => void;
}

export function PlanDateCalendar({
  selectedDate,
  minDate,
  onSelectDate,
  onDone,
}: PlanDateCalendarProps) {
  const [visibleMonth, setVisibleMonth] = useState(() => startOfLocalDay(selectedDate));
  const cells = useMemo(() => monthCells(visibleMonth), [visibleMonth]);
  const minMonth = new Date(minDate.getFullYear(), minDate.getMonth(), 1);
  const viewMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
  const canGoPrev = viewMonth.getTime() > minMonth.getTime();

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Pressable
          onPress={() => canGoPrev && setVisibleMonth((current) => shiftMonth(current, -1))}
          disabled={!canGoPrev}
          style={({ pressed }) => [
            styles.nav,
            !canGoPrev && styles.navDisabled,
            pressed && canGoPrev && styles.navPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Previous month"
        >
          <NavChevron direction="left" color={canGoPrev ? colors.textMuted : colors.textLight} />
        </Pressable>
        <ThemedText variant="body" style={styles.month}>
          {formatMonthYear(visibleMonth)}
        </ThemedText>
        <Pressable
          onPress={() => setVisibleMonth((current) => shiftMonth(current, 1))}
          style={({ pressed }) => [styles.nav, pressed && styles.navPressed]}
          accessibilityRole="button"
          accessibilityLabel="Next month"
        >
          <NavChevron direction="right" color={colors.textMuted} />
        </Pressable>
      </View>

      <View style={styles.weekdays}>
        {WEEKDAYS.map((label) => (
          <View key={label} style={styles.cell}>
            <ThemedText variant="caption" style={styles.weekday}>
              {label}
            </ThemedText>
          </View>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map((date) => {
          const outside = date.getMonth() !== visibleMonth.getMonth();
          const disabled = isBeforeDay(date, minDate);
          const selected = isSameDay(date, selectedDate);
          const today = isSameDay(date, minDate);

          return (
            <Pressable
              key={date.toISOString()}
              onPress={() => {
                if (disabled) return;
                onSelectDate(startOfLocalDay(date));
              }}
              disabled={disabled}
              style={[
                styles.cell,
                styles.day,
                selected && styles.daySelected,
                today && !selected && styles.dayToday,
              ]}
              accessibilityRole="button"
              accessibilityState={{ disabled, selected }}
              accessibilityLabel={date.toLocaleDateString(undefined, {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              })}
            >
              <ThemedText
                variant="caption"
                style={[
                  styles.dayText,
                  outside && styles.dayMuted,
                  disabled && styles.dayMuted,
                  selected && styles.daySelectedText,
                ]}
              >
                {date.getDate()}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.footer}>
        <Pressable
          onPress={onDone}
          style={({ pressed }) => [styles.done, pressed && styles.donePressed]}
          accessibilityRole="button"
          accessibilityLabel="Done"
        >
          <ThemedText variant="caption" style={styles.doneText}>
            Done
          </ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.borderLight,
    padding: spacing.sm,
    gap: spacing.sm,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderLight,
  },
  month: {
    fontFamily: fonts.bodyBold,
    letterSpacing: -0.2,
  },
  nav: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  navPressed: {
    backgroundColor: colors.surfaceWarm,
  },
  navDisabled: {
    opacity: 0.4,
  },
  weekdays: {
    flexDirection: 'row',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: '14.2857%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekday: {
    color: colors.textMuted,
    fontWeight: '500',
  },
  day: {
    height: 36,
    marginVertical: 1,
    borderRadius: radius.sm,
  },
  dayToday: {
    borderWidth: 1,
    borderColor: colors.accent,
  },
  daySelected: {
    backgroundColor: colors.cta,
  },
  dayText: {
    color: colors.text,
    fontSize: 13,
    lineHeight: 16,
  },
  dayMuted: {
    color: colors.textLight,
  },
  daySelectedText: {
    color: colors.ctaText,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingTop: spacing.xs,
  },
  done: {
    backgroundColor: colors.cta,
    borderRadius: radius.sm,
    paddingVertical: 8,
    paddingHorizontal: spacing.md,
  },
  donePressed: {
    opacity: 0.9,
  },
  doneText: {
    color: colors.ctaText,
    fontFamily: fonts.bodyBold,
  },
});
