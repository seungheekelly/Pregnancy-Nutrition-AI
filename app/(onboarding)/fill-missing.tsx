import { useState } from 'react';
import { router } from 'expo-router';
import { Alert, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { OnboardingHeader } from '@/src/components/onboarding/OnboardingHeader';
import { OnboardingStep } from '@/src/components/onboarding/OnboardingStep';
import { onboardingFieldStyles } from '@/src/components/onboarding/onboarding-styles';
import { Screen } from '@/src/components/layout/Screen';
import { Button } from '@/src/components/ui/Button';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, radius, spacing } from '@/src/constants/design';
import { getMissingFields } from '@/src/features/onboarding/missing-fields';
import { DIETARY_RESTRICTIONS } from '@/src/features/onboarding/restrictions';
import { useOnboardingStore } from '@/src/features/onboarding/store';
import type { Trimester } from '@/src/types';

const TRIMESTERS: { value: Trimester; label: string; weeks: string }[] = [
  { value: 1, label: 'First trimester', weeks: 'Weeks 1–13' },
  { value: 2, label: 'Second trimester', weeks: 'Weeks 14–27' },
  { value: 3, label: 'Third trimester', weeks: 'Weeks 28–40' },
];

const WEEK_OPTIONS = [6, 8, 10, 12, 16, 20, 24, 28, 32, 36];

export default function FillMissingScreen() {
  const { draft, setDisplayName, setDateOfBirth, setTrimester, toggleRestriction } = useOnboardingStore();
  const missing = getMissingFields(draft);
  const [name, setName] = useState(draft.displayName);
  const [dob, setDob] = useState(draft.dateOfBirth);

  const handleContinue = () => {
    if (missing.includes('displayName') && !name.trim()) {
      Alert.alert('What should we call you?', 'Please enter your name.');
      return;
    }
    if (missing.includes('displayName')) setDisplayName(name.trim());
    if (missing.includes('dateOfBirth')) setDateOfBirth(dob.trim());
    router.push('/(onboarding)/review-profile');
  };

  const showEssentials = missing.length > 0;

  return (
    <Screen>
      <View style={onboardingFieldStyles.content}>
        <OnboardingStep step={4} />
        <OnboardingHeader
          title={showEssentials ? copy.onboarding.fillMissingTitle : copy.onboarding.fillMissingNoneTitle}
          subtitle={showEssentials ? copy.onboarding.fillMissingSubtitle : copy.onboarding.fillMissingNoneSubtitle}
        />

        {missing.includes('displayName') && (
          <View style={styles.field}>
            <ThemedText variant="subtitle">Your name</ThemedText>
            <TextInput
              style={onboardingFieldStyles.input}
              placeholder="First name"
              placeholderTextColor={colors.textLight}
              value={name}
              onChangeText={setName}
              autoComplete="name-given"
            />
          </View>
        )}

        {missing.includes('dateOfBirth') && (
          <View style={styles.field}>
            <ThemedText variant="subtitle">Date of birth</ThemedText>
            <TextInput
              style={onboardingFieldStyles.input}
              placeholder="MM / DD / YYYY"
              placeholderTextColor={colors.textLight}
              value={dob}
              onChangeText={setDob}
            />
          </View>
        )}

        {missing.includes('trimester') && (
          <View style={styles.field}>
            <ThemedText variant="subtitle">Where are you in your pregnancy?</ThemedText>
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
                  <ThemedText variant="bodySmall" style={draft.weekOfPregnancy === week && styles.weekChipTextSelected}>
                    {week}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        <View style={styles.field}>
          <ThemedText variant="subtitle">Dietary preferences</ThemedText>
          <ThemedText variant="bodySmall" muted>
            Optional — select anything that applies.
          </ThemedText>
          <View style={styles.grid}>
            {DIETARY_RESTRICTIONS.map((restriction) => {
              const selected = draft.dietaryRestrictions.includes(restriction);
              return (
                <Pressable
                  key={restriction}
                  onPress={() => toggleRestriction(restriction)}
                  style={[styles.chip, selected && styles.chipSelected]}
                >
                  <ThemedText variant="bodySmall" style={selected && styles.chipTextSelected}>
                    {restriction}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={onboardingFieldStyles.actions}>
          <Button title="Continue" variant="cta" size="lg" style={onboardingFieldStyles.cta} onPress={handleContinue} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: spacing.sm,
  },
  options: {
    gap: spacing.sm,
  },
  option: {
    padding: spacing.md,
    borderRadius: radius.md,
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
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  weekChipSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  weekChipTextSelected: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentLight,
  },
  chipTextSelected: {
    color: colors.accentDark,
    fontWeight: '500',
  },
});
