import { Pressable, StyleSheet, View } from 'react-native';

import { FeelingFaceIcon } from '@/src/components/home/FeelingFaceIcon';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, spacing } from '@/src/constants/design';
import { FEELING_OPTIONS } from '@/src/features/home/check-in-constants';
import type { DailyFeeling } from '@/src/types';

interface FeelingCheckInProps {
  selectedFeeling: DailyFeeling | null;
  onSelectFeeling: (feeling: DailyFeeling) => void;
  disabled?: boolean;
}

export function FeelingCheckIn({ selectedFeeling, onSelectFeeling, disabled }: FeelingCheckInProps) {
  return (
    <View style={styles.wrap}>
      <ThemedText variant="subtitle" style={styles.title}>
        How are you feeling right now?
      </ThemedText>
      <View style={styles.options}>
        {FEELING_OPTIONS.map((option) => {
          const selected = selectedFeeling === option.value;
          const iconColor = selected ? colors.ctaText : colors.text;

          return (
            <Pressable
              key={option.value}
              onPress={() => onSelectFeeling(option.value)}
              disabled={disabled}
              style={({ pressed }) => [
                styles.option,
                selected && styles.optionSelected,
                pressed && styles.optionPressed,
                disabled && styles.optionDisabled,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={option.label}
            >
              <FeelingFaceIcon feeling={option.value} size={38} color={iconColor} strokeWidth={2.2} />
              <ThemedText
                variant="caption"
                style={[styles.label, selected && styles.labelSelected]}
                numberOfLines={2}
              >
                {option.label}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.md,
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
  option: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm + 2,
    borderRadius: 16,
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
  labelSelected: {
    color: colors.ctaText,
    fontWeight: '600',
  },
});
