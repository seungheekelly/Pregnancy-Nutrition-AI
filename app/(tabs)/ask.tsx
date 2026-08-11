import { useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, TextInput, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { Button } from '@/src/components/ui/Button';
import { Disclaimer } from '@/src/components/ui/Disclaimer';
import { SoftAlert } from '@/src/components/ui/SoftAlert';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, fonts, radius, spacing } from '@/src/constants/design';
import { mockAIProvider } from '@/src/lib/ai/mock-provider';
import type { ChatMessage } from '@/src/lib/ai/types';

export default function AskScreen() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '0',
      role: 'assistant',
      content: `Hi — I'm here to help with nutrition questions during pregnancy. Ask about foods, symptoms, or what you're feeling.\n\n${copy.assistant.disclaimer}`,
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showRedFlag, setShowRedFlag] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    const response = await mockAIProvider.chat([...messages, userMessage]);
    setMessages((prev) => [...prev, response]);
    setShowRedFlag(response.isRedFlag === true);
    setLoading(false);
  };

  return (
    <Screen scroll={false} padded={false}>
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
          contentContainerStyle={styles.messages}
          renderItem={({ item }) => (
            <View style={[styles.bubble, item.role === 'user' ? styles.userBubble : styles.assistantBubble]}>
              <ThemedText variant="bodySmall" style={item.role === 'user' ? styles.userText : undefined}>
                {item.content}
              </ThemedText>
            </View>
          )}
        />

        <View style={styles.footer}>
          <Disclaimer compact />
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="Ask anything..."
              placeholderTextColor={colors.textLight}
              value={input}
              onChangeText={setInput}
              multiline
            />
            <Button title={loading ? '...' : 'Send'} onPress={handleSend} disabled={loading} />
          </View>
          <ThemedText variant="caption" muted style={styles.hint}>
            Try: "I've been feeling nauseous" or test red-flag: "I'm bleeding"
          </ThemedText>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: spacing.md,
    gap: spacing.xs,
  },
  alertWrap: {
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  messages: {
    padding: spacing.md,
    gap: spacing.sm,
    flexGrow: 1,
  },
  bubble: {
    maxWidth: '85%',
    padding: spacing.md,
    borderRadius: radius.lg,
    marginBottom: spacing.sm,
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
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.sm,
    backgroundColor: colors.surface,
  },
  inputRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm + 4,
    fontSize: 16,
    fontFamily: fonts.body,
    color: colors.text,
    maxHeight: 100,
  },
  hint: {
    textAlign: 'center',
  },
});
