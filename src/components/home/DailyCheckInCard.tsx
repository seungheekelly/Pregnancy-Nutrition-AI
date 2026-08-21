import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { DailyBanner } from '@/src/components/home/DailyBanner';
import { HydrationReminder } from '@/src/components/home/HydrationReminder';
import { SymptomLogSheet } from '@/src/components/home/SymptomLogSheet';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, radius, shadows, spacing } from '@/src/constants/design';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import {
  SYMPTOM_SEVERITY_THEME,
  formatSymptomLabel,
  normalizeCheckInSymptoms,
} from '@/src/features/home/check-in-constants';
import { buildDailyBanner, getTodayCheckIn } from '@/src/features/home/daily-banner';
import type { BioDigitalTwin, CheckInSymptomEntry, SymptomLogDraft } from '@/src/types';

const DASHBOARD_CARD_HEIGHT = 148;
const DASHBOARD_VISIBLE_SYMPTOMS = 3;

const symptomPalette = {
  card: '#FFFCFD',
  sky: ['#F7E6ED', '#FBF3F6', '#FFFCFD'] as const,
};

interface DailyCheckInCardProps {
  profile: BioDigitalTwin;
}

export function DailyCheckInCard({ profile }: DailyCheckInCardProps) {
  const logDailySymptom = useBioTwinStore((s) => s.logDailySymptom);
  const deleteDailySymptom = useBioTwinStore((s) => s.deleteDailySymptom);
  const todayCheckIn = getTodayCheckIn(profile);
  const banner = useMemo(() => buildDailyBanner(profile), [profile]);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const savedSymptoms = normalizeCheckInSymptoms(todayCheckIn?.symptoms);
  const loggedCount = savedSymptoms.length;
  const countLabel = `${loggedCount} logged`;

  const addSymptom = async (draft: SymptomLogDraft) => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await logDailySymptom(draft);
    } finally {
      setSubmitting(false);
    }
  };

  const removeSymptom = async (entryId: string) => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await deleteDailySymptom(entryId);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <DailyBanner content={banner} />

      <View style={styles.dailyRow}>
        <View style={styles.dailyColumn}>
          <HydrationReminder profile={profile} />
        </View>
        <View style={styles.dailyColumn}>
          <Pressable
            onPress={() => setSheetOpen(true)}
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            accessibilityRole="button"
            accessibilityLabel={`${copy.symptomsLog.prompt}. ${countLabel}. Open to log symptoms.`}
          >
            <LinearGradient
              colors={[...symptomPalette.sky]}
              start={{ x: 0.2, y: 0 }}
              end={{ x: 0.8, y: 1 }}
              pointerEvents="none"
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.content}>
              <View style={styles.header}>
                <ThemedText variant="subtitle" style={styles.prompt}>
                  {copy.symptomsLog.prompt}
                </ThemedText>
                <ThemedText variant="caption" muted>
                  {countLabel}
                </ThemedText>
              </View>
              {loggedCount > 0 ? <DashboardSymptomTags entries={savedSymptoms} /> : null}
            </View>
          </Pressable>
        </View>
      </View>

      <SymptomLogSheet
        visible={sheetOpen}
        logs={savedSymptoms}
        onLog={(draft) => void addSymptom(draft)}
        onDelete={(entryId) => void removeSymptom(entryId)}
        onClose={() => setSheetOpen(false)}
        submitting={submitting}
      />
    </View>
  );
}

function DashboardSymptomTags({ entries }: { entries: CheckInSymptomEntry[] }) {
  const visible = entries.slice(0, DASHBOARD_VISIBLE_SYMPTOMS);
  const hasMore = entries.length > DASHBOARD_VISIBLE_SYMPTOMS;
  const items: Array<CheckInSymptomEntry | 'more'> = hasMore ? [...visible, 'more'] : visible;
  const rows: Array<Array<CheckInSymptomEntry | 'more'>> = [];

  for (let i = 0; i < items.length; i += 2) {
    rows.push(items.slice(i, i + 2));
  }

  return (
    <View style={styles.tags}>
      {rows.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.tagRow}>
          {row.map((item) =>
            item === 'more' ? (
              <View key="more" style={[styles.tagCell, styles.moreCell]}>
                <View style={styles.moreDots} accessibilityLabel="More symptoms logged">
                  <View style={styles.moreDot} />
                  <View style={styles.moreDot} />
                  <View style={styles.moreDot} />
                </View>
              </View>
            ) : (
              <View key={item.id} style={styles.tagCell}>
                <DashboardSymptomTag entry={item} />
              </View>
            )
          )}
          {row.length === 1 ? <View style={styles.tagCell} /> : null}
        </View>
      ))}
    </View>
  );
}

function DashboardSymptomTag({ entry }: { entry: CheckInSymptomEntry }) {
  const theme = SYMPTOM_SEVERITY_THEME[entry.severity];
  const label = formatSymptomLabel(entry);

  return (
    <View
      style={[styles.tag, { backgroundColor: theme.background, borderColor: theme.border }]}
      accessibilityLabel={`${label}, ${entry.severity}`}
    >
      <ThemedText variant="caption" numberOfLines={1} style={[styles.tagLabel, { color: theme.text }]}>
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.md,
  },
  dailyRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: spacing.md,
  },
  dailyColumn: {
    flex: 1,
    minWidth: 0,
  },
  card: {
    flex: 1,
    height: DASHBOARD_CARD_HEIGHT,
    minHeight: DASHBOARD_CARD_HEIGHT,
    maxHeight: DASHBOARD_CARD_HEIGHT,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: symptomPalette.card,
    ...shadows.card,
  },
  cardPressed: {
    opacity: 0.94,
    transform: [{ scale: 0.995 }],
  },
  content: {
    flex: 1,
    padding: spacing.md,
    zIndex: 1,
    gap: spacing.sm,
    minHeight: 0,
  },
  prompt: {
    letterSpacing: -0.3,
  },
  header: {
    gap: 2,
  },
  tags: {
    gap: spacing.xs,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  tagCell: {
    flex: 1,
    minWidth: 0,
  },
  moreCell: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreDots: {
    minHeight: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  moreDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.textMuted,
  },
  tag: {
    width: '100%',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  tagLabel: {
    fontWeight: '600',
  },
});
