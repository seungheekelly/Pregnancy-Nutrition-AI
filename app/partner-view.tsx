import { StyleSheet, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { Card } from '@/src/components/ui/Card';
import { Disclaimer } from '@/src/components/ui/Disclaimer';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { spacing } from '@/src/constants/design';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import { getPartnerSummary } from '@/src/lib/phase-engine';

export default function PartnerViewScreen() {
  const profile = useBioTwinStore((s) => s.profile);

  if (!profile) {
    return (
      <Screen>
        <ThemedText variant="body" muted>
          No profile available.
        </ThemedText>
      </Screen>
    );
  }

  const summary = getPartnerSummary(profile);

  return (
    <Screen>
      <ThemedText variant="body" muted style={styles.intro}>
        A simplified read-only view — how to support her nutritionally today.
      </ThemedText>

      <Card variant="accent" style={styles.headline}>
        <ThemedText variant="subtitle">{summary.headline}</ThemedText>
      </Card>

      <Card style={styles.section}>
        <ThemedText variant="body" style={styles.sectionTitle}>
          What might help
        </ThemedText>
        {summary.suggestions.map((s) => (
          <ThemedText key={s} variant="bodySmall" style={styles.bullet}>
            · {s}
          </ThemedText>
        ))}
      </Card>

      <Card variant="muted">
        <ThemedText variant="bodySmall">{summary.moodNote}</ThemedText>
      </Card>

      <Disclaimer text="This view is for support only — not medical monitoring. Encourage her to follow her provider's guidance." />
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    marginBottom: spacing.md,
  },
  headline: {
    marginBottom: spacing.md,
  },
  section: {
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  sectionTitle: {
    fontWeight: '500',
  },
  bullet: {
    lineHeight: 22,
  },
});
