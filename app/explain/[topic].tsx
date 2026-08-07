import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { Card } from '@/src/components/ui/Card';
import { Disclaimer } from '@/src/components/ui/Disclaimer';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, spacing } from '@/src/constants/design';
import { getTopic, getTopicCitations } from '@/src/lib/medical/content';

export default function ExplainTopicScreen() {
  const { topic } = useLocalSearchParams<{ topic: string }>();
  const data = getTopic(topic ?? '');

  if (!data) {
    return (
      <Screen>
        <ThemedText variant="body" muted>
          Topic not found.
        </ThemedText>
      </Screen>
    );
  }

  const citations = getTopicCitations(data);

  return (
    <Screen>
      <ThemedText variant="hero" style={styles.title}>
        {data.title}
      </ThemedText>
      <ThemedText variant="body" muted style={styles.summary}>
        {data.summary}
      </ThemedText>

      <Card style={styles.body}>
        <ThemedText variant="body">{data.plainLanguage}</ThemedText>
        {data.trimesterNotes && (
          <ThemedText variant="bodySmall" muted style={styles.trimester}>
            {data.trimesterNotes}
          </ThemedText>
        )}
      </Card>

      {citations.length > 0 && (
        <View style={styles.citations}>
          <ThemedText variant="subtitle">Sources</ThemedText>
          {citations.map((c) => (
            <Card key={c.id} variant="muted" style={styles.citation}>
              <ThemedText variant="bodySmall" style={styles.citationSource}>
                {c.source}
              </ThemedText>
              <ThemedText variant="bodySmall">{c.quote ?? c.title}</ThemedText>
            </Card>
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
  summary: {
    marginBottom: spacing.lg,
  },
  body: {
    gap: spacing.sm,
  },
  trimester: {
    marginTop: spacing.sm,
    fontStyle: 'italic',
  },
  citations: {
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  citation: {
    gap: spacing.xs,
  },
  citationSource: {
    color: colors.accentDark,
    fontWeight: '500',
  },
});
