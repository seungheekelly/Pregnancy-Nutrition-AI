import { StyleSheet, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { spacing } from '@/src/constants/design';

export default function PostpartumScreen() {
  return (
    <Screen>
      <ThemedText variant="hero" style={styles.title}>
        Postpartum continuity
      </ThemedText>
      <ThemedText variant="body" muted style={styles.body}>
        Most pregnancy apps stop at birth. Nourish will continue adaptive nutrition into recovery and lactation — an underserved, high-trust extension.
      </ThemedText>

      <Card variant="accent" style={styles.card}>
        <ThemedText variant="subtitle">Coming soon</ThemedText>
        <ThemedText variant="bodySmall">
          · Recovery-focused meal suggestions{'\n'}
          · Breastfeeding nutrition support{'\n'}
          · Adaptive capacity for sleep-deprived days{'\n'}
          · Seamless transition from pregnancy profile
        </ThemedText>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    marginBottom: spacing.sm,
  },
  body: {
    marginBottom: spacing.lg,
    lineHeight: 24,
  },
  card: {
    gap: spacing.sm,
  },
});
