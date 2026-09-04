import { Pressable, StyleSheet, View } from 'react-native';

import { SymptomIcon } from '@/src/components/home/SymptomIcon';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, radius, spacing } from '@/src/constants/design';
import { SYMPTOM_TAG_OPTIONS } from '@/src/features/home/check-in-constants';
import type { CheckInSymptomTag } from '@/src/types';

interface SymptomTagPickerProps {
  selected: CheckInSymptomTag[];
  onToggle: (tag: CheckInSymptomTag) => void;
  onSkip: () => void;
  onDone: () => void;
  submitting?: boolean;
}

export function SymptomTagPicker({ selected, onToggle, onSkip, onDone, submitting }: SymptomTagPickerProps) {
  return (
    <View style={styles.wrap}>
      <ThemedText variant="bodySmall" muted>
        Anything else going on? Tap all that apply, or skip.
      </ThemedText>
      <View style={styles.tags}>
        {SYMPTOM_TAG_OPTIONS.map((option) => {
          const active = selected.includes(option.value);
          return (
            <Pressable
              key={option.value}
              onPress={() => onToggle(option.value)}
              disabled={submitting}
              style={[styles.tag, active && styles.tagActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
            >
              <SymptomIcon
                icon={option.icon}
                size={14}
                color={active ? colors.accentDark : colors.textMuted}
              />
              <ThemedText variant="labelMd" style={[styles.tagLabel, active && styles.tagLabelActive]}>
                {option.label}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.actions}>
        <Pressable onPress={onSkip} disabled={submitting} style={styles.skipButton}>
          <ThemedText variant="bodySmall" muted>
            Skip
          </ThemedText>
        </Pressable>
        <Pressable
          onPress={onDone}
          disabled={submitting}
          style={[styles.doneButton, submitting && styles.doneDisabled]}
        >
          <ThemedText variant="bodySmall" style={styles.doneLabel}>
            Done
          </ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: 48,
    borderRadius: radius.full,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  tagActive: {
    borderColor: colors.cta,
    backgroundColor: colors.accentLight,
  },
  tagLabel: {
    color: colors.text,
  },
  tagLabelActive: {
    color: colors.accentDark,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  skipButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  doneButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    minHeight: 48,
    borderRadius: radius.full,
    borderCurve: 'continuous',
    backgroundColor: colors.cta,
  },
  doneDisabled: {
    opacity: 0.6,
  },
  doneLabel: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
