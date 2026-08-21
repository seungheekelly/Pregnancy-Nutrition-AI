import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { SuggestionPhoto } from '@/src/components/home/SuggestionCard';
import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, spacing } from '@/src/constants/design';
import type { Recommendation } from '@/src/types';

interface RecipesCardProps {
  meals: Recommendation[];
}

export function RecipesCard({ meals }: RecipesCardProps) {
  const previews = meals.slice(0, 3);

  return (
    <Card
      variant="glass"
      style={styles.card}
      onPress={() => router.push('/recipes')}
      accessibilityRole="button"
      accessibilityLabel={`${copy.recipes.title}. ${copy.recipes.cta}`}
    >
      <View style={styles.copy}>
        <ThemedText variant="labelCaps" muted>
          {copy.recipes.title}
        </ThemedText>
        <ThemedText variant="subtitle">{copy.recipes.subtitle}</ThemedText>
        <ThemedText variant="bodySmall" muted>
          Search by name, symptom, ingredient, or nutrient.
        </ThemedText>
      </View>

      {previews.length > 0 ? (
        <View style={styles.previews}>
          {previews.map((meal) => (
            <SuggestionPhoto key={meal.id} recommendation={meal} size={56} />
          ))}
        </View>
      ) : null}

      <ThemedText variant="bodySmall" style={styles.cta}>
        {copy.recipes.cta} →
      </ThemedText>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  copy: {
    gap: 2,
  },
  previews: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  cta: {
    color: colors.accent,
    fontWeight: '500',
    paddingTop: spacing.xs,
  },
});
