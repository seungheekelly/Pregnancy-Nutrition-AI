import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { Card } from '@/src/components/ui/Card';
import { Disclaimer } from '@/src/components/ui/Disclaimer';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { spacing } from '@/src/constants/design';
import { getRecommendationById } from '@/src/features/recommendations/service';
import { getCitations } from '@/src/lib/medical/citations';

export default function RecipeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const rec = getRecommendationById(id ?? '');

  if (!rec) {
    return (
      <Screen>
        <ThemedText variant="body" muted>
          Recipe not found.
        </ThemedText>
      </Screen>
    );
  }

  const citations = getCitations(rec.citationIds);

  return (
    <Screen>
      <ThemedText variant="hero" style={styles.title}>
        {rec.title}
      </ThemedText>
      <ThemedText variant="body" muted>
        {rec.description}
      </ThemedText>

      {rec.prepTime && (
        <ThemedText variant="bodySmall" muted style={styles.prep}>
          Prep time: {rec.prepTime}
        </ThemedText>
      )}

      <Card style={styles.why}>
        <ThemedText variant="subtitle">Why this helps</ThemedText>
        <ThemedText variant="body">{rec.plainLanguageWhy}</ThemedText>
      </Card>

      {rec.ingredients && rec.ingredients.length > 0 && (
        <Card style={styles.ingredients}>
          <ThemedText variant="subtitle">Ingredients</ThemedText>
          {rec.ingredients.map((item) => (
            <ThemedText key={item} variant="bodySmall">
              · {item}
            </ThemedText>
          ))}
        </Card>
      )}

      {citations.length > 0 && (
        <View style={styles.citations}>
          {citations.map((c) => (
            <ThemedText key={c.id} variant="caption" muted>
              Source: {c.source} — {c.quote ?? c.title}
            </ThemedText>
          ))}
        </View>
      )}

      <Disclaimer />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    marginBottom: spacing.sm,
  },
  prep: {
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  why: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  ingredients: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  citations: {
    marginTop: spacing.lg,
    gap: spacing.xs,
  },
});
