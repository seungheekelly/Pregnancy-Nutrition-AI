import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { Button } from '@/src/components/ui/Button';
import { DisplayNumber } from '@/src/components/ui/DisplayNumber';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, radius, spacing } from '@/src/constants/design';
import { useOnboardingStore } from '@/src/features/onboarding/store';
import type { Trimester } from '@/src/types';

const TRIMESTERS: { value: Trimester; label: string; weeks: string }[] = [
  { value: 1, label: 'First trimester', weeks: 'Weeks 1 to 13' },
  { value: 2, label: 'Second trimester', weeks: 'Weeks 14 to 27' },
  { value: 3, label: 'Third trimester', weeks: 'Weeks 28 to 40' },
];

const WEEK_OPTIONS = [6, 8, 10, 12, 16, 20, 24, 28, 32, 36];

export default function TrimesterScreen() {
  const { draft, setTrimester } = useOnboardingStore();

  return (
    <Screen>
      <View style={styles.content}>
        <ThemedText variant="caption" muted style={styles.step}>
          Edit pregnancy details
        </ThemedText>
        <ThemedText variant="hero">Where are you in your pregnancy?</ThemedText>
        <ThemedText variant="body" muted>
          This helps us suggest nutrients and meals that fit your current phase.
        </ThemedText>

        <View style={styles.options}>
          {TRIMESTERS.map((t) => (
            <Pressable
              key={t.value}
              onPress={() => setTrimester(t.value, draft.weekOfPregnancy)}
              style={[styles.option, draft.trimester === t.value && styles.optionSelected]}
            >
              <ThemedText variant="subtitle">{t.label}</ThemedText>
              <ThemedText variant="bodySmall" muted>
                {t.weeks}
              </ThemedText>
            </Pressable>
          ))}
        </View>

        <ThemedText variant="subtitle" style={styles.weekLabel}>
          Approximate week
        </ThemedText>
        <View style={styles.weekGrid}>
          {WEEK_OPTIONS.map((week) => (
            <Pressable
              key={week}
              onPress={() => setTrimester(draft.trimester, week)}
              style={[styles.weekChip, draft.weekOfPregnancy === week && styles.weekChipSelected]}
            >
              <DisplayNumber
                value={week}
                variant="md"
                color={draft.weekOfPregnancy === week ? '#FFFFFF' : colors.text}
              />
            </Pressable>
          ))}
        </View>

        <View style={styles.actions}>
          <Button title="Save" size="lg" onPress={() => router.back()} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    gap: spacing.md,
    paddingTop: spacing.lg,
  },
  step: {
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  options: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  option: {
    padding: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  optionSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentLight,
  },
  weekLabel: {
    marginTop: spacing.sm,
  },
  weekGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  weekChip: {
    paddingHorizontal: spacing.md,
    minHeight: 48,
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  weekChipSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  actions: {
    marginTop: 'auto',
    paddingBottom: spacing.lg,
  },
});
