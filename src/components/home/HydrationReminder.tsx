import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { HydrationLogSheet } from '@/src/components/home/HydrationLogSheet';
import { WaterWaveBackground, hydrationPalette } from '@/src/components/home/WaterWaveBackground';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, radius, shadows, spacing } from '@/src/constants/design';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import {
  DAILY_HYDRATION_TARGET_ML,
  formatHydrationMl,
  getHydrationWaveFill,
  getTodayHydrationLogs,
  getTodayHydrationMl,
} from '@/src/features/hydration/intake';
import type { BioDigitalTwin } from '@/src/types';

interface HydrationReminderProps {
  profile: BioDigitalTwin;
}

export function HydrationReminder({ profile }: HydrationReminderProps) {
  const logHydrationIntake = useBioTwinStore((s) => s.logHydrationIntake);
  const deleteHydrationIntake = useBioTwinStore((s) => s.deleteHydrationIntake);
  const [sheetOpen, setSheetOpen] = useState(false);

  const todayMl = getTodayHydrationMl(profile);
  const todayLogs = getTodayHydrationLogs(profile);
  const subtitle = `${todayMl.toLocaleString()} of ${formatHydrationMl(DAILY_HYDRATION_TARGET_ML)}`;

  return (
    <>
      <View style={styles.card}>
        <Pressable
          onPress={() => setSheetOpen(true)}
          style={({ pressed }) => [styles.hit, pressed && styles.cardPressed]}
          accessibilityRole="button"
          accessibilityLabel={`${copy.hydrationLog.prompt}. ${subtitle}. Open to log water.`}
        >
          <WaterWaveBackground fillRatio={getHydrationWaveFill(todayMl)} />
          <View style={styles.content}>
            <ThemedText variant="subtitle" style={styles.prompt}>
              {copy.hydrationLog.prompt}
            </ThemedText>
            <ThemedText variant="caption" muted style={styles.subtitle}>
              {subtitle}
            </ThemedText>
          </View>
        </Pressable>
        <Pressable
          onPress={() => router.push('/hydration-guide')}
          style={({ pressed }) => [styles.infoButton, pressed && styles.infoButtonPressed]}
          accessibilityRole="button"
          accessibilityLabel={copy.hydrationLog.openGuide}
          hitSlop={8}
        >
          <SymbolView
            name={{ ios: 'info.circle', android: 'info', web: 'info' }}
            size={18}
            tintColor={colors.textMuted}
          />
        </Pressable>
      </View>

      <HydrationLogSheet
        visible={sheetOpen}
        todayMl={todayMl}
        logs={todayLogs}
        onAdd={(ml, source) => void logHydrationIntake(ml, source)}
        onDelete={(id) => void deleteHydrationIntake(id)}
        onClose={() => setSheetOpen(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 148,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: hydrationPalette.card,
    ...shadows.card,
  },
  hit: {
    flex: 1,
  },
  cardPressed: {
    opacity: 0.94,
    transform: [{ scale: 0.995 }],
  },
  content: {
    flex: 1,
    padding: spacing.md,
    paddingRight: 40,
    zIndex: 1,
    gap: 2,
  },
  prompt: {
    letterSpacing: -0.3,
  },
  subtitle: {
    maxWidth: '92%',
  },
  infoButton: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 28,
    height: 28,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  infoButtonPressed: {
    opacity: 0.7,
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
  },
});
