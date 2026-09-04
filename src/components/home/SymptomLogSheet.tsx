import { SymbolView } from 'expo-symbols';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LogSheetHost } from '@/src/components/home/LogSheetHost';
import { SymptomIcon } from '@/src/components/home/SymptomIcon';
import { LOG_SHEET_TOP_OFFSET, useLogSheetMotion } from '@/src/components/home/useLogSheetMotion';
import { SettingsGroup, SettingsRow } from '@/src/components/profile/SettingsList';
import { Button } from '@/src/components/ui/Button';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { capsule, colors, fonts, layout, radius, spacing } from '@/src/constants/design';
import {
    SYMPTOM_SEVERITY_OPTIONS,
    SYMPTOM_SEVERITY_THEME,
    SYMPTOM_TAG_OPTIONS,
    formatSymptomHistoryDay,
    formatSymptomLabel,
    formatSymptomLogTime,
    getSymptomOption,
    type SymptomDayTotal,
} from '@/src/features/home/check-in-constants';
import type { CheckInSymptomEntry, CheckInSymptomTag, SymptomLogDraft, SymptomSeverity } from '@/src/types';

const HISTORY_ICON = { ios: 'clock.arrow.circlepath', android: 'history', web: 'history' } as const;
const HISTORY_FILL = '#E8B4C4';
const SYMPTOM_GLYPH = '#2F2F2F';
const SYMPTOM_HIGHLIGHT = '#D7F1DB';
const SYMPTOM_HIGHLIGHT_PRESSED = '#EDF9EF';

interface SymptomLogSheetProps {
  visible: boolean;
  logs: CheckInSymptomEntry[];
  history: SymptomDayTotal[];
  onLog: (draft: SymptomLogDraft) => void;
  onDelete: (entryId: string) => void;
  onClose: () => void;
  submitting?: boolean;
  readOnly?: boolean;
  /** Mom's first name, shown to a companion viewing her logs. */
  ownerName?: string;
}

