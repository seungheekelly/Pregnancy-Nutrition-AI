import { Share, StyleSheet, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Disclaimer } from '@/src/components/ui/Disclaimer';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { spacing } from '@/src/constants/design';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import { generateClinicianSummary } from '@/src/features/clinician-export/service';

export default function ClinicianExportScreen() {
  const profile = useBioTwinStore((s) => s.profile);

  if (!profile) {
    return (
      <Screen>
        <ThemedText variant="body" muted>
          No profile to export.
        </ThemedText>
      </Screen>
    );
  }

  const summary = generateClinicianSummary(profile);

  const handleShare = async () => {
    await Share.share({
      message: summary,
      title: 'Pregnancy Nutrition Summary',
    });
  };

  return (
    <Screen>
      <ThemedText variant="body" muted style={styles.intro}>
        One-tap summary you control and bring to your appointment — not sent to any provider automatically.
      </ThemedText>

      <Card style={styles.preview}>
        <ThemedText variant="bodySmall" style={styles.previewText}>
          {summary}
        </ThemedText>
      </Card>

      <Button title="Share summary" size="lg" onPress={handleShare} />

      <Disclaimer text="You control this data narrative. This summary is generated from on-device information only." />
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    marginBottom: spacing.md,
  },
  preview: {
    marginBottom: spacing.lg,
    maxHeight: 400,
  },
  previewText: {
    fontFamily: 'SpaceMono',
    lineHeight: 18,
  },
});
