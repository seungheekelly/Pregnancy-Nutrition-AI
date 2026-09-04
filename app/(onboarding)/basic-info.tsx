import { useState } from 'react';
import { router } from 'expo-router';
import { Alert, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { Button } from '@/src/components/ui/Button';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { capsule, colors, radius, spacing } from '@/src/constants/design';
import { splitDisplayName } from '@/src/features/onboarding/name-utils';
import { DIETARY_RESTRICTIONS } from '@/src/features/onboarding/restrictions';
import { useOnboardingStore } from '@/src/features/onboarding/store';

export default function BasicInfoScreen() {
  const { draft, setFirstName, setLastName, setDateOfBirth, toggleRestriction } = useOnboardingStore();
  const initialNames = splitDisplayName(draft.displayName);
  const [firstName, setFirstNameLocal] = useState(draft.firstName || initialNames.firstName);
  const [lastName, setLastNameLocal] = useState(draft.lastName || initialNames.lastName);
  const [dob, setDob] = useState(draft.dateOfBirth);

  const handleContinue = () => {
    if (!firstName.trim()) {
      Alert.alert('First name needed', 'Please enter your first name.');
      return;
    }
    if (!lastName.trim()) {
      Alert.alert('Last name needed', 'Please enter your last name.');
      return;
    }
    setFirstName(firstName.trim());
    setLastName(lastName.trim());
    setDateOfBirth(dob.trim());
    router.back();
  };

  return (
    <Screen>
      <View style={styles.content}>
        <ThemedText variant="caption" muted style={styles.step}>
          Step 2 of {copy.onboarding.totalSteps}
        </ThemedText>
        <ThemedText variant="hero">{copy.onboarding.basicInfoTitle}</ThemedText>
        <ThemedText variant="body" muted>
          {copy.onboarding.basicInfoSubtitle}
        </ThemedText>

        <View style={styles.form}>
          <ThemedText variant="subtitle">Your name</ThemedText>
          <TextInput
            style={styles.input}
            placeholder="First name"
            placeholderTextColor={colors.textLight}
            value={firstName}
            onChangeText={setFirstNameLocal}
            autoComplete="name-given"
          />
          <TextInput
            style={styles.input}
            placeholder="Last name"
            placeholderTextColor={colors.textLight}
            value={lastName}
            onChangeText={setLastNameLocal}
            autoComplete="name-family"
          />

          <ThemedText variant="subtitle" style={styles.fieldLabel}>
            Date of birth
          </ThemedText>
          <TextInput
            style={styles.input}
            placeholder="MM / DD / YYYY"
            placeholderTextColor={colors.textLight}
            value={dob}
            onChangeText={setDob}
          />
        </View>

        <ThemedText variant="subtitle" style={styles.dietLabel}>
          Dietary preferences
        </ThemedText>
        <ThemedText variant="bodySmall" muted>
          Select anything you follow. We'll tailor suggestions accordingly.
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

        <View style={styles.actions}>
          <Button title="Save" size="lg" onPress={handleContinue} />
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
  form: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  fieldLabel: {
    marginTop: spacing.sm,
  },
  input: {
    ...capsule,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm + 4,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  dietLabel: {
    marginTop: spacing.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: 48,
    justifyContent: 'center',
    borderRadius: radius.full,
    borderCurve: 'continuous',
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
  actions: {
    marginTop: 'auto',
    paddingBottom: spacing.lg,
  },
});