export function SymptomLogSheet({
  visible,
  logs,
  history,
  onLog,
  onDelete,
  onClose,
  submitting,
  readOnly = false,
  ownerName,
}: SymptomLogSheetProps) {
  const insets = useSafeAreaInsets();
  const { presented, sheetStyle, backdropStyle } = useLogSheetMotion(visible);
  const [selectedTag, setSelectedTag] = useState<CheckInSymptomTag | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [severity, setSeverity] = useState<SymptomSeverity>('moderate');
  const [note, setNote] = useState('');
  const [customLabel, setCustomLabel] = useState('');
  const [historyOpen, setHistoryOpen] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setSelectedTag(null);
    setMenuOpen(false);
    setSeverity('moderate');
    setNote('');
    setCustomLabel('');
  }, [visible]);

  useEffect(() => {
    if (visible) return;
    setHistoryOpen(false);
  }, [visible]);

  const orderedLogs = useMemo(
    () => [...logs].sort((a, b) => (b.loggedAt || '').localeCompare(a.loggedAt || '')),
    [logs]
  );
  const historyMax = Math.max(1, ...history.map((day) => day.count));

  const selectedOption = selectedTag ? getSymptomOption(selectedTag) : null;
  const canLog =
    Boolean(selectedTag) &&
    !submitting &&
    (selectedTag !== 'other' || customLabel.trim().length > 0);

  const selectTag = (tag: CheckInSymptomTag) => {
    setSelectedTag(tag);
    setSeverity('moderate');
    if (tag !== 'other') setCustomLabel('');
    setMenuOpen(false);
  };

  const logSymptom = () => {
    if (!selectedTag || !canLog) return;
    onLog({
      tag: selectedTag,
      severity,
      note: note.trim() || undefined,
      customLabel: selectedTag === 'other' ? customLabel.trim() : undefined,
    });
    setNote('');
    setCustomLabel('');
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
                {copy.symptomsLog.sheetTitle}
              </ThemedText>
              <Pressable
                onPress={onClose}
                style={({ pressed }) => [styles.headerDone, pressed && styles.headerDonePressed]}
                accessibilityRole="button"
                accessibilityLabel={copy.symptomsLog.done}
                hitSlop={8}
              >
                <ThemedText variant="labelMd" style={styles.headerDoneLabel}>
                  {copy.symptomsLog.done}
                </ThemedText>
              </Pressable>
            </View>
            {readOnly ? (
              <ThemedText variant="bodySmall" muted style={styles.hint}>
                {ownerName
                  ? copy.symptomsLog.viewOnlyHint.replace('{name}', ownerName)
                  : copy.symptomsLog.viewOnlyHintFallback}
              </ThemedText>
            ) : null}

            {readOnly ? null : (
              <>
                <ThemedText variant="labelCaps" muted style={styles.sectionHeading}>
                  {copy.symptomsLog.addHeading}
                </ThemedText>
                <View style={styles.dropdown}>
                  <Pressable
                    onPress={() => setMenuOpen((open) => !open)}
                    disabled={submitting}
                    style={({ pressed }) => [styles.trigger, menuOpen && styles.triggerOpen, pressed && styles.triggerPressed]}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: menuOpen }}
                    accessibilityLabel={selectedOption?.label ?? copy.symptomsLog.chooseSymptom}
                  >
                    {selectedOption ? (
                      <View style={styles.triggerValue}>
                        <View style={styles.triggerIcon}>
                          <SymptomIcon icon={selectedOption.icon} size={18} color={SYMPTOM_GLYPH} />
                        </View>
                        <ThemedText variant="labelMd" style={styles.triggerLabel}>
                          {selectedOption.label}
                        </ThemedText>
                      </View>
                    ) : (
                      <ThemedText variant="labelMd" muted>
                        {copy.symptomsLog.chooseSymptom}
                      </ThemedText>
                    )}
                    <SymbolView
                      name={{
                        ios: menuOpen ? 'chevron.up' : 'chevron.down',
                        android: menuOpen ? 'expand_less' : 'expand_more',
                        web: menuOpen ? 'expand_less' : 'expand_more',
                      }}
                      size={18}
                      tintColor={SYMPTOM_GLYPH}
                    />
                  </Pressable>

                  {menuOpen ? (
                    <View style={styles.menu}>
                      {SYMPTOM_TAG_OPTIONS.map((option) => {
                        const active = selectedTag === option.value;
                        return (
                          <Pressable
                            key={option.value}
                            onPress={() => selectTag(option.value)}
                            disabled={submitting}
                            style={({ pressed }) => [
                              styles.menuItem,
                              active && styles.menuItemActive,
                              pressed && styles.menuItemPressed,
                            ]}
                            accessibilityRole="button"
                            accessibilityState={{ selected: active }}
                            accessibilityLabel={option.label}
                          >
                            <View style={[styles.menuIcon, !active && styles.menuIconIdle]}>
                              <SymptomIcon
                                icon={option.icon}
                                size={16}
                                color={SYMPTOM_GLYPH}
                              />
                            </View>
                            <ThemedText variant="bodySmall" style={[styles.menuLabel, active && styles.menuLabelActive]}>
                              {option.label}
                            </ThemedText>
                          </Pressable>
                        );
                      })}
                    </View>
                  ) : null}
                </View>

                {selectedTag === 'other' ? (
                  <TextInput
                    value={customLabel}
                    onChangeText={setCustomLabel}
                    placeholder={copy.symptomsLog.otherPlaceholder}
                    placeholderTextColor={colors.textLight}
                    autoCapitalize="sentences"
                    returnKeyType="done"
                    style={styles.input}
                    accessibilityLabel={copy.symptomsLog.otherPlaceholder}
                  />
                ) : null}

                <View style={styles.severityRow}>
                  {SYMPTOM_SEVERITY_OPTIONS.map((option) => {
                    const active = severity === option.value;
                    const theme = SYMPTOM_SEVERITY_THEME[option.value];
                    return (
                      <Pressable
                        key={option.value}
                        onPress={() => setSeverity(option.value)}
                        disabled={submitting}
                        style={[
                          styles.severityChip,
                          active && {
                            backgroundColor: theme.background,
                            borderColor: theme.border,
                          },
                        ]}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                        accessibilityLabel={option.label}
                      >
                        <ThemedText
                          variant="labelMd"
                          style={[styles.severityLabel, active && { color: theme.text, fontWeight: '600' }]}
                        >
                          {option.label}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>

                <ThemedText variant="caption" muted style={styles.noteLabel}>
                  {copy.symptomsLog.noteLabel}
                </ThemedText>
                <TextInput
                  value={note}
                  onChangeText={setNote}
                  placeholder={copy.symptomsLog.notePlaceholder}
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="sentences"
                  multiline
                  style={styles.noteInput}
                  accessibilityLabel={copy.symptomsLog.noteLabel}
                />

                <Button
                  title={copy.symptomsLog.log}
                  onPress={logSymptom}
                  disabled={!canLog}
                  size="lg"
                  style={styles.logButton}
                />
              </>
            )}

            <ThemedText variant="labelCaps" muted style={styles.sectionHeading}>
              {copy.symptomsLog.todayLogs}
            </ThemedText>
            <View style={styles.logList}>
              {orderedLogs.length === 0 ? (
                <ThemedText variant="caption" muted>
                  {copy.symptomsLog.emptyLogs}
                </ThemedText>
              ) : (
                orderedLogs.map((entry) => {
                  const option = getSymptomOption(entry.tag);
                  const time = formatSymptomLogTime(entry.loggedAt);
                  const severityOption = SYMPTOM_SEVERITY_OPTIONS.find((item) => item.value === entry.severity);
                  const severityTheme = SYMPTOM_SEVERITY_THEME[entry.severity];
                  return (
                    <View key={entry.id} style={styles.logBlock}>
                      <View
                        style={[
                          styles.logRow,
                          {
                            backgroundColor: severityTheme.background,
                            borderColor: severityTheme.border,
                          },
                        ]}
                      >
                        <View style={styles.logIcon}>
                          <SymptomIcon icon={option.icon} size={18} color={SYMPTOM_GLYPH} />
                        </View>
                        <View style={styles.logMain}>
                          <ThemedText
                            variant="bodySmall"
                            style={[styles.logLabel, { color: severityTheme.text }]}
                            numberOfLines={1}
                          >
                            {formatSymptomLabel(entry)}
                          </ThemedText>
                          <View
                            style={[
                              styles.severityTag,
                              {
                                backgroundColor: severityTheme.background,
                                borderColor: severityTheme.border,
                              },
                            ]}
                          >
                            <ThemedText variant="caption" style={[styles.severityTagLabel, { color: severityTheme.text }]}>
                              {severityOption?.label ?? entry.severity}
                            </ThemedText>
                          </View>
                        </View>
                        {time ? (
                          <ThemedText variant="caption" style={{ color: severityTheme.text }}>
                            {time}
                          </ThemedText>
                        ) : null}
                        {readOnly ? null : (
                          <Pressable
                            onPress={() => onDelete(entry.id)}
                            style={({ pressed }) => [styles.deleteButton, pressed && styles.deleteButtonPressed]}
                            accessibilityRole="button"
                            accessibilityLabel={copy.symptomsLog.deleteLog}
                            hitSlop={8}
                          >
                            <SymbolView
                              name={{ ios: 'xmark', android: 'close', web: 'close' }}
                              size={14}
                              tintColor={severityTheme.text}
                            />
                          </Pressable>
                        )}
                      </View>
                      {entry.note ? (
                        <View
                          style={[
                            styles.noteBox,
                            {
                              backgroundColor: severityTheme.background,
                              borderColor: severityTheme.border,
                            },
                          ]}
                        >
                          <ThemedText variant="caption" style={{ color: severityTheme.text }}>
                            {copy.symptomsLog.noteLabel}
                          </ThemedText>
                          <ThemedText variant="bodySmall" style={[styles.logNote, { color: severityTheme.text }]}>
                            {entry.note}
                          </ThemedText>
                        </View>
                      ) : null}
                    </View>
                  );
                })
              )}
            </View>

            <View style={styles.detailGroup}>
              <SettingsGroup>
                <SettingsRow
                  label={copy.symptomsLog.historyLabel}
                  icon={HISTORY_ICON}
                  showChevron
                  onPress={() => setHistoryOpen((open) => !open)}
                  isLast={!historyOpen}
                />
                {historyOpen ? (
                  <View style={[styles.expanded, styles.expandedLast]}>
                    {history.every((day) => day.count === 0) ? (
                      <ThemedText variant="caption" muted>
                        {copy.symptomsLog.historyEmpty}
                      </ThemedText>
                    ) : (
                      history.map((day) => (
                        <View key={day.date} style={styles.historyRow}>
                          <ThemedText variant="bodySmall" style={styles.historyDay}>
                            {formatSymptomHistoryDay(day.date)}
                          </ThemedText>
                          <View style={styles.historyTrack}>
                            <View
                              style={[
                                styles.historyFill,
                                { width: `${Math.round((day.count / historyMax) * 100)}%` },
                              ]}
                            />
                          </View>
                          <ThemedText variant="caption" muted style={styles.historyValue}>
                            {day.count}
                          </ThemedText>
                        </View>
                      ))
                    )}
                  </View>
                ) : null}
              </SettingsGroup>
            </View>

            <ThemedText variant="caption" muted style={styles.footnote}>
              {copy.symptomsLog.footnote}
            </ThemedText>
          </ScrollView>
            </Animated.View>
          </>
        ) : null}
      </View>
    </LogSheetHost>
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
  sectionHeading: {
    marginTop: spacing.sm,
    paddingLeft: spacing.sm,
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    letterSpacing: 0.8,
  },
  dropdown: {
    zIndex: 2,
  },
  trigger: {
    ...capsule,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  triggerOpen: {
    borderColor: colors.cta,
  },
  triggerPressed: {
    opacity: 0.92,
  },
  triggerValue: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  triggerIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: SYMPTOM_HIGHLIGHT,
  },
  triggerLabel: {
    color: colors.text,
  },
  menu: {
    marginTop: spacing.xs,
    borderWidth: 1,
    borderColor: colors.cta,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  menuItemActive: {
    backgroundColor: SYMPTOM_HIGHLIGHT,
  },
  menuItemPressed: {
    backgroundColor: SYMPTOM_HIGHLIGHT_PRESSED,
  },
  menuIcon: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  menuIconIdle: {
    backgroundColor: SYMPTOM_HIGHLIGHT,
  },
  menuLabel: {
    flex: 1,
    color: colors.text,
  },
  menuLabelActive: {
    color: colors.accentDark,
    fontWeight: '600',
  },
  input: {
    ...capsule,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    fontSize: 16,
    fontFamily: fonts.body,
    color: colors.text,
    backgroundColor: colors.background,
  },
  noteLabel: {
    paddingLeft: spacing.sm,
    fontSize: 12,
    lineHeight: 16,
  },
  noteInput: {
    minHeight: 88,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 14,
    lineHeight: 18,
    fontFamily: fonts.body,
    color: colors.text,
    backgroundColor: colors.background,
    textAlignVertical: 'top',
  },
  logButton: {
    marginTop: spacing.sm,
  },
  severityRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  severityChip: {
    flex: 1,
    ...capsule,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  severityLabel: {
    color: colors.textMuted,
  },
  logList: {
    gap: spacing.xs,
  },
  logBlock: {
    gap: spacing.xs,
  },
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    ...capsule,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  logIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  logMain: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  logLabel: {
    flexShrink: 1,
    fontWeight: '600',
  },
  severityTag: {
    flexShrink: 0,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  severityTagLabel: {
    fontWeight: '600',
  },
  noteBox: {
    gap: 2,
    marginLeft: 42,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  logNote: {
    color: colors.text,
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
    backgroundColor: HISTORY_FILL,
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
