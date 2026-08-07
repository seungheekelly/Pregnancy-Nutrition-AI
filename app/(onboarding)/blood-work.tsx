import { useState } from 'react';
import { router } from 'expo-router';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, radius, spacing } from '@/src/constants/design';
import { useOnboardingStore } from '@/src/features/onboarding/store';

export default function BloodWorkScreen() {
  const { draft, addLabResult, removeLabResult } = useOnboardingStore();
  const [name, setName] = useState('');
  const [value, setValue] = useState('');

  const handleAdd = () => {
    if (!name.trim() || !value.trim()) return;
    addLabResult({ name: name.trim(), value: value.trim() });
    setName('');
    setValue('');
  };

  return (
    <Screen>
      <View style={styles.content}>
        <ThemedText variant="caption" muted style={styles.step}>
          Edit blood work
        </ThemedText>
        <ThemedText variant="hero">Blood work</ThemedText>
        <ThemedText variant="body" muted>
          Add recent lab values if you have them — or skip and add later via Translate My Chart.
        </ThemedText>

        <Card style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Test name (e.g. Hemoglobin)"
            placeholderTextColor={colors.textLight}
            value={name}
            onChangeText={setName}
          />
          <TextInput
            style={styles.input}
            placeholder="Value (e.g. 11.2 g/dL)"
            placeholderTextColor={colors.textLight}
            value={value}
            onChangeText={setValue}
          />
          <Button title="Add result" variant="secondary" onPress={handleAdd} />
        </Card>

        {draft.bloodWork.length > 0 && (
          <View style={styles.list}>
            {draft.bloodWork.map((lab) => (
              <Pressable key={lab.id} onPress={() => removeLabResult(lab.id)} style={styles.listItem}>
                <ThemedText variant="body">
                  {lab.name}: {lab.value}
                </ThemedText>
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
