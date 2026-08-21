import { useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';

import { SymptomIcon } from '@/src/components/home/SymptomIcon';
import { AppModal } from '@/src/components/ui/AppModal';
import { Button } from '@/src/components/ui/Button';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, fonts, layout, radius, shadows, spacing } from '@/src/constants/design';
import {
  SYMPTOM_SEVERITY_OPTIONS,
  SYMPTOM_SEVERITY_THEME,
  SYMPTOM_TAG_OPTIONS,
  formatSymptomLabel,
  formatSymptomLogTime,
  getSymptomOption,
} from '@/src/features/home/check-in-constants';
import type { CheckInSymptomEntry, CheckInSymptomTag, SymptomLogDraft, SymptomSeverity } from '@/src/types';

interface SymptomLogSheetProps {
  visible: boolean;
  logs: CheckInSymptomEntry[];
  onLog: (draft: SymptomLogDraft) => void;
  onDelete: (entryId: string) => void;
  onClose: () => void;
  submitting?: boolean;
}

export function SymptomLogSheet({
  visible,
  logs,
  onLog,
  onDelete,
  onClose,
  submitting,
}: SymptomLogSheetProps) {
  const insets = useSafeAreaInsets();
  const statusBarOffset = Platform.OS === 'web' ? layout.statusBarHeight : insets.top;
  const [selectedTag, setSelectedTag] = useState<CheckInSymptomTag | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [severity, setSeverity] = useState<SymptomSeverity>('moderate');
  const [note, setNote] = useState('');
  const [customLabel, setCustomLabel] = useState('');

  useEffect(() => {
    if (!visible) return;
    setSelectedTag(null);
    setMenuOpen(false);
    setSeverity('moderate');
    setNote('');
    setCustomLabel('');
  }, [visible]);

  const orderedLogs = useMemo(
    () => [...logs].sort((a, b) => (b.loggedAt || '').localeCompare(a.loggedAt || '')),
    [logs]
  );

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
              {copy.symptomsLog.sheetTitle}
            </ThemedText>
            <ThemedText variant="bodySmall" muted style={styles.hint}>
              {copy.symptomsLog.sheetHint}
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
                      <SymptomIcon icon={selectedOption.icon} size={18} color={colors.accentDark} />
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
                  tintColor={colors.textMuted}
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
                        <View style={[styles.menuIcon, active && styles.menuIconActive]}>
                          <SymptomIcon
                            icon={option.icon}
                            size={16}
                            color={active ? colors.accentDark : colors.textMuted}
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

            <View style={styles.compose}>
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
                        variant="caption"
                        style={[styles.severityLabel, active && { color: theme.text, fontWeight: '600' }]}
                      >
                        {option.label}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>

              <ThemedText variant="caption" muted>
                {copy.symptomsLog.noteLabel}
              </ThemedText>
              <TextInput
                value={note}
                onChangeText={setNote}
                placeholder={copy.symptomsLog.notePlaceholder}
                placeholderTextColor={colors.textLight}
                autoCapitalize="sentences"
                multiline
                style={[styles.input, styles.noteInput]}
                accessibilityLabel={copy.symptomsLog.noteLabel}
              />

              <Button
                title={copy.symptomsLog.log}
                onPress={logSymptom}
                disabled={!canLog}
                size="lg"
              />
            </View>

            <View style={styles.logList}>
              <ThemedText variant="labelMd" style={styles.logHeading}>
                {copy.symptomsLog.todayLogs}
              </ThemedText>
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
                    <View key={entry.id} style={styles.logCard}>
                      <View style={styles.logRow}>
                        <View style={styles.logIcon}>
                          <SymptomIcon icon={option.icon} size={16} color={colors.accentDark} />
                        </View>
                        <View style={styles.logMeta}>
                          <ThemedText variant="bodySmall" style={styles.logLabel}>
                            {formatSymptomLabel(entry)}
                          </ThemedText>
                          {time ? (
                            <ThemedText variant="caption" muted>
                              {time}
                            </ThemedText>
                          ) : null}
                        </View>
                        <View style={styles.logActions}>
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
                              tintColor={colors.textMuted}
                            />
                          </Pressable>
                        </View>
                      </View>
                      {entry.note ? (
                        <View style={styles.noteBox}>
                          <ThemedText variant="caption" muted>
                            {copy.symptomsLog.noteLabel}
                          </ThemedText>
                          <ThemedText variant="bodySmall" style={styles.logNote}>
                            {entry.note}
                          </ThemedText>
                        </View>
                      ) : null}
                    </View>
                  );
                })
              )}
            </View>

            <Button title={copy.symptomsLog.done} variant="ghost" onPress={onClose} />
          </ScrollView>
        </Animated.View>
      </View>
    </AppModal>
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
    gap: spacing.md,
    paddingBottom: spacing.xs,
  },
  title: {
    letterSpacing: -0.3,
  },
  hint: {
    marginBottom: spacing.xs,
  },
  dropdown: {
    zIndex: 2,
  },
  trigger: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  triggerOpen: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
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
    backgroundColor: colors.surfaceMuted,
  },
  triggerLabel: {
    color: colors.text,
  },
  menu: {
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: colors.cta,
    borderBottomLeftRadius: radius.md,
    borderBottomRightRadius: radius.md,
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
    backgroundColor: colors.accentLight,
  },
  menuItemPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  menuIcon: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
  },
  menuIconActive: {
    backgroundColor: colors.surface,
  },
  menuLabel: {
    flex: 1,
    color: colors.text,
  },
  menuLabelActive: {
    color: colors.accentDark,
    fontWeight: '600',
  },
  compose: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    fontSize: 16,
    fontFamily: fonts.body,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  noteInput: {
    minHeight: 72,
    textAlignVertical: 'top',
  },
  severityRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  severityChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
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
  logHeading: {
    color: colors.textMuted,
  },
  logCard: {
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted,
  },
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  logActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  severityTag: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  severityTagLabel: {
    fontWeight: '600',
  },
  logIcon: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  logMeta: {
    flex: 1,
    gap: 1,
  },
  logLabel: {
    fontWeight: '600',
  },
  noteBox: {
    gap: 2,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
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
});
