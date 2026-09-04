import { SymbolView } from 'expo-symbols';
import { useEffect, useId, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { HydrationIconBadge, HYDRATION_ICON_CIRCLE } from '@/src/components/home/HydrationPresetIcon';
import { LogSheetHost } from '@/src/components/home/LogSheetHost';
import { LOG_SHEET_TOP_OFFSET, useLogSheetMotion } from '@/src/components/home/useLogSheetMotion';
import { WaterWaveBackground, hydrationPalette } from '@/src/components/home/WaterWaveBackground';
import { SettingsGroup, SettingsRow } from '@/src/components/profile/SettingsList';
import { Button } from '@/src/components/ui/Button';
import { DisplayNumber } from '@/src/components/ui/DisplayNumber';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { capsule, colors, fonts, layout, radius, spacing } from '@/src/constants/design';
import {
    HYDRATION_GOAL_OPTIONS_ML,
    HYDRATION_LOG_LABELS,
    HYDRATION_LOG_PRESETS,
    formatHydrationHistoryDay,
    formatHydrationLiters,
    formatHydrationLogTime,
    formatHydrationMl,
    getHydrationFillRatio,
    getHydrationWaveFill,
    type HydrationDayTotal,
} from '@/src/features/hydration/intake';
import { getHydrationNudge } from '@/src/features/hydration/nudge';
import type { HydrationLogEntry, HydrationLogSource } from '@/src/types';

const GOAL_ICON = { ios: 'target', android: 'track_changes', web: 'track_changes' } as const;
const HISTORY_ICON = { ios: 'clock.arrow.circlepath', android: 'history', web: 'history' } as const;

interface HydrationLogSheetProps {
  visible: boolean;
  todayMl: number;
  targetMl: number;
  logs: HydrationLogEntry[];
  history: HydrationDayTotal[];
  reminderEnabled: boolean;
  onAdd: (ml: number, source: HydrationLogSource) => void;
  onDelete: (entryId: string) => void;
  onChangeTarget: (ml: number) => void;
  onToggleReminder: (enabled: boolean) => void;
  onClose: () => void;
  readOnly?: boolean;
  /** Mom's first name, shown to a companion viewing her logs. */
  ownerName?: string;
}

export function HydrationLogSheet({
  visible,
  todayMl,
  targetMl,
  logs,
  history,
  reminderEnabled,
  onAdd,
  onDelete,
  onChangeTarget,
  onToggleReminder,
  onClose,
  readOnly = false,
  ownerName,
}: HydrationLogSheetProps) {
  const insets = useSafeAreaInsets();
  const [customValue, setCustomValue] = useState('');
  const [goalOpen, setGoalOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const { presented, sheetStyle, backdropStyle } = useLogSheetMotion(visible);

  useEffect(() => {
    if (visible) return;
    setGoalOpen(false);
    setHistoryOpen(false);
  }, [visible]);

  const addCustom = () => {
    const ml = Number.parseInt(customValue.replace(/[^\d]/g, ''), 10);
    if (!Number.isFinite(ml) || ml <= 0) return;
    onAdd(ml, 'custom');
    setCustomValue('');
  };

  return (
    <LogSheetHost visible={visible} presented={presented} onRequestClose={onClose}>
      <View style={styles.overlay}>
        {presented ? (
          <>
            <Animated.View style={[styles.backdrop, backdropStyle]}>
              <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Dismiss" />
            </Animated.View>
            <Animated.View
              style={[
                styles.sheet,
                {
                  top: layout.statusBarHeight + LOG_SHEET_TOP_OFFSET,
                  paddingBottom: Math.max(insets.bottom, spacing.md) + layout.bottomInsetExtra,
                },
                sheetStyle,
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
            <View style={styles.header}>
              <ThemedText variant="title" style={styles.title}>
                {copy.hydrationLog.sheetTitle}
              </ThemedText>
              <Pressable
                onPress={onClose}
                style={({ pressed }) => [styles.headerDone, pressed && styles.headerDonePressed]}
                accessibilityRole="button"
                accessibilityLabel={copy.hydrationLog.done}
                hitSlop={8}
              >
                <ThemedText variant="labelMd" style={styles.headerDoneLabel}>
                  {copy.hydrationLog.done}
                </ThemedText>
              </Pressable>
            </View>
            {readOnly ? (
              <ThemedText variant="bodySmall" muted style={styles.hint}>
                {ownerName
                  ? copy.hydrationLog.viewOnlyHint.replace('{name}', ownerName)
                  : copy.hydrationLog.viewOnlyHintFallback}
              </ThemedText>
            ) : null}

            <View style={styles.tank}>
              <WaterWaveBackground fillRatio={getHydrationWaveFill(todayMl, targetMl)} />
              <TankReadoutGlow />
              <View style={styles.tankReadout}>
                <DisplayNumber value={todayMl.toLocaleString()} variant="hero" suffix="ml" />
                <ThemedText variant="caption" muted style={styles.tankGoal}>
                  of {formatHydrationMl(targetMl)}
                </ThemedText>
              </View>
            </View>
            <ThemedText variant="caption" numberOfLines={1} style={styles.nudge}>
              {getHydrationNudge(todayMl, targetMl)}
            </ThemedText>

            {readOnly ? null : (
              <>
                <ThemedText variant="labelCaps" muted style={styles.sectionHeading}>
                  {copy.hydrationLog.addAmountHeading}
                </ThemedText>
                <View style={styles.presetRow}>
                  {HYDRATION_LOG_PRESETS.map((preset) => (
                    <PresetButton
                      key={preset.id}
                      label={preset.label}
                      ml={preset.ml}
                      source={preset.id}
                      onAdd={() => onAdd(preset.ml, preset.id)}
                    />
                  ))}
                </View>

                <View style={styles.manualRow}>
                  <TextInput
                    value={customValue}
                    onChangeText={setCustomValue}
                    placeholder={copy.hydrationLog.manualLabel}
                    placeholderTextColor={colors.textLight}
                    keyboardType="number-pad"
                    returnKeyType="done"
                    onSubmitEditing={addCustom}
                    style={styles.manualInput}
                    accessibilityLabel={copy.hydrationLog.manualLabel}
                  />
                  <Button title={copy.hydrationLog.addAmount} onPress={addCustom} style={styles.manualAdd} />
                </View>
              </>
            )}

            <ThemedText variant="labelCaps" muted style={styles.sectionHeading}>
              {copy.hydrationLog.todayHeading}
            </ThemedText>
            <View style={styles.logList}>
              {logs.length === 0 ? (
                <ThemedText variant="caption" muted>
                  {copy.hydrationLog.emptyLogs}
                </ThemedText>
              ) : (
                logs.map((entry) => (
                  <View key={entry.id} style={styles.logRow}>
                    <HydrationIconBadge source={entry.source} size={34} iconSize={18} backgroundColor={colors.surface} />
                    <ThemedText variant="bodySmall" style={styles.logLabel}>
                      {HYDRATION_LOG_LABELS[entry.source]}
                    </ThemedText>
                    <ThemedText variant="bodySmall" muted style={styles.logAmount}>
                      {formatHydrationMl(entry.ml)}
                    </ThemedText>
                    <ThemedText variant="caption" muted>
                      {formatHydrationLogTime(entry.loggedAt)}
                    </ThemedText>
                    {readOnly ? null : (
                      <Pressable
                        onPress={() => onDelete(entry.id)}
                        style={({ pressed }) => [styles.deleteButton, pressed && styles.deleteButtonPressed]}
                        accessibilityRole="button"
                        accessibilityLabel={copy.hydrationLog.deleteLog}
                        hitSlop={8}
                      >
                        <SymbolView
                          name={{ ios: 'xmark', android: 'close', web: 'close' }}
                          size={11}
                          tintColor={colors.textMuted}
                        />
                      </Pressable>
                    )}
                  </View>
                ))
              )}
            </View>

            {readOnly ? null : (
              <>
                <ThemedText variant="labelCaps" muted style={styles.sectionHeading}>
                  {copy.hydrationLog.remindersHeading}
                </ThemedText>
                <SettingsGroup>
                  <SettingsRow
                    label={copy.hydrationLog.reminderLabel}
                    subtitle={copy.hydrationLog.reminderSubtitle}
                    switchValue={reminderEnabled}
                    onSwitchChange={onToggleReminder}
                    switchTrackOn="#34C759"
                    switchThumbOn="#FFFFFF"
                    isLast
                  />
                </SettingsGroup>
              </>
            )}

            <View style={styles.detailGroup}>
              <SettingsGroup>
                <SettingsRow
                  label={copy.hydrationLog.goalLabel}
                  icon={GOAL_ICON}
                  value={formatHydrationLiters(targetMl)}
                  showChevron={!readOnly}
                  onPress={readOnly ? undefined : () => setGoalOpen((open) => !open)}
                />
                {goalOpen && !readOnly ? (
                  <View style={styles.expanded}>
                    <ThemedText variant="caption" muted>
                      {copy.hydrationLog.goalHint}
                    </ThemedText>
                    <View style={styles.goalRow}>
                      {HYDRATION_GOAL_OPTIONS_ML.map((option) => {
                        const active = option === targetMl;
                        return (
                          <Pressable
                            key={option}
                            onPress={() => onChangeTarget(option)}
                            style={({ pressed }) => [
                              styles.goalChip,
                              active && styles.goalChipActive,
                              pressed && styles.goalChipPressed,
                            ]}
                            accessibilityRole="button"
                            accessibilityState={{ selected: active }}
                            accessibilityLabel={`Set daily goal to ${formatHydrationLiters(option)}`}
                          >
                            <ThemedText
                              variant="caption"
                              style={[styles.goalChipLabel, active && styles.goalChipLabelActive]}
                            >
                              {formatHydrationLiters(option)}
                            </ThemedText>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                ) : null}

                <SettingsRow
                  label={copy.hydrationLog.historyLabel}
                  icon={HISTORY_ICON}
                  showChevron
                  onPress={() => setHistoryOpen((open) => !open)}
                  isLast={!historyOpen}
                />
                {historyOpen ? (
                  <View style={[styles.expanded, styles.expandedLast]}>
                    {history.every((day) => day.ml === 0) ? (
                      <ThemedText variant="caption" muted>
                        {copy.hydrationLog.historyEmpty}
                      </ThemedText>
                    ) : (
                      history.map((day) => (
                        <View key={day.date} style={styles.historyRow}>
                          <ThemedText variant="bodySmall" style={styles.historyDay}>
                            {formatHydrationHistoryDay(day.date)}
                          </ThemedText>
                          <View style={styles.historyTrack}>
                            <View
                              style={[
                                styles.historyFill,
                                { width: `${Math.round(getHydrationFillRatio(day.ml, targetMl) * 100)}%` },
                              ]}
                            />
                          </View>
                          <ThemedText variant="caption" muted style={styles.historyValue}>
                            {formatHydrationMl(day.ml)}
                          </ThemedText>
                        </View>
                      ))
                    )}
                  </View>
                ) : null}
              </SettingsGroup>
            </View>

            <ThemedText variant="caption" muted style={styles.footnote}>
              {copy.hydrationLog.footnote}
            </ThemedText>
          </ScrollView>
            </Animated.View>
          </>
        ) : null}
      </View>
    </LogSheetHost>
  );
}

function TankReadoutGlow() {
  const instanceId = useId().replace(/:/g, '');
  const [size, setSize] = useState({ width: 0, height: 0 });
  const ready = size.width > 1 && size.height > 1;
  const cx = size.width / 2;
  const cy = size.height / 2;

  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        setSize((current) =>
          current.width === width && current.height === height ? current : { width, height }
        );
      }}
    >
      {ready ? (
        <Svg width={size.width} height={size.height}>
          <Defs>
            <RadialGradient
              id={`hyd-readout-${instanceId}`}
              cx={cx}
              cy={cy}
              rx={size.width * 0.42}
              ry={size.height * 0.5}
              fx={cx}
              fy={cy}
              gradientUnits="userSpaceOnUse"
            >
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.78" />
              <Stop offset="0.45" stopColor="#FFFFFF" stopOpacity="0.38" />
              <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect width={size.width} height={size.height} fill={`url(#hyd-readout-${instanceId})`} />
        </Svg>
      ) : null}
    </View>
  );
}

function PresetButton({
  label,
  ml,
  source,
  onAdd,
}: {
  label: string;
  ml: number;
  source: HydrationLogSource;
  onAdd: () => void;
}) {
  return (
    <Pressable
      onPress={onAdd}
      style={({ pressed }) => [styles.preset, pressed && styles.presetPressed]}
      accessibilityRole="button"
      accessibilityLabel={`Add ${label}, ${ml} milliliters`}
    >
      <HydrationIconBadge source={source} backgroundColor={colors.surface} />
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
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderCurve: 'continuous',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    overflow: 'hidden',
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
  header: {
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
    justifyContent: 'center',
  },
  title: {
    letterSpacing: -0.3,
    textAlign: 'center',
  },
  headerDone: {
    position: 'absolute',
    right: 0,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  headerDonePressed: {
    opacity: 0.6,
  },
  headerDoneLabel: {
    color: colors.accentDark,
  },
  hint: {
    textAlign: 'center',
  },
  tank: {
    minHeight: 140,
    height: 160,
    borderRadius: radius.xxl,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: hydrationPalette.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tankReadout: {
    alignItems: 'center',
    gap: 2,
    zIndex: 1,
  },
  tankGoal: {
    letterSpacing: 0,
    color: 'rgba(47, 47, 47, 0.66)',
  },
  nudge: {
    textAlign: 'left',
    marginTop: spacing.xs,
    paddingHorizontal: spacing.sm,
    color: 'rgba(47, 47, 47, 0.92)',
    fontSize: 13,
    lineHeight: 18,
  },
  sectionHeading: {
    marginTop: spacing.sm,
    paddingLeft: spacing.sm,
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    letterSpacing: 0.8,
  },
  presetRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  preset: {
    flex: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    minHeight: 48,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: HYDRATION_ICON_CIRCLE,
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
  manualRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  manualInput: {
    flex: 1,
    ...capsule,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    fontSize: 13,
    fontFamily: fonts.body,
    color: colors.text,
    backgroundColor: colors.background,
  },
  manualAdd: {
    paddingHorizontal: spacing.lg,
  },
  logList: {
    gap: spacing.xs,
  },
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    ...capsule,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: HYDRATION_ICON_CIRCLE,
  },
  logLabel: {
    fontWeight: '600',
  },
  logAmount: {
    flex: 1,
  },
  deleteButton: {
    width: 24,
    height: 24,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonPressed: {
    opacity: 0.7,
    backgroundColor: colors.surface,
  },
  detailGroup: {
    marginTop: spacing.sm,
  },
  expanded: {
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  expandedLast: {
    borderBottomWidth: 0,
  },
  goalRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  goalChip: {
    ...capsule,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  goalChipActive: {
    borderColor: colors.cta,
    backgroundColor: colors.accentLight,
  },
  goalChipPressed: {
    opacity: 0.9,
  },
  goalChipLabel: {
    color: colors.textMuted,
  },
  goalChipLabelActive: {
    color: colors.accentDark,
    fontWeight: '600',
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  historyDay: {
    width: 76,
  },
  historyTrack: {
    flex: 1,
    height: 6,
    borderRadius: radius.full,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  historyFill: {
    height: '100%',
    borderRadius: radius.full,
    backgroundColor: hydrationPalette.waveBack,
  },
  historyValue: {
    width: 64,
    textAlign: 'right',
  },
  footnote: {
    marginTop: spacing.sm,
    lineHeight: 18,
  },
});
