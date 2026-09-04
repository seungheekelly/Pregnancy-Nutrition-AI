import { Pressable, StyleSheet, View } from 'react-native';

import { FeelingFaceIcon } from '@/src/components/home/FeelingFaceIcon';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, radius, spacing } from '@/src/constants/design';
import { FEELING_OPTIONS } from '@/src/features/home/check-in-constants';
import type { DailyFeeling } from '@/src/types';

interface FeelingCheckInProps {
  selectedFeeling: DailyFeeling | null;
  onSelectFeeling: (feeling: DailyFeeling) => void;
  disabled?: boolean;
  compact?: boolean;
}

export function FeelingCheckIn({ selectedFeeling, onSelectFeeling, disabled, compact }: FeelingCheckInProps) {
  const iconSize = compact ? 28 : 38;

  const renderOption = (option: (typeof FEELING_OPTIONS)[number]) => {
    const selected = selectedFeeling === option.value;
    const iconColor = selected ? colors.ctaText : colors.text;

    return (
      <Pressable
        key={option.value}
        onPress={() => onSelectFeeling(option.value)}
        disabled={disabled}
        style={({ pressed }) => [
          styles.option,
          compact && styles.optionCompact,
          selected && styles.optionSelected,
          pressed && styles.optionPressed,
          disabled && styles.optionDisabled,
        ]}
        accessibilityRole="button"
        accessibilityState={{ selected }}
        accessibilityLabel={option.label}
      >
        <FeelingFaceIcon feeling={option.value} size={iconSize} color={iconColor} strokeWidth={2.2} />
        <ThemedText
          variant="caption"
          style={[styles.label, compact && styles.labelCompact, selected && styles.labelSelected]}
          numberOfLines={2}
        >
          {option.label}
        </ThemedText>
      </Pressable>
    );
  };

  return (
    <View style={styles.wrap}>
      <ThemedText variant={compact ? 'bodySmall' : 'subtitle'} style={styles.title}>
        {compact ? 'How are you feeling?' : 'How are you feeling right now?'}
      </ThemedText>
      {compact ? (
        <View style={styles.grid}>
          <View style={styles.gridRow}>
            {FEELING_OPTIONS.slice(0, 2).map(renderOption)}
          </View>
          <View style={styles.gridRow}>
            {FEELING_OPTIONS.slice(2, 4).map(renderOption)}
          </View>
        </View>
      ) : (
        <View style={styles.options}>{FEELING_OPTIONS.map(renderOption)}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  title: {
    letterSpacing: -0.2,
  },
  options: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  grid: {
    gap: spacing.xs,
  },
  gridRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  option: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm + 2,
    minHeight: 48,
    borderRadius: radius.full,
    borderCurve: 'continuous',
  },
  optionCompact: {
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderCurve: 'continuous',
    minWidth: 0,
  },
  optionSelected: {
    backgroundColor: colors.cta,
  },
  optionPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
  },
  optionDisabled: {
    opacity: 0.6,
  },
  label: {
    textAlign: 'center',
    color: colors.textMuted,
    lineHeight: 15,
  },
  labelCompact: {
    fontSize: 11,
    lineHeight: 13,
  },
  labelSelected: {
    color: colors.ctaText,
    fontWeight: '600',
  },
});
