import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { SymbolView } from 'expo-symbols';
import { useEffect, useRef, useState } from 'react';
import { FlatList, Keyboard, KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { aiChatBackground } from '@/src/assets/images';
import { Screen } from '@/src/components/layout/Screen';
import { PlusIcon } from '@/src/components/meals/PlusIcon';
import { SoftAlert } from '@/src/components/ui/SoftAlert';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, fonts, panel, radius, spacing } from '@/src/constants/design';
import { mockAIProvider } from '@/src/lib/ai/mock-provider';
import type { ChatMessage } from '@/src/lib/ai/types';
import { getTabBarScrollPadding } from '@/src/lib/layout-insets';

export default function AskScreen() {
  const insets = useSafeAreaInsets();
  const recognitionRef = useRef<ChatSpeechRecognition | null>(null);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [listening, setListening] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '0',
      role: 'assistant',
      content: "Hi! I'm here to help with nutrition questions during pregnancy. Ask about foods, symptoms, or what you're feeling.",
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showRedFlag, setShowRedFlag] = useState(false);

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

  const footerBottomPad = keyboardVisible ? spacing.md : getTabBarScrollPadding(insets.bottom);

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

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    let response: ChatMessage;
    if (photoBase64) {
      const analysis = await mockAIProvider.analyzePhoto(photoBase64);
      const foods = analysis.items.join(', ');
      response = await mockAIProvider.chat([
        ...messages,
        {
          ...userMessage,
          content: trimmed
            ? `${trimmed}\n\nPhoto of: ${foods}.`
            : `I shared a photo that looks like ${foods}. What should I know about this for pregnancy nutrition?`,
        },
      ]);
    } else {
      response = await mockAIProvider.chat([...messages, userMessage]);
    }

    setMessages((prev) => [...prev, response]);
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
        <View style={styles.header}>
          <ThemedText variant="subtitle">{copy.assistant.title}</ThemedText>
          <ThemedText variant="bodySmall" muted>
            {copy.assistant.subtitle}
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
          renderItem={({ item }) => (
            <View style={[styles.bubble, item.role === 'user' ? styles.userBubble : styles.assistantBubble]}>
              {item.imageUri ? (
                <Image source={{ uri: item.imageUri }} style={styles.attachedPhoto} contentFit="cover" />
              ) : null}
              {item.content ? (
                <ThemedText variant="bodySmall" style={item.role === 'user' ? styles.userText : undefined}>
                  {item.content}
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
  header: {
    padding: spacing.md,
    gap: spacing.xs,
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
