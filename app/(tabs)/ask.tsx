import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { SymbolView } from 'expo-symbols';
import { useEffect, useRef, useState } from 'react';
import { FlatList, Keyboard, KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChatHistorySheet } from '@/src/components/assistant/ChatHistorySheet';
import { aiChatBackground } from '@/src/assets/images';
import { Screen } from '@/src/components/layout/Screen';
import { PlusIcon } from '@/src/components/meals/PlusIcon';
import { SoftAlert } from '@/src/components/ui/SoftAlert';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { capsule, colors, fonts, panel, radius, spacing } from '@/src/constants/design';
import { DEFAULT_CHAT_TITLE, useChatStore } from '@/src/features/assistant/chat-store';
import { mockAIProvider } from '@/src/lib/ai/mock-provider';
import type { ChatMessage } from '@/src/lib/ai/types';
import { getTabBarScrollPadding } from '@/src/lib/layout-insets';

const CHAT_PROMPTS = [
  {
    key: 'morningSickness' as const,
    icon: { ios: 'face.dashed' as const, android: 'sick' as const, web: 'sick' as const },
  },
  {
    key: 'safeExercises' as const,
    icon: { ios: 'figure.walk' as const, android: 'directions_walk' as const, web: 'directions_walk' as const },
  },
  {
    key: 'whatToEat' as const,
    icon: { ios: 'fork.knife' as const, android: 'restaurant' as const, web: 'restaurant' as const },
  },
  {
    key: 'symptomOkay' as const,
    icon: { ios: 'stethoscope' as const, android: 'health_and_safety' as const, web: 'health_and_safety' as const },
  },
];

