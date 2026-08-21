import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { Card } from '@/src/components/ui/Card';
import { Disclaimer } from '@/src/components/ui/Disclaimer';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { spacing } from '@/src/constants/design';
import { explanationTopics } from '@/src/lib/medical/content';

export default function LearnScreen() {
  return (
    <Screen>
      <ThemedText variant="hero" style={styles.title}>
        Understand the why
      </ThemedText>
      <ThemedText variant="body" muted style={styles.subtitle}>
        Every recommendation comes with plain-language explanations grounded in NHS, ACOG, FDA, CDC, and PMC guidance.
      </ThemedText>

      <Disclaimer compact />

      <View style={styles.topics}>
        {explanationTopics.map((topic) => (
          <Card key={topic.id} onPress={() => router.push(`/explain/${topic.id}`)}>
            <ThemedText variant="subtitle">{topic.title}</ThemedText>
            <ThemedText variant="bodySmall" muted>
              {topic.summary}
            </ThemedText>
          </Card>
        ))}
      </View>

      <Card onPress={() => router.push('/chart-translate')} style={styles.chartCard}>
        <ThemedText variant="subtitle">Translate my chart</ThemedText>
        <ThemedText variant="bodySmall" muted>
          Photograph lab results and get plain-language explanations, not a diagnosis.
        </ThemedText>
      </Card>

      <Card onPress={() => router.push('/postpartum')} style={styles.chartCard}>
        <ThemedText variant="subtitle">Postpartum & breastfeeding</ThemedText>
        <ThemedText variant="bodySmall" muted>
          Nutrition continuity beyond birth. Coming soon.
        </ThemedText>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    marginBottom: spacing.sm,
  },
  subtitle: {
    marginBottom: spacing.md,
  },
  topics: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  chartCard: {
    marginTop: spacing.md,
    gap: spacing.xs,
  },
});
