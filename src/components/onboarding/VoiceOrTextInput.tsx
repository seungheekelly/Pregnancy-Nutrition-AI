import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useState } from 'react';

import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, radius, spacing } from '@/src/constants/design';
import { onboardingFieldStyles } from '@/src/components/onboarding/onboarding-styles';

interface VoiceOrTextInputProps {
  label?: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  onVoiceSubmit?: (text: string) => void;
  onSubmit?: (text: string) => void;
  multiline?: boolean;
}

/** Equal-weight voice (mic) and manual text entry — no error state. */
export function VoiceOrTextInput({
  label,
  placeholder,
  value,
  onChangeText,
  onVoiceSubmit,
  onSubmit,
  multiline = false,
}: VoiceOrTextInputProps) {
  const [voiceMode, setVoiceMode] = useState(false);
  const [voiceDraft, setVoiceDraft] = useState('');

  const handleVoiceDone = () => {
    const text = voiceDraft.trim();
    if (!text) return;
    onVoiceSubmit?.(text);
    onSubmit?.(text);
    onChangeText(text);
    setVoiceDraft('');
    setVoiceMode(false);
  };

  const handleTextSubmit = () => {
    const text = value.trim();
    if (!text) return;
    onSubmit?.(text);
  };

  return (
    <View style={styles.wrap}>
      {label ? (
        <ThemedText variant="bodySmall" muted>
          {label}
        </ThemedText>
      ) : null}
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voice input"
          onPress={() => setVoiceMode((v) => !v)}
          style={[styles.micButton, voiceMode && styles.micButtonActive]}
        >
          <ThemedText variant="subtitle" style={styles.micIcon}>
            🎙
          </ThemedText>
        </Pressable>
        {voiceMode ? (
          <View style={styles.voicePane}>
            <TextInput
              style={[onboardingFieldStyles.input, styles.voiceInput]}
              placeholder="Speak or type here…"
              placeholderTextColor={colors.textLight}
              value={voiceDraft}
              onChangeText={setVoiceDraft}
              multiline
              autoFocus
            />
            <Pressable onPress={handleVoiceDone} style={styles.voiceDone}>
              <ThemedText variant="bodySmall" style={styles.voiceDoneText}>
                Use this
              </ThemedText>
            </Pressable>
          </View>
        ) : (
          <TextInput
            style={[onboardingFieldStyles.input, styles.textInput, multiline && styles.textInputMulti]}
            placeholder={placeholder}
            placeholderTextColor={colors.textLight}
            value={value}
            onChangeText={onChangeText}
            onSubmitEditing={handleTextSubmit}
            returnKeyType={onSubmit ? 'done' : 'default'}
            multiline={multiline}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  micButton: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micButtonActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentLight,
  },
  micIcon: {
    fontSize: 22,
  },
  textInput: {
    flex: 1,
    minHeight: 52,
  },
  textInputMulti: {
    minHeight: 72,
    textAlignVertical: 'top',
  },
  voicePane: {
    flex: 1,
    gap: spacing.xs,
  },
  voiceInput: {
    minHeight: 72,
    textAlignVertical: 'top',
  },
  voiceDone: {
    alignSelf: 'flex-end',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  voiceDoneText: {
    color: colors.accent,
    fontWeight: '500',
  },
});
