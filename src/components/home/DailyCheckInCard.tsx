import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { DailyBanner } from '@/src/components/home/DailyBanner';
import { HydrationReminder } from '@/src/components/home/HydrationReminder';
import { SymptomLogSheet } from '@/src/components/home/SymptomLogSheet';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, panel, radius, shadows, spacing } from '@/src/constants/design';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import {
    SYMPTOM_SEVERITY_THEME,
    formatSymptomLabel,
    getSymptomHistory,
    normalizeCheckInSymptoms,
} from '@/src/features/home/check-in-constants';
import { buildDailyBanner, getTodayCheckIn } from '@/src/features/home/daily-banner';
import { useCompanionAccess, useCompanionModeStore } from '@/src/features/support-circle/mode';
import type { BioDigitalTwin, CheckInSymptomEntry, SymptomLogDraft } from '@/src/types';

const DASHBOARD_CARD_HEIGHT = 148;
const DASHBOARD_VISIBLE_SYMPTOMS = 3;

const symptomPalette = {
  edge: '#D7F1DB',
  center: '#EDF9EF',
  /** 1px rim, slightly darker than `edge` — same weight as the meal planner outline. */
  outline: '#B5E4BC',
};

/** rgba form of `edge`, so the rim tint fades out without passing through grey. */
const EDGE_TINT = ['rgba(215, 241, 219, 1)', 'rgba(215, 241, 219, 0)'] as const;
/** The tint is fully gone 30% in from each edge; everything inside stays `center`. */
const EDGE_INSET = 0.3;

function SymptomCardWash() {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.wash]}>
      <LinearGradient
        colors={EDGE_TINT}
        start={{ x: 0, y: 0.5 }}
        end={{ x: EDGE_INSET, y: 0.5 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={EDGE_TINT}
        start={{ x: 1, y: 0.5 }}
        end={{ x: 1 - EDGE_INSET, y: 0.5 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={EDGE_TINT}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: EDGE_INSET }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={EDGE_TINT}
        start={{ x: 0.5, y: 1 }}
        end={{ x: 0.5, y: 1 - EDGE_INSET }}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

interface DailyCheckInCardProps {
  profile: BioDigitalTwin;
}

export function DailyCheckInCard({ profile }: DailyCheckInCardProps) {
  const { canView, canEdit } = useCompanionAccess();
  const ownerName = useCompanionModeStore((s) => s.session?.snapshot.firstName?.trim());
  const logDailySymptom = useBioTwinStore((s) => s.logDailySymptom);
  const deleteDailySymptom = useBioTwinStore((s) => s.deleteDailySymptom);
  const todayCheckIn = getTodayCheckIn(profile);
  const banner = useMemo(() => buildDailyBanner(profile), [profile]);
  const history = useMemo(() => getSymptomHistory(profile), [profile]);
  const showHydration = canView('hydration');
  const showSymptoms = canView('symptoms');
  const symptomsEditable = canEdit('symptoms');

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

      {showHydration || showSymptoms ? (
      <View style={styles.dailyRow}>
        {showHydration ? (
        <View style={styles.dailyColumn}>
          <HydrationReminder profile={profile} />
        </View>
        ) : null}
        {showSymptoms ? (
        <View style={styles.dailyColumn}>
          <Pressable
            onPress={() => {
              if (!showSymptoms) return;
              setSheetOpen(true);
            }}
            disabled={!showSymptoms}
            style={({ pressed }) => [styles.card, pressed && showSymptoms && styles.cardPressed]}
            accessibilityRole={showSymptoms ? 'button' : 'summary'}
            accessibilityState={{ disabled: !showSymptoms }}
            accessibilityLabel={
              symptomsEditable
                ? `${copy.symptomsLog.prompt}. ${countLabel}. Open to log symptoms.`
                : `${copy.symptomsLog.prompt}. ${countLabel}. Open to view logs.`
            }
          >
            <SymptomCardWash />
            <View style={styles.content}>
              <View style={styles.header}>
                <ThemedText variant="subtitle" style={styles.prompt}>
                  {copy.symptomsLog.prompt}
                </ThemedText>
                <ThemedText variant="caption" muted style={styles.count}>
                  {countLabel}
                </ThemedText>
              </View>
              {loggedCount > 0 ? <DashboardSymptomTags entries={savedSymptoms} /> : null}
            </View>
          </Pressable>
        </View>
        ) : null}
      </View>
      ) : null}

      <SymptomLogSheet
        visible={sheetOpen && showSymptoms}
        logs={savedSymptoms}
        history={history}
        readOnly={!symptomsEditable}
        ownerName={ownerName}
        onLog={(draft) => {
          if (!symptomsEditable) return;
          void addSymptom(draft);
        }}
        onDelete={(entryId) => {
          if (!symptomsEditable) return;
          void removeSymptom(entryId);
        }}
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
    ...panel,
    overflow: 'hidden',
    backgroundColor: symptomPalette.center,
    borderWidth: 1,
    borderColor: symptomPalette.outline,
    ...shadows.card,
  },
  wash: {
    backgroundColor: symptomPalette.center,
  },
  cardPressed: {
    opacity: 0.94,
    transform: [{ scale: 0.995 }],
  },
  content: {
    flex: 1,
    paddingLeft: spacing.md + 3,
    paddingRight: spacing.md,
    paddingBottom: spacing.md,
    paddingTop: spacing.md - 5,
    zIndex: 1,
    gap: spacing.sm,
    minHeight: 0,
  },
  prompt: {
    letterSpacing: -0.2,
  },
  header: {
    gap: 2,
  },
  count: {
    color: 'rgba(47, 47, 47, 0.66)',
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
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  tagLabel: {
    fontWeight: '600',
    textAlign: 'center',
  },
});
