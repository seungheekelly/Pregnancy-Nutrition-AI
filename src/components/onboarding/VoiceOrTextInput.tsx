import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useState } from 'react';
import { SymbolView } from 'expo-symbols';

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

/** Text field with optional small mic and add actions inside the input box. */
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
  const showMic = Boolean(onVoiceSubmit);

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

      {voiceMode ? (
        <View style={styles.voicePane}>
          <View style={styles.inputBox}>
            <TextInput
              style={[styles.textInput, styles.voiceInput]}
              placeholder="Speak or type here…"
              placeholderTextColor={colors.textLight}
              value={voiceDraft}
              onChangeText={setVoiceDraft}
              multiline
              autoFocus
            />
          </View>
          <Pressable onPress={handleVoiceDone} style={styles.voiceDone}>
            <ThemedText variant="bodySmall" style={styles.voiceDoneText}>
              Use this
            </ThemedText>
          </Pressable>
        </View>
      ) : (
        <View style={styles.inputBox}>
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
          <View style={styles.trailingActions}>
            {onSubmit ? (
              <Pressable
                onPress={handleTextSubmit}
                style={styles.inlineAction}
                accessibilityRole="button"
                accessibilityLabel="Add"
                hitSlop={6}
              >
                <ThemedText variant="caption" style={styles.addIcon}>
                  +
                </ThemedText>
              </Pressable>
            ) : null}
            {showMic ? (
              <Pressable
                onPress={() => setVoiceMode(true)}
                style={styles.inlineAction}
                accessibilityRole="button"
                accessibilityLabel="Voice input"
                hitSlop={6}
              >
                <SymbolView
                  name={{ ios: 'mic.fill', android: 'mic', web: 'mic' }}
                  size={16}
                  tintColor={colors.textLight}
                  fallback={
                    <ThemedText variant="caption" style={styles.micFallback}>
                      mic
                    </ThemedText>
                  }
                />
              </Pressable>
            ) : null}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.xs,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    paddingRight: spacing.xs,
  },
  textInput: {
    flex: 1,
    borderWidth: 0,
    backgroundColor: 'transparent',
    margin: 0,
    minHeight: 44,
  },
  textInputMulti: {
    minHeight: 72,
    textAlignVertical: 'top',
    paddingTop: spacing.sm + 4,
  },
  trailingActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  inlineAction: {
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
  },
  micFallback: {
    color: colors.textLight,
    fontSize: 11,
    lineHeight: 14,
  },
  addIcon: {
    color: colors.accentDark,
    fontSize: 18,
    lineHeight: 20,
    fontWeight: '600',
  },
  voicePane: {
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
