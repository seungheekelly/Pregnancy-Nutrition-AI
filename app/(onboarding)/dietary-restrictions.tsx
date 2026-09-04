import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { Button } from '@/src/components/ui/Button';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, radius, spacing } from '@/src/constants/design';
import { DIETARY_RESTRICTIONS } from '@/src/features/onboarding/restrictions';
import { useOnboardingStore } from '@/src/features/onboarding/store';

export default function DietaryRestrictionsScreen() {
  const { draft, toggleRestriction } = useOnboardingStore();

  return (
    <Screen>
      <View style={styles.content}>
        <ThemedText variant="caption" muted style={styles.step}>
          Edit dietary needs
        </ThemedText>
        <ThemedText variant="hero">Dietary needs</ThemedText>
        <ThemedText variant="body" muted>
          Select anything that applies. We'll tailor suggestions accordingly.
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  chip: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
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
