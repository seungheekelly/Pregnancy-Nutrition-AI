import { useLocalSearchParams } from 'expo-router';
import { StyleSheet } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { Card } from '@/src/components/ui/Card';
import { CitationSources } from '@/src/components/ui/CitationSources';
import { Disclaimer } from '@/src/components/ui/Disclaimer';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { spacing } from '@/src/constants/design';
import { getTopic } from '@/src/lib/medical/content';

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

      <CitationSources citationIds={data.citationIds} />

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
});
