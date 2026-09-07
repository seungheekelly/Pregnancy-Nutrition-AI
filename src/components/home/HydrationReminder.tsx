import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { HydrationLogSheet } from '@/src/components/home/HydrationLogSheet';
import { WaterWaveBackground, hydrationPalette } from '@/src/components/home/WaterWaveBackground';
import { DisplayNumber } from '@/src/components/ui/DisplayNumber';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, panel, shadows, spacing } from '@/src/constants/design';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import {
    formatHydrationMl,
    getHydrationHistory,
    getHydrationTargetMl,
    getHydrationWaveFill,
    getTodayHydrationLogs,
    getTodayHydrationMl,
} from '@/src/features/hydration/intake';
import { scheduleHydrationReminders } from '@/src/features/hydration/service';
import { useCompanionAccess, useCompanionModeStore } from '@/src/features/support-circle/mode';
import type { BioDigitalTwin } from '@/src/types';

interface HydrationReminderProps {
  profile: BioDigitalTwin;
}

export function HydrationReminder({ profile }: HydrationReminderProps) {
  const { canView, canEdit } = useCompanionAccess();
  const ownerName = useCompanionModeStore((s) => s.session?.snapshot.firstName?.trim());
  const logHydrationIntake = useBioTwinStore((s) => s.logHydrationIntake);
  const deleteHydrationIntake = useBioTwinStore((s) => s.deleteHydrationIntake);
  const updateSettings = useBioTwinStore((s) => s.updateSettings);
  const [sheetOpen, setSheetOpen] = useState(false);
  const viewable = canView('hydration');
  const editable = canEdit('hydration');

  const todayMl = getTodayHydrationMl(profile);
  const todayLogs = getTodayHydrationLogs(profile);
  const targetMl = getHydrationTargetMl(profile);
  const history = getHydrationHistory(profile);
  const currentLabel = `${todayMl.toLocaleString()} ml`;
  const goalLabel = `of ${formatHydrationMl(targetMl)}`;

  const toggleReminder = async (enabled: boolean) => {
    await updateSettings({ hydrationReminderEnabled: enabled });
    try {
      await scheduleHydrationReminders(enabled);
    } catch {
      // Notification scheduling is unavailable on web and without permission; the setting still saves.
    }
  };

  return (
    <>
      <Pressable
        onPress={() => {
          if (!viewable) return;
          setSheetOpen(true);
        }}
        disabled={!viewable}
        style={({ pressed }) => [styles.card, pressed && viewable && styles.cardPressed]}
        accessibilityRole={viewable ? 'button' : 'summary'}
        accessibilityState={{ disabled: !viewable }}
        accessibilityLabel={
          editable
            ? `${copy.hydrationLog.prompt}. ${currentLabel} ${goalLabel}. Open to log water.`
            : `${copy.hydrationLog.prompt}. ${currentLabel} ${goalLabel}. Open to view logs.`
        }
      >
        <WaterWaveBackground fillRatio={getHydrationWaveFill(todayMl, targetMl)} />
        <View style={styles.content}>
          <ThemedText variant="subtitle" style={styles.prompt}>
            {copy.hydrationLog.prompt}
          </ThemedText>
          <View style={styles.readout}>
            <DisplayNumber
              value={todayMl.toLocaleString()}
              variant="hero"
              suffix="ml"
              style={styles.currentMl}
            />
            <ThemedText variant="caption" muted style={styles.goal}>
              {goalLabel}
            </ThemedText>
          </View>
        </View>
      </Pressable>

      <HydrationLogSheet
        visible={sheetOpen && viewable}
        todayMl={todayMl}
        targetMl={targetMl}
        logs={todayLogs}
        history={history}
        reminderEnabled={profile.settings.hydrationReminderEnabled}
        readOnly={!editable}
        ownerName={ownerName}
        onAdd={(ml, source) => {
          if (!editable) return;
          void logHydrationIntake(ml, source);
        }}
        onDelete={(id) => {
          if (!editable) return;
          void deleteHydrationIntake(id);
        }}
        onChangeTarget={(ml) => {
          if (!editable) return;
          void updateSettings({ hydrationTargetMl: ml });
        }}
        onToggleReminder={(enabled) => {
          if (!editable) return;
          void toggleReminder(enabled);
        }}
        onClose={() => setSheetOpen(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    height: 148,
    minHeight: 148,
    maxHeight: 148,
    ...panel,
    overflow: 'hidden',
    backgroundColor: hydrationPalette.card,
    borderWidth: 1,
    borderColor: hydrationPalette.outline,
    ...shadows.card,
  },
  cardPressed: {
    opacity: 0.94,
    transform: [{ scale: 0.995 }],
  },
  content: {
    ...StyleSheet.absoluteFill,
    paddingLeft: spacing.md + 3,
    paddingRight: spacing.md,
    paddingBottom: spacing.md,
    paddingTop: spacing.md - 5,
    zIndex: 1,
  },
  prompt: {
    letterSpacing: -0.2,
  },
  readout: {
    marginTop: 'auto',
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
    gap: 2,
  },
  currentMl: {
    color: colors.text,
  },
  goal: {
    letterSpacing: 0,
    color: 'rgba(47, 47, 47, 0.66)',
  },
});
