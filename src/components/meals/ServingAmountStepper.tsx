import { Pressable, StyleSheet, View } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { DisplayNumber } from '@/src/components/ui/DisplayNumber';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, fonts, radius, spacing } from '@/src/constants/design';

interface ServingAmountStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label?: string;
}

export function ServingAmountStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  label,
}: ServingAmountStepperProps) {
  return (
    <View style={styles.block}>
      <View style={styles.row}>
        {label ? (
          <ThemedText variant="bodySmall" style={styles.label}>
            {label}
          </ThemedText>
        ) : null}
        <View style={styles.stepper}>
        <Pressable
          onPress={() => onChange(Math.max(min, value - 1))}
          style={styles.stepperButton}
          accessibilityRole="button"
          accessibilityLabel="Decrease serving amount"
          disabled={value <= min}
        >
          <SymbolView
            name={{ ios: 'minus', android: 'remove', web: 'remove' }}
            size={16}
            tintColor={value <= min ? colors.textLight : colors.text}
          />
        </Pressable>
        <DisplayNumber value={value} variant="md" />
        <Pressable
          onPress={() => onChange(Math.min(max, value + 1))}
          style={styles.stepperButton}
          accessibilityRole="button"
          accessibilityLabel="Increase serving amount"
          disabled={value >= max}
        >
          <SymbolView
            name={{ ios: 'plus', android: 'add', web: 'add' }}
            size={16}
            tintColor={value >= max ? colors.textLight : colors.text}
          />
        </Pressable>
      </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  label: {
    flex: 1,
    fontFamily: fonts.bodyBold,
    color: colors.text,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceWarm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  stepperButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
