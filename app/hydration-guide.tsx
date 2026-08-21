import { StyleSheet, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { Card } from '@/src/components/ui/Card';
import { CitationSources } from '@/src/components/ui/CitationSources';
import { Disclaimer } from '@/src/components/ui/Disclaimer';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { spacing } from '@/src/constants/design';
import { HYDRATION_GUIDE_SECTIONS, HYDRATION_SCHEDULE } from '@/src/features/hydration/schedule';

function formatSlotTime(hour: number, minute: number): string {
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  const displayMinute = minute.toString().padStart(2, '0');
  return `${displayHour}:${displayMinute} ${period}`;
}

export default function HydrationGuideScreen() {
  return (
    <Screen stackHeader tabBarInset={false}>
      <ThemedText variant="body" muted style={styles.intro}>
        A gentle reference for pregnancy hydration. Sip through the day, no measuring required.
      </ThemedText>

      <Card style={styles.section}>
        <ThemedText variant="subtitle">Daily reminder rhythm</ThemedText>
        {HYDRATION_SCHEDULE.map((slot) => (
          <View key={slot.id} style={styles.scheduleRow}>
            <ThemedText variant="bodySmall" style={styles.scheduleTime}>
              {formatSlotTime(slot.hour, slot.minute)}
            </ThemedText>
            <ThemedText variant="bodySmall" muted style={styles.scheduleTip}>
              {slot.tip}
            </ThemedText>
          </View>
        ))}
        <CitationSources citationIds={['hydration_acog']} compact />
      </Card>

      {HYDRATION_GUIDE_SECTIONS.map((section) => (
        <Card key={section.title} style={styles.section}>
          <ThemedText variant="subtitle">{section.title}</ThemedText>
          <ThemedText variant="body">{section.body}</ThemedText>
          <CitationSources citationIds={section.citationIds} compact />
        </Card>
      ))}

      <CitationSources
        citationIds={[
          'hydration_acog',
          'hydration_pmc',
          'blood_volume',
          'amniotic_fluid',
          'nausea_nhs',
          'acog_nausea_detail',
          'caffeine_acog',
          'caffeine_fda',
          'food_safety_cdc',
          'food_safety_fda',
          'fiber_nhs',
        ]}
        title="Health sources"
      />

      <Disclaimer />
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    marginBottom: spacing.lg,
  },
  section: {
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  scheduleRow: {
    gap: 2,
    paddingTop: spacing.xs,
  },
  scheduleTime: {
    fontWeight: '600',
  },
  scheduleTip: {
    lineHeight: 20,
  },
});
