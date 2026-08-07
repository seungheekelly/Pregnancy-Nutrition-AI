import { useState, useCallback } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { ConfirmableChipList } from '@/src/components/onboarding/ConfirmableChipList';
import { OnboardingHeader } from '@/src/components/onboarding/OnboardingHeader';
import { OnboardingStep } from '@/src/components/onboarding/OnboardingStep';
import { onboardingFieldStyles } from '@/src/components/onboarding/onboarding-styles';
import { VoiceOrTextInput } from '@/src/components/onboarding/VoiceOrTextInput';
import { Screen } from '@/src/components/layout/Screen';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, radius, spacing } from '@/src/constants/design';
import {
  allergiesResolved,
  conditionsResolved,
  countFilledEssentials,
  hasBlockingEssentials,
  medicationsResolved,
  showPrefilledDueDate,
  showPrefilledPregnancyType,
  showPrefilledWeightHeight,
} from '@/src/features/onboarding/review-essentials';
import { buildScanReviewSummary } from '@/src/features/onboarding/scan-review-summary';
import { DIETARY_RESTRICTIONS } from '@/src/features/onboarding/restrictions';
import { useOnboardingStore } from '@/src/features/onboarding/store';
import type { ActivityLevel, PregnancyType } from '@/src/types';

const PREGNANCY_TYPE_OPTIONS: { value: PregnancyType; label: string }[] = [
  { value: 'singleton', label: 'One baby' },
  { value: 'multiples', label: 'Twins or more' },
];

const ACTIVITY_OPTIONS: { value: ActivityLevel; label: string }[] = [
  { value: 'sedentary', label: 'Mostly resting' },
  { value: 'light', label: 'Light activity' },
  { value: 'moderate', label: 'Moderately active' },
  { value: 'active', label: 'Very active' },
];

function SectionLabel({ title, tier }: { title: string; tier: 'essential' | 'recommended' }) {
  return (
    <View style={styles.sectionLabelRow}>
      <ThemedText variant="subtitle">{title}</ThemedText>
      <View style={[styles.tierBadge, tier === 'essential' ? styles.tierEssential : styles.tierRecommended]}>
        <ThemedText variant="caption" style={tier === 'essential' ? styles.tierEssentialText : styles.tierRecommendedText}>
          {tier === 'essential' ? 'Essential' : 'Recommended'}
        </ThemedText>
      </View>
    </View>
  );
}

function NoneConfirmButton({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.noneButton, selected && styles.noneButtonSelected]}>
      <ThemedText variant="bodySmall" style={selected ? styles.noneButtonTextSelected : undefined}>
        {selected ? '✓ ' : ''}
        {label}
      </ThemedText>
    </Pressable>
  );
}

