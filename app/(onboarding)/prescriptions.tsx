import { useState } from 'react';
import { router } from 'expo-router';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, radius, spacing } from '@/src/constants/design';
import { useOnboardingStore } from '@/src/features/onboarding/store';

export default function PrescriptionsScreen() {
  const { draft, addPrescription, removePrescription } = useOnboardingStore();
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');

  const handleAdd = () => {
    if (!name.trim()) return;
    addPrescription({ name: name.trim(), dosage: dosage.trim() || undefined });
    setName('');
    setDosage('');
  };

  return (
    <Screen>
      <View style={styles.content}>
        <ThemedText variant="caption" muted style={styles.step}>
          Edit prescriptions
        </ThemedText>
        <ThemedText variant="hero">Your prescriptions</ThemedText>
        <ThemedText variant="body" muted>
          Prenatal vitamins, supplements, or medications — stored only on your device.
        </ThemedText>

        <Card style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Medication name (e.g. Prenatal vitamin)"
            placeholderTextColor={colors.textLight}
            value={name}
            onChangeText={setName}
          />
          <TextInput
            style={styles.input}
            placeholder="Dosage (optional)"
            placeholderTextColor={colors.textLight}
            value={dosage}
            onChangeText={setDosage}
          />
          <Button title="Add" variant="secondary" onPress={handleAdd} />
        </Card>

        {draft.prescriptions.length > 0 && (
          <View style={styles.list}>
            {draft.prescriptions.map((rx) => (
              <Pressable key={rx.id} onPress={() => removePrescription(rx.id)} style={styles.listItem}>
                <ThemedText variant="body">{rx.name}</ThemedText>
                {rx.dosage && (
                  <ThemedText variant="bodySmall" muted>
                    {rx.dosage}
                  </ThemedText>
                )}
                <ThemedText variant="caption" style={styles.removeHint}>
                  Tap to remove
                </ThemedText>
              </Pressable>
            ))}
          </View>
        )}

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
  form: {
    gap: spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: spacing.sm + 4,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.background,
  },
  list: {
    gap: spacing.sm,
  },
  listItem: {
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  removeHint: {
    color: colors.textLight,
    marginTop: spacing.xs,
  },
  actions: {
    marginTop: 'auto',
    gap: spacing.sm,
    paddingBottom: spacing.lg,
  },
});
