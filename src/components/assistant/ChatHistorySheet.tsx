import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LogSheetHost } from '@/src/components/home/LogSheetHost';
import { LOG_SHEET_TOP_OFFSET, useLogSheetMotion } from '@/src/components/home/useLogSheetMotion';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { capsule, colors, fonts, layout, radius, shadows, spacing } from '@/src/constants/design';
import { DEFAULT_CHAT_TITLE, type ChatThread, useChatStore } from '@/src/features/assistant/chat-store';

type HistoryBucket = 'today' | 'week' | 'month' | 'older';

function startOfLocalDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function daysBefore(from: Date, days: number) {
  const next = startOfLocalDay(from);
  next.setDate(next.getDate() - days);
  return next;
}

function bucketForUpdatedAt(updatedAt: string, now = new Date()): HistoryBucket {
  const updated = new Date(updatedAt);
  if (updated >= startOfLocalDay(now)) return 'today';
  if (updated >= daysBefore(now, 7)) return 'week';
  if (updated >= daysBefore(now, 30)) return 'month';
  return 'older';
}

function formatChatStamp(updatedAt: string, bucket: HistoryBucket) {
  const date = new Date(updatedAt);
  if (bucket === 'today') {
    return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  }
  return date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

function groupThreads(threads: ChatThread[]) {
  const sorted = [...threads].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const groups: { key: HistoryBucket; title: string; threads: ChatThread[] }[] = [
    { key: 'today', title: copy.assistant.historyToday, threads: [] },
    { key: 'week', title: copy.assistant.historyLast7Days, threads: [] },
    { key: 'month', title: copy.assistant.historyLast30Days, threads: [] },
    { key: 'older', title: copy.assistant.historyOlder, threads: [] },
  ];
  for (const thread of sorted) {
    const bucket = bucketForUpdatedAt(thread.updatedAt);
    const group = groups.find((item) => item.key === bucket);
    group?.threads.push(thread);
  }
  return groups.filter((group) => group.threads.length > 0);
}

interface ChatHistorySheetProps {
  visible: boolean;
  onClose: () => void;
}

export function ChatHistorySheet({ visible, onClose }: ChatHistorySheetProps) {
  const insets = useSafeAreaInsets();
  const { presented, sheetStyle, backdropStyle } = useLogSheetMotion(visible);
  const threads = useChatStore((s) => s.threads);
  const activeThreadId = useChatStore((s) => s.activeThreadId);
  const createThread = useChatStore((s) => s.createThread);
  const setActiveThread = useChatStore((s) => s.setActiveThread);
  const deleteThread = useChatStore((s) => s.deleteThread);
  const renameThread = useChatStore((s) => s.renameThread);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');

  const groups = groupThreads(threads);

  const startRename = (id: string, title: string) => {
    setRenamingId(id);
    setRenameDraft(title);
  };

  const commitRename = () => {
    if (!renamingId) return;
    renameThread(renamingId, renameDraft);
    setRenamingId(null);
    setRenameDraft('');
  };

  const handleNewChat = () => {
    createThread();
    setRenamingId(null);
    onClose();
  };

  const handleSelect = (id: string) => {
    setActiveThread(id);
    setRenamingId(null);
    onClose();
  };

  const handleDelete = (id: string) => {
    const run = () => {
      deleteThread(id);
      setRenamingId((current) => (current === id ? null : current));
    };

    if (Platform.OS === 'web') {
      run();
      return;
    }

    Alert.alert(copy.assistant.deleteChat, copy.assistant.deleteChatConfirm, [
      { text: copy.assistant.deleteChatCancel, style: 'cancel' },
      { text: copy.assistant.deleteChatAction, style: 'destructive', onPress: run },
    ]);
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
              <View style={styles.header}>
                <ThemedText variant="title">{copy.assistant.chatHistory}</ThemedText>
                <Pressable
                  onPress={onClose}
                  hitSlop={8}
                  style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                >
                  <SymbolView
                    name={{ ios: 'xmark', android: 'close', web: 'close' }}
                    size={18}
                    tintColor={colors.text}
                  />
                </Pressable>
              </View>

              <Pressable
                onPress={handleNewChat}
                style={({ pressed }) => [styles.newChatButton, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel={copy.assistant.newChat}
              >
                <SymbolView
                  name={{ ios: 'plus', android: 'add', web: 'add' }}
                  size={16}
                  tintColor={colors.ctaText}
                />
                <ThemedText variant="labelMd" style={styles.newChatLabel}>
                  {copy.assistant.newChat}
                </ThemedText>
              </Pressable>

              <ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                style={styles.list}
                contentContainerStyle={styles.listContent}
              >
                {groups.map((group) => (
                  <View key={group.key} style={styles.section}>
                    <ThemedText variant="labelCaps" muted style={styles.sectionHeading}>
                      {group.title}
                    </ThemedText>
                    {group.threads.map((thread) => {
                      const active = thread.id === activeThreadId;
                      const editing = renamingId === thread.id;
                      const stamp = formatChatStamp(thread.updatedAt, group.key);
                      return (
                        <View key={thread.id} style={[styles.row, active && styles.rowActive]}>
                          {editing ? (
                            <TextInput
                              value={renameDraft}
                              onChangeText={setRenameDraft}
                              onSubmitEditing={commitRename}
                              onBlur={commitRename}
                              autoFocus
                              returnKeyType="done"
                              style={styles.renameInput}
                              placeholder={DEFAULT_CHAT_TITLE}
                              placeholderTextColor={colors.textLight}
                            />
                          ) : (
                            <Pressable
                              onPress={() => handleSelect(thread.id)}
                              style={styles.rowMain}
                              accessibilityRole="button"
                              accessibilityLabel={`${thread.title}, ${stamp}`}
                              accessibilityState={{ selected: active }}
                            >
                              <ThemedText variant="body" numberOfLines={1} style={styles.rowTitle}>
                                {thread.title}
                              </ThemedText>
                              <ThemedText variant="caption" muted>
                                {stamp}
                              </ThemedText>
                            </Pressable>
                          )}
                          <Pressable
                            onPress={() => (editing ? commitRename() : startRename(thread.id, thread.title))}
                            hitSlop={8}
                            style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
                            accessibilityRole="button"
                            accessibilityLabel={copy.assistant.renameChat}
                          >
                            <SymbolView
                              name={{ ios: 'pencil', android: 'edit', web: 'edit' }}
                              size={16}
                              tintColor={colors.textMuted}
                            />
                          </Pressable>
                          <Pressable
                            onPress={() => handleDelete(thread.id)}
                            hitSlop={8}
                            style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
                            accessibilityRole="button"
                            accessibilityLabel={copy.assistant.deleteChat}
                          >
                            <SymbolView
                              name={{ ios: 'trash', android: 'delete_outline', web: 'delete_outline' }}
                              size={16}
                              tintColor={colors.textMuted}
                            />
                          </Pressable>
                        </View>
                      );
                    })}
                  </View>
                ))}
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
    backgroundColor: 'rgba(47, 47, 47, 0.28)',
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
    gap: spacing.sm,
    overflow: 'hidden',
    ...shadows.float,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.border,
    marginBottom: spacing.xs,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  newChatButton: {
    ...capsule,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.cta,
  },
  newChatLabel: {
    color: colors.ctaText,
  },
  list: {
    flex: 1,
  },
  listContent: {
    gap: spacing.md,
    paddingBottom: spacing.sm,
  },
  section: {
    gap: spacing.xs,
  },
  sectionHeading: {
    paddingLeft: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingLeft: spacing.md,
    paddingRight: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowActive: {
    backgroundColor: colors.surfaceWarm,
    borderColor: colors.borderLight,
  },
  rowMain: {
    flex: 1,
    minHeight: 28,
    justifyContent: 'center',
    gap: 2,
  },
  rowTitle: {
    fontFamily: fonts.body,
  },
  renameInput: {
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
    fontFamily: fonts.body,
    color: colors.text,
    paddingVertical: 0,
  },
  iconButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
