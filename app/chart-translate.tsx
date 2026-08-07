import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Disclaimer } from '@/src/components/ui/Disclaimer';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { spacing } from '@/src/constants/design';
import { mockAIProvider } from '@/src/lib/ai/mock-provider';

export default function ChartTranslateScreen() {
  const [results, setResults] = useState<Array<{ name: string; value: string; explanation: string }> | null>(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    setLoading(true);
    const data = await mockAIProvider.translateLabImage('');
    setResults(data.results);
    setLoading(false);
  };

  return (
    <Screen>
      <ThemedText variant="body" muted style={styles.intro}>
        Photograph or upload lab result pages. We'll explain values in plain language for your trimester.
      </ThemedText>

      <Disclaimer compact />

      <Card style={styles.upload}>
        <ThemedText variant="subtitle">Upload lab results</ThemedText>
        <ThemedText variant="bodySmall" muted>
          Camera and OCR integration coming soon — tap below for a mock translation.
        </ThemedText>
        <Button title={loading ? 'Processing...' : 'Upload photo (mock)'} variant="secondary" onPress={handleUpload} />
      </Card>

      {results && (
        <View style={styles.results}>
          {results.map((result) => (
            <Card key={result.name} style={styles.resultCard}>
              <ThemedText variant="subtitle">
                {result.name}: {result.value}
              </ThemedText>
              <ThemedText variant="bodySmall">{result.explanation}</ThemedText>
            </Card>
          ))}
          <Disclaimer text="This is educational context, not a diagnosis. Your provider interprets labs in full clinical context." />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    marginBottom: spacing.md,
  },
  upload: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  results: {
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  resultCard: {
    gap: spacing.sm,
  },
});
