import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';

import { WaterWaveBackground, hydrationPalette } from '@/src/components/home/WaterWaveBackground';
import { AppModal } from '@/src/components/ui/AppModal';
import { Button } from '@/src/components/ui/Button';
import { DisplayNumber } from '@/src/components/ui/DisplayNumber';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, fonts, layout, radius, shadows, spacing } from '@/src/constants/design';
import {
  DAILY_HYDRATION_TARGET_ML,
  HYDRATION_LOG_LABELS,
  HYDRATION_LOG_PRESETS,
  formatHydrationLogTime,
  formatHydrationMl,
  getHydrationWaveFill,
} from '@/src/features/hydration/intake';
import type { HydrationLogEntry, HydrationLogSource } from '@/src/types';

interface HydrationLogSheetProps {
  visible: boolean;
  todayMl: number;
  logs: HydrationLogEntry[];
  onAdd: (ml: number, source: HydrationLogSource) => void;
  onDelete: (entryId: string) => void;
  onClose: () => void;
}

export function HydrationLogSheet({
  visible,
  todayMl,
  logs,
  onAdd,
  onDelete,
  onClose,
}: HydrationLogSheetProps) {
  const insets = useSafeAreaInsets();
  const [customValue, setCustomValue] = useState('');
  const statusBarOffset = Platform.OS === 'web' ? layout.statusBarHeight : insets.top;

  const addCustom = () => {
    const ml = Number.parseInt(customValue.replace(/[^\d]/g, ''), 10);
    if (!Number.isFinite(ml) || ml <= 0) return;
    onAdd(ml, 'custom');
    setCustomValue('');
  };

  return (
    <AppModal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Dismiss" />
        <Animated.View
          entering={SlideInDown.springify().damping(18).stiffness(180)}
          exiting={SlideOutDown.duration(220)}
          style={[
            styles.sheet,
            {
              marginTop: statusBarOffset + 10,
              paddingBottom: Math.max(insets.bottom, spacing.md) + layout.bottomInsetExtra,
            },
          ]}
        >
          <View style={styles.handle} />
          <ScrollView
            bounces={false}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={styles.sheetScroll}
            contentContainerStyle={styles.sheetContent}
          >
            <ThemedText variant="title" style={styles.title}>
              {copy.hydrationLog.sheetTitle}
            </ThemedText>
            <ThemedText variant="bodySmall" muted style={styles.hint}>
              {copy.hydrationLog.sheetHint}
            </ThemedText>

            <View style={styles.tank}>
              <WaterWaveBackground fillRatio={getHydrationWaveFill(todayMl)} />
              <View style={styles.tankReadout}>
                <DisplayNumber value={todayMl.toLocaleString()} variant="lg" suffix="ml" />
                <View style={styles.tankDivider} />
                <ThemedText variant="caption" muted>
                  of {formatHydrationMl(DAILY_HYDRATION_TARGET_ML)}
                </ThemedText>
              </View>
            </View>

            <View style={styles.presetRow}>
              {HYDRATION_LOG_PRESETS.map((preset) => (
                <PresetButton
                  key={preset.id}
                  label={preset.label}
                  ml={preset.ml}
                  onAdd={() => onAdd(preset.ml, preset.id)}
                />
              ))}
            </View>

            <ThemedText variant="caption" muted style={styles.customLabel}>
              {copy.hydrationLog.customLabel}
            </ThemedText>
            <View style={styles.manualRow}>
              <TextInput
                value={customValue}
                onChangeText={setCustomValue}
                placeholder="ml"
                placeholderTextColor={colors.textLight}
                keyboardType="number-pad"
                returnKeyType="done"
                onSubmitEditing={addCustom}
                style={styles.manualInput}
                accessibilityLabel="Amount in milliliters"
              />
              <Button title={copy.hydrationLog.addAmount} onPress={addCustom} style={styles.manualAdd} />
            </View>

            <View style={styles.logList}>
              {logs.length === 0 ? (
                <ThemedText variant="caption" muted>
                  {copy.hydrationLog.emptyLogs}
                </ThemedText>
              ) : (
                logs.map((entry) => (
                  <View key={entry.id} style={styles.logRow}>
                    <View style={styles.logMeta}>
                      <ThemedText variant="bodySmall" style={styles.logLabel}>
                        {HYDRATION_LOG_LABELS[entry.source]}
                      </ThemedText>
                      <ThemedText variant="caption" muted>
                        {formatHydrationMl(entry.ml)} · {formatHydrationLogTime(entry.loggedAt)}
                      </ThemedText>
                    </View>
                    <Pressable
                      onPress={() => onDelete(entry.id)}
                      style={({ pressed }) => [styles.deleteButton, pressed && styles.deleteButtonPressed]}
                      accessibilityRole="button"
                      accessibilityLabel={copy.hydrationLog.deleteLog}
                      hitSlop={8}
                    >
                      <SymbolView
                        name={{ ios: 'xmark', android: 'close', web: 'close' }}
                        size={14}
                        tintColor={colors.textMuted}
                      />
                    </Pressable>
                  </View>
                ))
              )}
            </View>

            <Button title={copy.hydrationLog.done} variant="ghost" onPress={onClose} />
          </ScrollView>
        </Animated.View>
      </View>
    </AppModal>
  );
}

function PresetButton({
  label,
  ml,
  onAdd,
}: {
  label: string;
  ml: number;
  onAdd: () => void;
}) {
  return (
    <Pressable
      onPress={onAdd}
      style={({ pressed }) => [styles.preset, pressed && styles.presetPressed]}
      accessibilityRole="button"
      accessibilityLabel={`Add ${label}, ${ml} milliliters`}
    >
      <ThemedText variant="subtitle" style={styles.presetLabel}>
        {label}
      </ThemedText>
      <ThemedText variant="caption" muted>
        {formatHydrationMl(ml)}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(20, 16, 14, 0.35)',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    flex: 1,
    ...shadows.float,
    zIndex: 2,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.border,
    marginBottom: spacing.sm,
  },
  sheetScroll: {
    flex: 1,
  },
  sheetContent: {
    gap: spacing.sm,
    paddingBottom: spacing.xs,
  },
  title: {
    letterSpacing: -0.3,
  },
  hint: {
    marginBottom: spacing.xs,
  },
  tank: {
    minHeight: 140,
    height: 160,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: hydrationPalette.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tankReadout: {
    alignItems: 'center',
    gap: 4,
    zIndex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  tankDivider: {
    width: 36,
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.textLight,
  },
  presetRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  preset: {
    flex: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    gap: 2,
  },
  presetPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  presetLabel: {
    fontFamily: fonts.display,
  },
  customLabel: {
    marginTop: spacing.xs,
  },
  manualRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  manualInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    fontSize: 16,
    fontFamily: fonts.body,
    color: colors.text,
    backgroundColor: colors.background,
  },
  manualAdd: {
    paddingHorizontal: spacing.lg,
  },
  logList: {
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted,
  },
  logMeta: {
    flex: 1,
    gap: 1,
  },
  logLabel: {
    fontWeight: '600',
  },
  deleteButton: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonPressed: {
    opacity: 0.7,
    backgroundColor: colors.surface,
  },
});
