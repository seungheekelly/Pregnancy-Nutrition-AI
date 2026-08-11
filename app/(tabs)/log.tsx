import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, fonts, radius, spacing } from '@/src/constants/design';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import { translateCraving } from '@/src/features/cravings/service';
import { mockAIProvider } from '@/src/lib/ai/mock-provider';

export default function LogScreen() {
  const addMealLog = useBioTwinStore((s) => s.addMealLog);
  const [photoResult, setPhotoResult] = useState<string[] | null>(null);
  const [voiceText, setVoiceText] = useState('');
  const [voiceResult, setVoiceResult] = useState<{ items: string[]; symptom?: string } | null>(null);
  const [cravingText, setCravingText] = useState('');
  const [cravingResult, setCravingResult] = useState<ReturnType<typeof translateCraving> | null>(null);

  const handlePhotoLog = async () => {
    const result = await mockAIProvider.analyzePhoto('');
    setPhotoResult(result.items);
  };

  const handleVoiceLog = async () => {
    if (!voiceText.trim()) return;
    const result = await mockAIProvider.transcribeVoice(voiceText);
    setVoiceResult(result);
  };

  const handleConfirmLog = async (items: string[], source: 'photo' | 'voice', symptomNotes?: string) => {
    await addMealLog({
      source,
      inferredItems: items,
      symptomNotes,
      loggedAt: new Date().toISOString(),
    });
    setPhotoResult(null);
    setVoiceResult(null);
    setVoiceText('');
  };

  const handleCraving = () => {
    if (!cravingText.trim()) return;
    setCravingResult(translateCraving(cravingText));
  };

  return (
    <Screen>
      <ThemedText variant="hero" style={styles.title}>
        Log without tracking
      </ThemedText>
      <ThemedText variant="body" muted>
        {copy.logging.retroactive}
      </ThemedText>

      <Card style={styles.section}>
        <ThemedText variant="subtitle">Photo-first</ThemedText>
        <ThemedText variant="bodySmall" muted>
          {copy.logging.photoPrompt}
        </ThemedText>
        <View style={styles.comparison}>
          <View style={styles.before}>
            <ThemedText variant="caption" muted>
              Typical app asks
            </ThemedText>
            <ThemedText variant="bodySmall">Enter calories, protein, carbs, fat…</ThemedText>
          </View>
          <View style={styles.after}>
            <ThemedText variant="caption" style={styles.afterLabel}>
              Nourish asks
            </ThemedText>
            <ThemedText variant="bodySmall">Snap a photo — confirm or nudge</ThemedText>
          </View>
        </View>
        <Button title="Snap meal (mock)" variant="secondary" onPress={handlePhotoLog} />
        {photoResult && (
          <View style={styles.result}>
            <ThemedText variant="body">Looks like: {photoResult.join(', ')}</ThemedText>
            <Button title="Confirm" onPress={() => handleConfirmLog(photoResult, 'photo')} />
          </View>
        )}
      </Card>

      <Card style={styles.section}>
        <ThemedText variant="subtitle">Voice-first</ThemedText>
        <ThemedText variant="bodySmall" muted>
          {copy.logging.voicePrompt}
        </ThemedText>
        <ThemedText variant="caption" muted style={styles.example}>
          e.g. {copy.logging.voiceExample}
        </ThemedText>
        <TextInput
          style={styles.input}
          placeholder="Say it in your own words..."
          placeholderTextColor={colors.textLight}
          value={voiceText}
          onChangeText={setVoiceText}
          multiline
        />
        <Button title="Process (mock)" variant="secondary" onPress={handleVoiceLog} />
        {voiceResult && (
          <View style={styles.result}>
            <ThemedText variant="body">Heard: {voiceResult.items.join(', ')}</ThemedText>
            {voiceResult.symptom && (
              <ThemedText variant="bodySmall" muted>
                Symptom noted: {voiceResult.symptom}
              </ThemedText>
            )}
            <Button
              title="Confirm"
              onPress={() => handleConfirmLog(voiceResult.items, 'voice', voiceResult.symptom)}
            />
          </View>
        )}
      </Card>

      <Card style={styles.section}>
        <ThemedText variant="subtitle">Craving translator</ThemedText>
        <TextInput
          style={styles.input}
          placeholder='e.g. "Something salty and crunchy"'
          placeholderTextColor={colors.textLight}
          value={cravingText}
          onChangeText={setCravingText}
        />
        <Button title="Translate craving" variant="secondary" onPress={handleCraving} />
        {cravingResult && (
          <View style={styles.result}>
            <ThemedText variant="bodySmall" muted>
              Likely driver: {cravingResult.likelyDriver}
            </ThemedText>
            <ThemedText variant="body">Try instead:</ThemedText>
            {cravingResult.alternatives.map((alt) => (
              <ThemedText key={alt} variant="bodySmall">
                · {alt}
              </ThemedText>
            ))}
          </View>
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    marginBottom: spacing.sm,
  },
  section: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  comparison: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginVertical: spacing.sm,
  },
  before: {
    flex: 1,
    padding: spacing.sm,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.sm,
    opacity: 0.7,
  },
  after: {
    flex: 1,
    padding: spacing.sm,
    backgroundColor: colors.accentLight,
    borderRadius: radius.sm,
  },
  afterLabel: {
    color: colors.accentDark,
    fontWeight: '500',
  },
  example: {
    fontStyle: 'italic',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: spacing.sm + 4,
    fontSize: 16,
    fontFamily: fonts.body,
    color: colors.text,
    backgroundColor: colors.background,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  result: {
    gap: spacing.sm,
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
