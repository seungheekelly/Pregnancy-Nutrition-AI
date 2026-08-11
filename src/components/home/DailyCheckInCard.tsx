import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Card } from '@/src/components/ui/Card';
import { DailyBanner } from '@/src/components/home/DailyBanner';
import { FeelingCheckIn } from '@/src/components/home/FeelingCheckIn';
import { HydrationReminder } from '@/src/components/home/HydrationReminder';
import { SymptomTagPicker } from '@/src/components/home/SymptomTagPicker';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { spacing } from '@/src/constants/design';
import { needsSymptomFollowUp } from '@/src/features/home/check-in-constants';
import { buildDailyBanner, getTodayCheckIn } from '@/src/features/home/daily-banner';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import type { BioDigitalTwin, CheckInSymptomTag, DailyFeeling } from '@/src/types';

interface DailyCheckInCardProps {
  profile: BioDigitalTwin;
}

export function DailyCheckInCard({ profile }: DailyCheckInCardProps) {
  const submitDailyCheckIn = useBioTwinStore((s) => s.submitDailyCheckIn);
  const todayCheckIn = getTodayCheckIn(profile);
  const banner = useMemo(() => buildDailyBanner(profile), [profile]);

  const [pendingFeeling, setPendingFeeling] = useState<DailyFeeling | null>(null);
  const [selectedSymptoms, setSelectedSymptoms] = useState<CheckInSymptomTag[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const activeFeeling = pendingFeeling ?? todayCheckIn?.feeling ?? null;

  const completeCheckIn = async (feeling: DailyFeeling, symptoms: CheckInSymptomTag[] = []) => {
    setSubmitting(true);
    try {
      await submitDailyCheckIn(feeling, symptoms);
      setPendingFeeling(null);
      setSelectedSymptoms([]);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFeelingSelect = (feeling: DailyFeeling) => {
    if (submitting) return;

    if (needsSymptomFollowUp(feeling)) {
      setPendingFeeling(feeling);
      setSelectedSymptoms(todayCheckIn?.feeling === feeling ? todayCheckIn.symptoms : []);
      return;
    }

    void completeCheckIn(feeling);
  };

  const toggleSymptom = (tag: CheckInSymptomTag) => {
    setSelectedSymptoms((current) =>
      current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag]
    );
  };

  return (
    <View style={styles.wrap}>
      <DailyBanner content={banner} />

      <HydrationReminder profile={profile} />

      <Card variant="glass" style={styles.checkInCard}>
        <FeelingCheckIn
          selectedFeeling={activeFeeling}
          onSelectFeeling={handleFeelingSelect}
          disabled={submitting}
        />
        <ThemedText variant="caption" muted style={styles.hint}>
          Tap again anytime — we use your latest update.
        </ThemedText>
        {pendingFeeling && needsSymptomFollowUp(pendingFeeling) ? (
          <SymptomTagPicker
            selected={selectedSymptoms}
            onToggle={toggleSymptom}
            onSkip={() => void completeCheckIn(pendingFeeling)}
            onDone={() => void completeCheckIn(pendingFeeling, selectedSymptoms)}
            submitting={submitting}
          />
        ) : null}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.md,
  },
  checkInCard: {
    gap: spacing.sm,
  },
  hint: {
    marginTop: spacing.sm,
  },
});