export default function AskScreen() {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const promptBubbleWidth = windowWidth - spacing.md * 2 - 24;
  const recognitionRef = useRef<ChatSpeechRecognition | null>(null);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [listening, setListening] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showRedFlag, setShowRedFlag] = useState(false);
  const initializeChats = useChatStore((s) => s.initialize);
  const activeThreadId = useChatStore((s) => s.activeThreadId);
  const threads = useChatStore((s) => s.threads);
  const renameThread = useChatStore((s) => s.renameThread);
  const appendMessage = useChatStore((s) => s.appendMessage);
  const activeThread = threads.find((thread) => thread.id === activeThreadId) ?? threads[0];
  const messages = activeThread?.messages ?? [];
  const chatTitle = activeThread?.title ?? DEFAULT_CHAT_TITLE;

  useEffect(() => {
    void initializeChats();
  }, [initializeChats]);

  useEffect(() => {
    setRenaming(false);
    const lastAssistant = [...messages].reverse().find((item) => item.role === 'assistant');
    setShowRedFlag(lastAssistant?.isRedFlag === true);
  }, [activeThreadId]);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const show = Keyboard.addListener(showEvent, () => setKeyboardVisible(true));
    const hide = Keyboard.addListener(hideEvent, () => setKeyboardVisible(false));
    return () => {
      show.remove();
      hide.remove();
      recognitionRef.current?.stop();
    };
  }, []);

  const footerBottomPad = keyboardVisible
    ? spacing.md
    : getTabBarScrollPadding(insets.bottom) - spacing.md;

  const sendMessage = async (text: string, imageUri?: string, photoBase64?: string) => {
    const trimmed = text.trim();
    if ((!trimmed && !imageUri) || loading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: trimmed || 'Shared a photo',
      timestamp: new Date().toISOString(),
      imageUri,
    };

    const threadId = useChatStore.getState().activeThreadId;
    if (!threadId) return;

    appendMessage(threadId, userMessage);
    setInput('');
    setLoading(true);

    const history = useChatStore.getState().threads.find((thread) => thread.id === threadId)?.messages ?? [];
    let response: ChatMessage;
    if (photoBase64) {
      const analysis = await mockAIProvider.analyzePhoto(photoBase64);
      const foods = analysis.items.join(', ');
      response = await mockAIProvider.chat([
        ...history.slice(0, -1),
        {
          ...userMessage,
          content: trimmed
            ? `${trimmed}\n\nPhoto of: ${foods}.`
            : `I shared a photo that looks like ${foods}. What should I know about this for pregnancy nutrition?`,
        },
      ]);
    } else {
      response = await mockAIProvider.chat(history);
    }

    appendMessage(threadId, response);
    setShowRedFlag(response.isRedFlag === true);
    setLoading(false);
  };

  const handleSend = () => {
    void sendMessage(input);
  };

  const handleAttachPhoto = async () => {
    if (loading) return;
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;

    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.75,
      base64: true,
    });
    if (picked.canceled || !picked.assets[0]?.uri) return;

    const asset = picked.assets[0];
    await sendMessage(input, asset.uri, asset.base64 ?? undefined);
  };

  const handleToggleVoice = () => {
    if (listening) {
      recognitionRef.current?.stop();
      recognitionRef.current = null;
      setListening(false);
      return;
    }

    const SpeechRecognition = getSpeechRecognition();
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i += 1) {
        transcript += event.results[i][0]?.transcript ?? '';
      }
      setInput(transcript.trim());
    };
    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };
    recognition.onerror = () => {
      setListening(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  return (
    <Screen scroll={false} padded={false} backgroundSource={aiChatBackground}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={100}
      >
        <View style={styles.topBar}>
          <Pressable
            onPress={() => setHistoryOpen(true)}
            style={({ pressed }) => [styles.topBarButton, styles.topBarMenu, pressed && styles.topBarPressed]}
            accessibilityRole="button"
            accessibilityLabel={copy.assistant.chatHistory}
            hitSlop={6}
          >
            <SymbolView
              name={{ ios: 'ellipsis', android: 'more_horiz', web: 'more_horiz' }}
              size={16}
              tintColor={colors.text}
            />
          </Pressable>
          {renaming ? (
            <TextInput
              value={titleDraft}
              onChangeText={setTitleDraft}
              onSubmitEditing={() => {
                if (activeThread) renameThread(activeThread.id, titleDraft);
                setRenaming(false);
              }}
              onBlur={() => {
                if (activeThread) renameThread(activeThread.id, titleDraft);
                setRenaming(false);
              }}
              autoFocus
              returnKeyType="done"
              style={styles.topTitleInput}
              placeholder={copy.assistant.newChat}
              placeholderTextColor={colors.textLight}
            />
          ) : (
            <Pressable
              onPress={() => {
                setTitleDraft(chatTitle);
                setRenaming(true);
              }}
              style={styles.topTitleButton}
              accessibilityRole="button"
              accessibilityLabel={`${chatTitle}. Rename chat`}
            >
              <ThemedText variant="subtitle" numberOfLines={1} style={styles.topTitle}>
                {chatTitle}
              </ThemedText>
            </Pressable>
          )}
          <View style={styles.topBarButton} />
        </View>

        <View style={styles.header}>
          <ThemedText variant="title" style={styles.headerTitle}>
            {copy.assistant.title}
          </ThemedText>
        </View>

        {showRedFlag && (
          <View style={styles.alertWrap}>
            <SoftAlert
              visible={showRedFlag}
              variant="urgent"
              message={`${copy.assistant.redFlagTitle}. ${copy.assistant.redFlagBody}`}
            />
          </View>
        )}

        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          style={styles.messageList}
          contentContainerStyle={styles.messages}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <View
              style={[
                styles.bubble,
                styles.assistantBubble,
                styles.promptBubble,
                { width: promptBubbleWidth, maxWidth: promptBubbleWidth },
              ]}
            >
              <View style={styles.prompts}>
                {CHAT_PROMPTS.map((prompt) => (
                  <Pressable
                    key={prompt.key}
                    onPress={() => void sendMessage(copy.assistant.prompts[prompt.key])}
                    disabled={loading}
                    style={({ pressed }) => [styles.promptCapsule, pressed && styles.promptPressed]}
                    accessibilityRole="button"
                    accessibilityLabel={copy.assistant.prompts[prompt.key]}
                  >
                    <SymbolView
                      name={{ ios: prompt.icon.ios, android: prompt.icon.android, web: prompt.icon.web }}
                      size={16}
                      tintColor={colors.text}
                    />
                    <ThemedText variant="labelMd" style={styles.promptLabel}>
                      {copy.assistant.prompts[prompt.key]}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </View>
          }
          renderItem={({ item }) => (
            <View style={[styles.bubble, item.role === 'user' ? styles.userBubble : styles.assistantBubble]}>
              {item.imageUri ? (
                <Image source={{ uri: item.imageUri }} style={styles.attachedPhoto} contentFit="cover" />
              ) : null}
              {item.content ? (
                <ThemedText variant="bodySmall" style={item.role === 'user' ? styles.userText : undefined}>
                  {item.role === 'assistant' ? item.content.replace(/\n+Source:.*$/s, '').trimEnd() : item.content}
                </ThemedText>
              ) : null}
            </View>
          )}
        />

        <View style={[styles.footer, { paddingBottom: footerBottomPad }]}>
          <View style={styles.composer}>
            <View style={styles.inputBar}>
              <TextInput
                style={styles.input}
                placeholder={listening ? 'Listening...' : 'Ask anything...'}
                placeholderTextColor={colors.textLight}
                value={input}
                onChangeText={setInput}
                onSubmitEditing={handleSend}
                returnKeyType="send"
                blurOnSubmit
                numberOfLines={1}
                textAlignVertical="center"
              />
              <Pressable
                onPress={handleToggleVoice}
                style={styles.micButton}
                accessibilityRole="button"
                accessibilityLabel={listening ? 'Stop voice input' : 'Voice input'}
                hitSlop={6}
              >
                <SymbolView
                  name={{ ios: 'mic.fill', android: 'mic', web: 'mic' }}
                  size={16}
                  tintColor={listening ? colors.heart : colors.textMuted}
                />
              </Pressable>
            </View>
            <Pressable
              style={styles.attachButton}
              onPress={() => void handleAttachPhoto()}
              disabled={loading}
              accessibilityRole="button"
              accessibilityLabel="Add photo"
            >
              <PlusIcon size={20} color={colors.ctaText} />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
      <ChatHistorySheet visible={historyOpen} onClose={() => setHistoryOpen(false)} />
    </Screen>
  );
}

type ChatSpeechRecognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: ChatSpeechRecognitionEvent) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type ChatSpeechRecognitionEvent = {
  results: {
    length: number;
    [index: number]: { isFinal: boolean; [index: number]: { transcript: string } };
  };
};

function getSpeechRecognition(): (new () => ChatSpeechRecognition) | null {
  if (typeof globalThis === 'undefined') return null;
  const globalWindow = globalThis as typeof globalThis & {
    SpeechRecognition?: new () => ChatSpeechRecognition;
    webkitSpeechRecognition?: new () => ChatSpeechRecognition;
  };
  return globalWindow.SpeechRecognition ?? globalWindow.webkitSpeechRecognition ?? null;
}

const COMPOSER_SIZE = 48;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xs,
    marginTop: -20,
  },
  topBarButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarMenu: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceWarm,
  },
  topBarPressed: {
    opacity: 0.7,
  },
  topTitleButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: spacing.sm,
  },
  topTitle: {
    textAlign: 'center',
  },
  topTitleInput: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    lineHeight: 22,
    fontFamily: fonts.bodyBold,
    color: colors.text,
    paddingVertical: spacing.sm,
  },
  header: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
  },
  headerTitle: {
    textAlign: 'center',
  },
  alertWrap: {
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  messageList: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  messages: {
    padding: spacing.md,
    gap: spacing.sm,
    flexGrow: 1,
  },
  promptBubble: {
    alignSelf: 'flex-start',
    paddingTop: spacing.md + 2,
    paddingBottom: spacing.md + 3,
  },
  prompts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  promptCapsule: {
    ...capsule,
    minHeight: 43,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surfaceWarm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  promptPressed: {
    opacity: 0.72,
  },
  promptLabel: {
    marginTop: -1,
    paddingBottom: 1,
  },
  bubble: {
    maxWidth: '85%',
    padding: spacing.md,
    ...panel,
    marginBottom: spacing.sm,
    overflow: 'hidden',
  },
  attachedPhoto: {
    width: 180,
    height: 136,
    borderRadius: radius.sm,
    marginBottom: spacing.sm,
    backgroundColor: colors.surfaceWarm,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: colors.accent,
  },
  assistantBubble: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  userText: {
    color: '#FFFFFF',
  },
  footer: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    backgroundColor: 'transparent',
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  inputBar: {
    flex: 1,
    height: COMPOSER_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: spacing.md,
    paddingRight: spacing.sm,
    backgroundColor: colors.surfaceWarm,
    borderRadius: COMPOSER_SIZE / 2,
  },
  input: {
    flex: 1,
    fontSize: 15,
    lineHeight: 20,
    fontFamily: fonts.body,
    color: colors.text,
    padding: 0,
    margin: 0,
    textAlignVertical: 'center',
    includeFontPadding: false,
    ...Platform.select({
      web: {
        height: 20,
        outlineStyle: 'none',
      },
      default: {},
    }),
  },
  micButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attachButton: {
    width: COMPOSER_SIZE,
    height: COMPOSER_SIZE,
    borderRadius: COMPOSER_SIZE / 2,
    backgroundColor: colors.cta,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