export default function ReviewProfileScreen() {
  const {
    draft,
    setDueDate,
    setLmp,
    setWeight,
    setHeight,
    setPregnancyType,
    setActivityLevel,
    setRegionCuisine,
    toggleRestriction,
    addAllergy,
    removeAllergy,
    confirmAllergy,
    confirmAllergiesNone,
    addMedicalCondition,
    removeMedicalCondition,
    confirmMedicalCondition,
    confirmConditionsNone,
    addPrescription,
    removePrescription,
    confirmMedicationsNone,
    removeLabResult,
  } = useOnboardingStore();

  const [dueDateInput, setDueDateInput] = useState(draft.dueDate ?? '');
  const [lmpInput, setLmpInput] = useState(draft.lmp ?? '');
  const [weightInput, setWeightInput] = useState(draft.weight ?? '');
  const [heightInput, setHeightInput] = useState(draft.height ?? '');
  const [medInput, setMedInput] = useState('');
  const [allergyInput, setAllergyInput] = useState('');
  const [conditionInput, setConditionInput] = useState('');
  const [regionInput, setRegionInput] = useState(draft.regionCuisine ?? '');

  useFocusEffect(
    useCallback(() => {
      setDueDateInput(draft.dueDate ?? '');
      setLmpInput(draft.lmp ?? '');
      setWeightInput(draft.weight ?? '');
      setHeightInput(draft.height ?? '');
      setRegionInput(draft.regionCuisine ?? '');
    }, [draft.dueDate, draft.lmp, draft.weight, draft.height, draft.regionCuisine])
  );

  const snapshot = {
    dueDate: dueDateInput || draft.dueDate,
    lmp: lmpInput || draft.lmp,
    weight: weightInput || draft.weight,
    height: heightInput || draft.height,
    pregnancyType: draft.pregnancyType,
    prescriptions: draft.prescriptions,
    medicalConditions: draft.medicalConditions,
    allergies: draft.allergies,
    allergiesNoneConfirmed: draft.allergiesNoneConfirmed,
    conditionsNoneConfirmed: draft.conditionsNoneConfirmed,
    medicationsNoneConfirmed: draft.medicationsNoneConfirmed,
    documentsScanned: draft.documentsScanned,
    extractionMeta: draft.extractionMeta,
  };

  const scanSummaryLines = buildScanReviewSummary(draft);
  const essentialsFilled = countFilledEssentials(snapshot);

  const handleContinue = () => {
    setDueDate(dueDateInput.trim());
    setLmp(lmpInput.trim());
    setWeight(weightInput.trim());
    setHeight(heightInput.trim());
    setRegionCuisine(regionInput.trim());

    if (hasBlockingEssentials(snapshot)) {
      Alert.alert('A few essentials left', copy.onboarding.reviewEssentialsHint);
      return;
    }

    router.push('/(onboarding)/complete');
  };

  const addMedicationFromInput = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    addPrescription({ name: trimmed });
    setMedInput('');
  };

  const addAllergyFromInput = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    addAllergy(trimmed, false);
    setAllergyInput('');
  };

  const addConditionFromInput = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    addMedicalCondition(trimmed, false);
    setConditionInput('');
  };

  return (
    <Screen scroll={false} padded={false}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={onboardingFieldStyles.content}>
          <OnboardingStep step={4} />
          <OnboardingHeader title={copy.onboarding.reviewTitle} subtitle={copy.onboarding.reviewSubtitle} />

          {draft.documentsScanned && (
            <Card variant="accent" style={styles.scanBanner}>
              <ThemedText variant="subtitle">From your documents</ThemedText>
              {scanSummaryLines.length > 0 ? (
                scanSummaryLines.map((line) => (
                  <ThemedText key={line} variant="bodySmall">
                    • {line}
                  </ThemedText>
                ))
              ) : (
                <ThemedText variant="bodySmall" muted>
                  We scanned your photos but could not read specific fields. Please fill in the essentials below.
                </ThemedText>
              )}
              <ThemedText variant="caption" muted>
                {essentialsFilled} of 6 essential sections ready — confirm or edit below, then add anything missing.
              </ThemedText>
            </Card>
          )}

          <Card style={styles.section}>
            <SectionLabel title="Due date or last period" tier="essential" />
            {showPrefilledDueDate(snapshot) ? (
              <View style={styles.prefilledBlock}>
                {dueDateInput || draft.dueDate ? (
                  <View style={styles.prefilledRow}>
                    <ThemedText variant="bodySmall" muted>
                      Due date
                    </ThemedText>
                    <TextInput
                      style={onboardingFieldStyles.input}
                      value={dueDateInput}
                      onChangeText={setDueDateInput}
                      placeholder="MM / DD / YYYY"
                      placeholderTextColor={colors.textLight}
                    />
                  </View>
                ) : null}
                {lmpInput || draft.lmp ? (
                  <View style={styles.prefilledRow}>
                    <ThemedText variant="bodySmall" muted>
                      Last menstrual period
                    </ThemedText>
                    <TextInput
                      style={onboardingFieldStyles.input}
                      value={lmpInput}
                      onChangeText={setLmpInput}
                      placeholder="MM / DD / YYYY"
                      placeholderTextColor={colors.textLight}
                    />
                  </View>
                ) : null}
              </View>
            ) : (
              <View style={styles.emptyBlock}>
                <VoiceOrTextInput
                  placeholder="Due date (MM / DD / YYYY)"
                  value={dueDateInput}
                  onChangeText={setDueDateInput}
                  onVoiceSubmit={setDueDateInput}
                />
                <VoiceOrTextInput
                  label="Or last period"
                  placeholder="LMP (MM / DD / YYYY)"
                  value={lmpInput}
                  onChangeText={setLmpInput}
                  onVoiceSubmit={setLmpInput}
                />
              </View>
            )}
          </Card>

          <Card style={styles.section}>
            <SectionLabel title="Weight and height" tier="essential" />
            {showPrefilledWeightHeight(snapshot) ? (
              <View style={styles.prefilledBlock}>
                {(weightInput || draft.weight) && (
                  <View style={styles.prefilledRow}>
                    <ThemedText variant="bodySmall" muted>
                      Weight
                    </ThemedText>
                    <TextInput
                      style={onboardingFieldStyles.input}
                      value={weightInput}
                      onChangeText={setWeightInput}
                      placeholder="e.g. 145 lbs"
                      placeholderTextColor={colors.textLight}
                    />
                  </View>
                )}
                {(heightInput || draft.height) && (
                  <View style={styles.prefilledRow}>
                    <ThemedText variant="bodySmall" muted>
                      Height
                    </ThemedText>
                    <TextInput
                      style={onboardingFieldStyles.input}
                      value={heightInput}
                      onChangeText={setHeightInput}
                      placeholder={'e.g. 5\'6"'}
                      placeholderTextColor={colors.textLight}
                    />
                  </View>
                )}
                {!weightInput && !draft.weight && (
                  <VoiceOrTextInput
                    placeholder="Weight (e.g. 145 lbs)"
                    value={weightInput}
                    onChangeText={setWeightInput}
                    onVoiceSubmit={setWeightInput}
                  />
                )}
                {!heightInput && !draft.height && (
                  <VoiceOrTextInput
                    placeholder={'Height (e.g. 5\'6")'}
                    value={heightInput}
                    onChangeText={setHeightInput}
                    onVoiceSubmit={setHeightInput}
                  />
                )}
              </View>
            ) : (
              <View style={styles.emptyBlock}>
                <VoiceOrTextInput
                  placeholder="Weight (e.g. 145 lbs)"
                  value={weightInput}
                  onChangeText={setWeightInput}
                  onVoiceSubmit={setWeightInput}
                />
                <VoiceOrTextInput
                  placeholder={'Height (e.g. 5\'6")'}
                  value={heightInput}
                  onChangeText={setHeightInput}
                  onVoiceSubmit={setHeightInput}
                />
              </View>
            )}
          </Card>

          <Card style={styles.section}>
            <SectionLabel title="Singleton or multiples" tier="essential" />
            {showPrefilledPregnancyType(snapshot) && draft.pregnancyType ? (
              <View style={styles.optionRow}>
                {PREGNANCY_TYPE_OPTIONS.map((opt) => (
                  <Pressable
                    key={opt.value}
                    onPress={() => setPregnancyType(opt.value)}
                    style={[styles.optionChip, draft.pregnancyType === opt.value && styles.optionChipSelected]}
                  >
                    <ThemedText variant="bodySmall" style={draft.pregnancyType === opt.value && styles.optionChipTextSelected}>
                      {opt.label}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            ) : (
              <View style={styles.emptyBlock}>
                <ThemedText variant="bodySmall" muted>
                  Not found in your documents — please select one.
                </ThemedText>
                <View style={styles.optionRow}>
                  {PREGNANCY_TYPE_OPTIONS.map((opt) => (
                    <Pressable
                      key={opt.value}
                      onPress={() => setPregnancyType(opt.value)}
                      style={[styles.optionChip, draft.pregnancyType === opt.value && styles.optionChipSelected]}
                    >
                      <ThemedText variant="bodySmall" style={draft.pregnancyType === opt.value && styles.optionChipTextSelected}>
                        {opt.label}
                      </ThemedText>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}
          </Card>

          <Card style={styles.section}>
            <SectionLabel title="Allergies" tier="essential" />
            <ConfirmableChipList
              items={draft.allergies}
              onConfirm={confirmAllergy}
              onRemove={removeAllergy}
            />
            {!allergiesResolved(snapshot) ? (
              <>
                <NoneConfirmButton
                  label="No known allergies"
                  selected={draft.allergiesNoneConfirmed}
                  onPress={confirmAllergiesNone}
                />
                <VoiceOrTextInput
                  placeholder="Add an allergy"
                  value={allergyInput}
                  onChangeText={setAllergyInput}
                  onVoiceSubmit={addAllergyFromInput}
                  onSubmit={addAllergyFromInput}
                />
              </>
            ) : null}
          </Card>

          <Card style={styles.section}>
            <SectionLabel title="Medical conditions" tier="essential" />
            <ConfirmableChipList
              items={draft.medicalConditions}
              onConfirm={confirmMedicalCondition}
              onRemove={removeMedicalCondition}
            />
            {!conditionsResolved(snapshot) ? (
              <>
                <NoneConfirmButton
                  label="No conditions to note"
                  selected={draft.conditionsNoneConfirmed}
                  onPress={confirmConditionsNone}
                />
                <VoiceOrTextInput
                  placeholder="Add a condition"
                  value={conditionInput}
                  onChangeText={setConditionInput}
                  onVoiceSubmit={addConditionFromInput}
                  onSubmit={addConditionFromInput}
                />
              </>
            ) : null}
          </Card>

          <Card style={styles.section}>
            <SectionLabel title="Medications and supplements" tier="essential" />
            {draft.prescriptions.length > 0 ? (
              <View style={styles.listBlock}>
                {draft.prescriptions.map((rx) => (
                  <Pressable key={rx.id} onLongPress={() => removePrescription(rx.id)} style={styles.listItem}>
                    <ThemedText variant="bodySmall">
                      {rx.name}
                      {rx.dosage ? ` — ${rx.dosage}` : ''}
                    </ThemedText>
                  </Pressable>
                ))}
                <ThemedText variant="caption" muted>
                  Long-press to remove
                </ThemedText>
              </View>
            ) : null}
            {!medicationsResolved(snapshot) ? (
              <>
                <NoneConfirmButton
                  label="No medications or supplements"
                  selected={draft.medicationsNoneConfirmed}
                  onPress={confirmMedicationsNone}
                />
                <VoiceOrTextInput
                  placeholder="Add a medication or supplement"
                  value={medInput}
                  onChangeText={setMedInput}
                  onVoiceSubmit={addMedicationFromInput}
                  onSubmit={addMedicationFromInput}
                />
              </>
            ) : null}
          </Card>

          <Card style={styles.section}>
            <SectionLabel title="Dietary restrictions" tier="essential" />
            <ThemedText variant="bodySmall" muted>
              Select anything that applies — this is not read from your documents.
            </ThemedText>
            <View style={styles.chipGrid}>
              {DIETARY_RESTRICTIONS.map((restriction) => {
                const selected = draft.dietaryRestrictions.includes(restriction);
                return (
                  <Pressable
                    key={restriction}
                    onPress={() => toggleRestriction(restriction)}
                    style={[styles.optionChip, selected && styles.optionChipSelected]}
                  >
                    <ThemedText variant="bodySmall" style={selected && styles.optionChipTextSelected}>
                      {restriction}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </Card>

          <ThemedText variant="caption" muted style={styles.recommendedHeading}>
            Optional — helps us personalize further
          </ThemedText>

          <Card style={styles.section}>
            <SectionLabel title="Lab values" tier="recommended" />
            {draft.bloodWork.length > 0 ? (
              <View style={styles.listBlock}>
                {draft.bloodWork.map((lab) => (
                  <Pressable key={lab.id} onLongPress={() => removeLabResult(lab.id)} style={styles.listItem}>
                    <ThemedText variant="bodySmall">
                      {lab.name}: {lab.value}
                      {lab.unit ? ` ${lab.unit}` : ''}
                      {lab.referenceRange ? ` (ref ${lab.referenceRange})` : ''}
                      {lab.flaggedAbnormal ? ' • flagged' : ''}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            ) : (
              <ThemedText variant="bodySmall" muted>
                None added yet — you can add these later.
              </ThemedText>
            )}
          </Card>

          <Card style={styles.section}>
            <SectionLabel title="Activity level" tier="recommended" />
            <View style={styles.chipGrid}>
              {ACTIVITY_OPTIONS.map((opt) => (
                <Pressable
                  key={opt.value}
                  onPress={() => setActivityLevel(opt.value)}
                  style={[styles.optionChip, draft.activityLevel === opt.value && styles.optionChipSelected]}
                >
                  <ThemedText variant="bodySmall" style={draft.activityLevel === opt.value && styles.optionChipTextSelected}>
                    {opt.label}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
          </Card>

          <Card style={styles.section}>
            <SectionLabel title="Region or cuisine" tier="recommended" />
            <VoiceOrTextInput
              placeholder="e.g. Korean-American, Mediterranean"
              value={regionInput}
              onChangeText={setRegionInput}
            />
          </Card>

          <View style={onboardingFieldStyles.actions}>
            <Button
              title="Save and finish setup"
              variant="cta"
              size="lg"
              style={onboardingFieldStyles.cta}
              onPress={handleContinue}
            />
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.md,
  },
  section: {
    gap: spacing.sm,
  },
  scanBanner: {
    gap: spacing.xs,
  },
  sectionLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  tierBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  tierEssential: {
    backgroundColor: colors.accentLight,
  },
  tierRecommended: {
    backgroundColor: colors.surfaceMuted,
  },
  tierEssentialText: {
    color: colors.accentDark,
  },
  tierRecommendedText: {
    color: colors.textLight,
  },
  recommendedHeading: {
    marginTop: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  prefilledBlock: {
    gap: spacing.sm,
  },
  prefilledRow: {
    gap: spacing.xs,
  },
  emptyBlock: {
    gap: spacing.sm,
  },
  optionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  optionChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  optionChipSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentLight,
  },
  optionChipTextSelected: {
    color: colors.accentDark,
    fontWeight: '500',
  },
  noneButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  noneButtonSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentLight,
    borderStyle: 'solid',
  },
  noneButtonTextSelected: {
    color: colors.accentDark,
    fontWeight: '500',
  },
  listBlock: {
    gap: spacing.xs,
  },
  listItem: {
    paddingVertical: spacing.xs,
  },
});
