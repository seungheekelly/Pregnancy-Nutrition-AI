import { useState, useCallback, useEffect, useMemo } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { ActivityIndicator, Alert, Pressable, StyleSheet, View } from 'react-native';

import { ConfirmableChipList } from '@/src/components/onboarding/ConfirmableChipList';
import { AddMoreButton, CancelAddButton } from '@/src/components/onboarding/AddMoreButton';
import { OnboardingHeader } from '@/src/components/onboarding/OnboardingHeader';
import { onboardingFieldStyles } from '@/src/components/onboarding/onboarding-styles';
import { ReviewListRow } from '@/src/components/onboarding/ReviewListRow';
import { SectionLabel } from '@/src/components/onboarding/SectionLabel';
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
} from '@/src/features/onboarding/review-essentials';
import { buildScanReviewSummary } from '@/src/features/onboarding/scan-review-summary';
import { DIETARY_PREFERENCES } from '@/src/features/onboarding/restrictions';
import { splitDisplayName } from '@/src/features/onboarding/name-utils';
import { inferPregnancyTiming, TRIMESTER_OPTIONS } from '@/src/features/onboarding/pregnancy-dates';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import { useOnboardingStore } from '@/src/features/onboarding/store';
import { confirmDelete } from '@/src/lib/confirm-delete';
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
    setFirstName,
    setLastName,
    setDateOfBirth,
    setDueDate,
    setLmp,
    setTrimester,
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
    updatePrescription,
    confirmMedicationsNone,
    addLabResult,
    removeLabResult,
    updateLabResult,
  } = useOnboardingStore();
  const saveProfileProgress = useBioTwinStore((s) => s.saveProfileProgress);
  const [saving, setSaving] = useState(false);

  const initialNames = splitDisplayName(draft.displayName);
  const [firstNameInput, setFirstNameInput] = useState(draft.firstName || initialNames.firstName);
  const [lastNameInput, setLastNameInput] = useState(draft.lastName || initialNames.lastName);
  const [dobInput, setDobInput] = useState(draft.dateOfBirth ?? '');
  const [dueDateInput, setDueDateInput] = useState(draft.dueDate ?? '');
  const [lmpInput, setLmpInput] = useState(draft.lmp ?? '');
  const [weightInput, setWeightInput] = useState(draft.weight ?? '');
  const [heightInput, setHeightInput] = useState(draft.height ?? '');
  const [medInput, setMedInput] = useState('');
  const [allergyInput, setAllergyInput] = useState('');
  const [conditionInput, setConditionInput] = useState('');
  const [labNameInput, setLabNameInput] = useState('');
  const [labValueInput, setLabValueInput] = useState('');
  const [regionInput, setRegionInput] = useState(draft.regionCuisine ?? '');
  const [showAllergyAdd, setShowAllergyAdd] = useState(false);
  const [showConditionAdd, setShowConditionAdd] = useState(false);
  const [showMedAdd, setShowMedAdd] = useState(false);
  const [showLabAdd, setShowLabAdd] = useState(false);
  const [editingMedId, setEditingMedId] = useState<string | null>(null);
  const [editingLabId, setEditingLabId] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      const names = splitDisplayName(draft.displayName);
      setFirstNameInput(draft.firstName || names.firstName);
      setLastNameInput(draft.lastName || names.lastName);
      setDobInput(draft.dateOfBirth ?? '');
      setDueDateInput(draft.dueDate ?? '');
      setLmpInput(draft.lmp ?? '');
      setWeightInput(draft.weight ?? '');
      setHeightInput(draft.height ?? '');
      setRegionInput(draft.regionCuisine ?? '');
    }, [
      draft.firstName,
      draft.lastName,
      draft.displayName,
      draft.dateOfBirth,
      draft.dueDate,
      draft.lmp,
      draft.weight,
      draft.height,
      draft.regionCuisine,
    ])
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
  const trimesterFromScan = Boolean(draft.extractionMeta.trimester?.fromScan);

  const inferredTiming = useMemo(
    () =>
      inferPregnancyTiming({
        lmp: lmpInput || draft.lmp,
        dueDate: dueDateInput || draft.dueDate,
      }),
    [lmpInput, dueDateInput, draft.lmp, draft.dueDate]
  );

  useEffect(() => {
    if (trimesterFromScan) return;
    if (!inferredTiming) return;
    if (
      draft.trimester === inferredTiming.trimester &&
      draft.weekOfPregnancy === inferredTiming.weekOfPregnancy
    ) {
      return;
    }
    setTrimester(inferredTiming.trimester, inferredTiming.weekOfPregnancy);
  }, [
    inferredTiming,
    trimesterFromScan,
    draft.trimester,
    draft.weekOfPregnancy,
    setTrimester,
  ]);

  const handleSaveProfile = async () => {
    setFirstName(firstNameInput.trim());
    setLastName(lastNameInput.trim());
    setDateOfBirth(dobInput.trim());
    setDueDate(dueDateInput.trim());
    setLmp(lmpInput.trim());

    if (!trimesterFromScan) {
      const timing = inferPregnancyTiming({
        lmp: lmpInput.trim() || draft.lmp,
        dueDate: dueDateInput.trim() || draft.dueDate,
      });
      if (timing) setTrimester(timing.trimester, timing.weekOfPregnancy);
    }

    setWeight(weightInput.trim());
    setHeight(heightInput.trim());
    setRegionCuisine(regionInput.trim());

    if (!firstNameInput.trim() || !lastNameInput.trim()) {
      Alert.alert('Name needed', 'Please enter your first and last name.');
      return;
    }

    setSaving(true);
    try {
      await saveProfileProgress(useOnboardingStore.getState().toProfileInput());

      if (hasBlockingEssentials(snapshot)) {
        Alert.alert(
          'Profile saved',
          'You can finish the remaining details anytime from Profile → Edit profile.'
        );
      }

      router.replace('/(tabs)');
    } catch {
      Alert.alert('Could not save', 'Something went wrong while saving your profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const addMedicationFromInput = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    if (editingMedId) {
      updatePrescription(editingMedId, { name: trimmed });
      setEditingMedId(null);
    } else {
      addPrescription({ name: trimmed });
    }
    setMedInput('');
    setShowMedAdd(false);
  };

  const addAllergyFromInput = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    addAllergy(trimmed, false);
    setAllergyInput('');
    setShowAllergyAdd(false);
  };

  const addConditionFromInput = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    addMedicalCondition(trimmed, false);
    setConditionInput('');
    setShowConditionAdd(false);
  };

  const addLabFromInputs = () => {
    const name = labNameInput.trim();
    const value = labValueInput.trim();
    if (!name || !value) return;
    if (editingLabId) {
      updateLabResult(editingLabId, { name, value });
      setEditingLabId(null);
    } else {
      addLabResult({ name, value });
    }
    setLabNameInput('');
    setLabValueInput('');
    setShowLabAdd(false);
  };

  const startEditMedication = (id: string, name: string) => {
    setEditingMedId(id);
    setMedInput(name);
    setShowMedAdd(true);
  };

  const startEditLab = (id: string, name: string, value: string) => {
    setEditingLabId(id);
    setLabNameInput(name);
    setLabValueInput(value);
    setShowLabAdd(true);
  };

  const cancelAllergyAdd = () => {
    setShowAllergyAdd(false);
    setAllergyInput('');
  };

  const cancelConditionAdd = () => {
    setShowConditionAdd(false);
    setConditionInput('');
  };

  const cancelMedAdd = () => {
    setShowMedAdd(false);
    setMedInput('');
    setEditingMedId(null);
  };

  const cancelLabAdd = () => {
    setShowLabAdd(false);
    setLabNameInput('');
    setLabValueInput('');
    setEditingLabId(null);
  };

  return (
    <Screen tabBarInset={false}>
      <View style={onboardingFieldStyles.content}>
          <Pressable
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
                return;
              }
              router.replace('/(tabs)/profile');
            }}
            hitSlop={8}
            style={styles.headerBack}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <SymbolView
              name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
              size={20}
              tintColor={colors.text}
            />
          </Pressable>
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
                {essentialsFilled} of 6 essential sections ready. Confirm or edit below, then add anything missing.
              </ThemedText>
            </Card>
          )}

          <Card style={styles.section}>
            <View style={styles.twoColRow}>
              <View style={styles.twoColItem}>
                <VoiceOrTextInput
                  label="First name"
                  placeholder="First name"
                  value={firstNameInput}
                  onChangeText={setFirstNameInput}
                  onVoiceSubmit={setFirstNameInput}
                />
              </View>
              <View style={styles.twoColItem}>
                <VoiceOrTextInput
                  label="Last name"
                  placeholder="Last name"
                  value={lastNameInput}
                  onChangeText={setLastNameInput}
                  onVoiceSubmit={setLastNameInput}
                />
              </View>
            </View>
            <VoiceOrTextInput
              label="Date of birth"
              placeholder="MM / DD / YYYY"
              value={dobInput}
              onChangeText={setDobInput}
              onVoiceSubmit={setDobInput}
            />
          </Card>

          <Card style={styles.section}>
            <SectionLabel title="Estimated due date or Last Menstrual Period" tier="required" />
            {showPrefilledDueDate(snapshot) ? (
              <View style={styles.prefilledBlock}>
                {dueDateInput || draft.dueDate ? (
                  <View style={styles.prefilledRow}>
                    <ThemedText variant="bodySmall" muted>
                      Estimated due date
                    </ThemedText>
                    <VoiceOrTextInput
                      placeholder="MM / DD / YYYY"
                      value={dueDateInput}
                      onChangeText={setDueDateInput}
                      onVoiceSubmit={setDueDateInput}
                    />
                  </View>
                ) : null}
                {lmpInput || draft.lmp ? (
                  <View style={styles.prefilledRow}>
                    <ThemedText variant="bodySmall" muted>
                      Last Menstrual Period
                    </ThemedText>
                    <VoiceOrTextInput
                      placeholder="MM / DD / YYYY"
                      value={lmpInput}
                      onChangeText={setLmpInput}
                      onVoiceSubmit={setLmpInput}
                    />
                  </View>
                ) : null}
              </View>
            ) : (
              <View style={styles.emptyBlock}>
                <VoiceOrTextInput
                  label="Estimated due date"
                  placeholder="MM / DD / YYYY"
                  value={dueDateInput}
                  onChangeText={setDueDateInput}
                  onVoiceSubmit={setDueDateInput}
                />
                <VoiceOrTextInput
                  label="Last Menstrual Period"
                  placeholder="MM / DD / YYYY"
                  value={lmpInput}
                  onChangeText={setLmpInput}
                  onVoiceSubmit={setLmpInput}
                />
              </View>
            )}

            <View style={styles.trimesterBlock}>
              <ThemedText variant="bodySmall" muted>
                Trimester
              </ThemedText>
              {trimesterFromScan ? (
                <ThemedText variant="caption" muted>
                  From your documents · Week {draft.weekOfPregnancy}
                </ThemedText>
              ) : inferredTiming ? (
                <ThemedText variant="caption" muted>
                  Calculated from your{' '}
                  {inferredTiming.source === 'lmp' ? 'Last Menstrual Period' : 'estimated due date'} · Week{' '}
                  {inferredTiming.weekOfPregnancy}
                </ThemedText>
              ) : (
                <ThemedText variant="caption" muted>
                  Enter a due date or Last Menstrual Period to calculate, or select manually.
                </ThemedText>
              )}
              <View style={styles.optionRow}>
                {TRIMESTER_OPTIONS.map((option) => (
                  <Pressable
                    key={option.value}
                    onPress={() => setTrimester(option.value, draft.weekOfPregnancy)}
                    style={[styles.optionChip, draft.trimester === option.value && styles.optionChipSelected]}
                  >
                    <ThemedText
                      variant="bodySmall"
                      style={draft.trimester === option.value && styles.optionChipTextSelected}
                    >
                      {option.label}
                    </ThemedText>
                    <ThemedText variant="caption" muted style={styles.trimesterWeeks}>
                      {option.weeks}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </View>
          </Card>

          <Card style={styles.section}>
            <SectionLabel title="Allergies" tier="safety-critical" />
            <ConfirmableChipList
              items={draft.allergies}
              onConfirm={confirmAllergy}
              onRemove={(id) => confirmDelete(() => removeAllergy(id))}
            />
            {!allergiesResolved(snapshot) ? (
              <NoneConfirmButton
                label="No known allergies"
                selected={draft.allergiesNoneConfirmed}
                onPress={confirmAllergiesNone}
              />
            ) : null}
            {showAllergyAdd || !allergiesResolved(snapshot) ? (
              <View style={styles.addFieldBlock}>
                <VoiceOrTextInput
                  placeholder="Add an allergy"
                  value={allergyInput}
                  onChangeText={setAllergyInput}
                  onVoiceSubmit={addAllergyFromInput}
                  onSubmit={addAllergyFromInput}
                />
                {showAllergyAdd ? <CancelAddButton onPress={cancelAllergyAdd} /> : null}
              </View>
            ) : (
              <AddMoreButton onPress={() => setShowAllergyAdd(true)} />
            )}
          </Card>

          <Card style={styles.section}>
            <SectionLabel title="Medical conditions" tier="safety-critical" />
            <ConfirmableChipList
              items={draft.medicalConditions}
              onConfirm={confirmMedicalCondition}
              onRemove={(id) => confirmDelete(() => removeMedicalCondition(id))}
            />
            {!conditionsResolved(snapshot) ? (
              <NoneConfirmButton
                label="No conditions to note"
                selected={draft.conditionsNoneConfirmed}
                onPress={confirmConditionsNone}
              />
            ) : null}
            {showConditionAdd || !conditionsResolved(snapshot) ? (
              <View style={styles.addFieldBlock}>
                <VoiceOrTextInput
                  placeholder="Add a condition"
                  value={conditionInput}
                  onChangeText={setConditionInput}
                  onVoiceSubmit={addConditionFromInput}
                  onSubmit={addConditionFromInput}
                />
                {showConditionAdd ? <CancelAddButton onPress={cancelConditionAdd} /> : null}
              </View>
            ) : (
              <AddMoreButton onPress={() => setShowConditionAdd(true)} />
            )}
          </Card>

          <Card style={styles.section}>
            <SectionLabel title="Medications & supplements" tier="safety-critical" />
            {draft.prescriptions.length > 0 ? (
              <View style={styles.listBlock}>
                {draft.prescriptions.map((rx) => (
                  <ReviewListRow
                    key={rx.id}
                    label={`${rx.name}${rx.dosage ? `, ${rx.dosage}` : ''}`}
                    onEdit={() => startEditMedication(rx.id, rx.name)}
                    onRemove={() => confirmDelete(() => removePrescription(rx.id))}
                  />
                ))}
              </View>
            ) : null}
            {!medicationsResolved(snapshot) ? (
              <NoneConfirmButton
                label="No medications or supplements"
                selected={draft.medicationsNoneConfirmed}
                onPress={confirmMedicationsNone}
              />
            ) : null}
            {showMedAdd || !medicationsResolved(snapshot) ? (
              <View style={styles.addFieldBlock}>
                <VoiceOrTextInput
                  placeholder={editingMedId ? 'Edit medication or supplement' : 'Add a medication or supplement'}
                  value={medInput}
                  onChangeText={setMedInput}
                  onVoiceSubmit={addMedicationFromInput}
                  onSubmit={addMedicationFromInput}
                />
                {showMedAdd ? <CancelAddButton onPress={cancelMedAdd} /> : null}
              </View>
            ) : (
              <AddMoreButton onPress={() => setShowMedAdd(true)} />
            )}
          </Card>

          <Card style={styles.section}>
            <SectionLabel title="Weight & height" tier="improves-accuracy" />
            <View style={styles.twoColRow}>
              <View style={styles.twoColItem}>
                <VoiceOrTextInput
                  label="Weight"
                  placeholder="e.g. 145 lbs"
                  value={weightInput}
                  onChangeText={setWeightInput}
                  onVoiceSubmit={setWeightInput}
                />
              </View>
              <View style={styles.twoColItem}>
                <VoiceOrTextInput
                  label="Height"
                  placeholder={'e.g. 5\'6"'}
                  value={heightInput}
                  onChangeText={setHeightInput}
                  onVoiceSubmit={setHeightInput}
                />
              </View>
            </View>
          </Card>

          <Card style={styles.section}>
            <SectionLabel title="Singleton or multiples" tier="improves-accuracy" />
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
                  Not found in your documents. Please select one.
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
            <SectionLabel title="Dietary preference" tier="improves-accuracy" />
            <ThemedText variant="bodySmall" muted>
              Select anything that applies. This is not read from your documents.
            </ThemedText>
            <View style={styles.chipGrid}>
              {DIETARY_PREFERENCES.map((preference) => {
                const selected = draft.dietaryRestrictions.includes(preference);
                return (
                  <Pressable
                    key={preference}
                    onPress={() => toggleRestriction(preference)}
                    style={[styles.optionChip, selected && styles.optionChipSelected]}
                  >
                    <ThemedText variant="bodySmall" style={selected && styles.optionChipTextSelected}>
                      {preference}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </Card>

          <Card style={styles.section}>
            <SectionLabel title="Lab values" tier="nice-to-have" />
            {draft.bloodWork.length > 0 ? (
              <View style={styles.listBlock}>
                {draft.bloodWork.map((lab) => (
                  <ReviewListRow
                    key={lab.id}
                    label={`${lab.name}: ${lab.value}${lab.unit ? ` ${lab.unit}` : ''}${lab.referenceRange ? ` (ref ${lab.referenceRange})` : ''}${lab.flaggedAbnormal ? ' • flagged' : ''}`}
                    onEdit={() => startEditLab(lab.id, lab.name, lab.value)}
                    onRemove={() => confirmDelete(() => removeLabResult(lab.id))}
                  />
                ))}
              </View>
            ) : (
              <ThemedText variant="bodySmall" muted>
                None added yet. Tap add more below or skip for now.
              </ThemedText>
            )}
            {showLabAdd ? (
              <View style={styles.addFieldBlock}>
                <VoiceOrTextInput
                  label="Test name"
                  placeholder="e.g. Hemoglobin"
                  value={labNameInput}
                  onChangeText={setLabNameInput}
                  onVoiceSubmit={setLabNameInput}
                />
                <VoiceOrTextInput
                  label="Value"
                  placeholder="e.g. 11.2 g/dL"
                  value={labValueInput}
                  onChangeText={setLabValueInput}
                  onVoiceSubmit={setLabValueInput}
                  onSubmit={addLabFromInputs}
                />
                <CancelAddButton onPress={cancelLabAdd} />
              </View>
            ) : (
              <AddMoreButton onPress={() => setShowLabAdd(true)} />
            )}
          </Card>

          <Card style={styles.section}>
            <SectionLabel title="Activity level" tier="nice-to-have" />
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
            <SectionLabel title="Cuisine or region" tier="nice-to-have" />
            <VoiceOrTextInput
              placeholder="e.g. Korean-American, Mediterranean"
              value={regionInput}
              onChangeText={setRegionInput}
              onVoiceSubmit={setRegionInput}
            />
          </Card>

          <View style={onboardingFieldStyles.actions}>
            {saving ? (
              <ActivityIndicator color={colors.accent} />
            ) : (
              <Button
                title="Save profile"
                variant="cta"
                size="lg"
                style={onboardingFieldStyles.cta}
                onPress={() => void handleSaveProfile()}
              />
            )}
            <ThemedText variant="caption" muted style={styles.saveHint}>
              Save now and finish the rest later from Profile.
            </ThemedText>
          </View>
        </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerBack: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -spacing.xs,
    marginBottom: spacing.xs,
  },
  section: {
    gap: spacing.sm,
  },
  scanBanner: {
    gap: spacing.xs,
  },
  twoColRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  twoColItem: {
    flex: 1,
    minWidth: 0,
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
  trimesterBlock: {
    gap: spacing.sm,
    marginTop: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  trimesterWeeks: {
    marginTop: 2,
    textAlign: 'center',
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
    alignItems: 'center',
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
  addFieldBlock: {
    gap: spacing.xs,
  },
  saveHint: {
    textAlign: 'center',
  },
});
