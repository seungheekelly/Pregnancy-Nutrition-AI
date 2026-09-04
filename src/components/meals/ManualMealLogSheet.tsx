import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { SymbolView } from 'expo-symbols';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LogSheetHost } from '@/src/components/home/LogSheetHost';
import { useLogSheetMotion } from '@/src/components/home/useLogSheetMotion';
import { Button } from '@/src/components/ui/Button';
import { DisplayNumber } from '@/src/components/ui/DisplayNumber';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { capsule, colors, fonts, layout, radius, shadows, spacing } from '@/src/constants/design';
import { MEAL_SLOT_LABELS, MEAL_SLOT_OPTIONS, type MealSlot } from '@/src/features/meals/day-log';
import { MealSlotIcon } from '@/src/components/meals/MealSlotIcon';
import {
  DESCRIPTION_MAX_LENGTH,
  SERVING_UNITS,
  type ManualMealLogDraft,
  type ServingUnit,
  defaultManualMealSlot,
} from '@/src/features/meals/manual-meal-log';
import type { MealLog } from '@/src/types';

interface ManualMealLogSheetProps {
  visible: boolean;
  logDate?: Date;
  existingMealLogs?: Pick<MealLog, 'loggedAt' | 'mealSlot'>[];
  onSave: (draft: ManualMealLogDraft) => void;
  onClose: () => void;
}

function FieldLabel({ children }: { children: string }) {
  return (
    <ThemedText variant="caption" style={styles.fieldLabel}>
      {children}
    </ThemedText>
  );
}

export function ManualMealLogSheet({
  visible,
  logDate = new Date(),
  existingMealLogs = [],
  onSave,
  onClose,
}: ManualMealLogSheetProps) {
  const insets = useSafeAreaInsets();
  const statusBarOffset = Platform.OS === 'web' ? layout.statusBarHeight : insets.top;
  const { presented, sheetStyle, backdropStyle } = useLogSheetMotion(visible);

  const [mealName, setMealName] = useState('');
  const [servingAmount, setServingAmount] = useState(1);
  const [servingUnit, setServingUnit] = useState<ServingUnit>('Plate');
  const [mealSlot, setMealSlot] = useState<MealSlot>(() =>
    defaultManualMealSlot(logDate, existingMealLogs)
  );
  const [description, setDescription] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [nameFocused, setNameFocused] = useState(false);
  const [unitMenuOpen, setUnitMenuOpen] = useState(false);
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [mealSlotTouched, setMealSlotTouched] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setMealName('');
    setServingAmount(1);
    setServingUnit('Plate');
    setMealSlot(defaultManualMealSlot(logDate, existingMealLogs));
    setDescription('');
    setImageUri(null);
    setNameFocused(false);
    setUnitMenuOpen(false);
    setCategoryMenuOpen(false);
    setMealSlotTouched(false);
  }, [visible, logDate, existingMealLogs]);

  const canSave = mealName.trim().length > 0;

  const pickPhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;

    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.75,
    });
    if (picked.canceled || !picked.assets[0]?.uri) return;
    setImageUri(picked.assets[0].uri);
  };

  const submit = () => {
    if (!canSave) return;
    onSave({
      mealName: mealName.trim(),
      servingAmount,
      servingUnit,
      mealSlot,
      mealSlotSpecified: mealSlotTouched,
      description: description.trim(),
      imageUri: imageUri ?? undefined,
    });
  };

  return (
    <LogSheetHost visible={visible} presented={presented} onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {presented ? (
          <>
            <Animated.View style={[styles.backdrop, backdropStyle]}>
              <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Dismiss" />
            </Animated.View>
            <Animated.View
              style={[
                styles.sheet,
                {
                  marginTop: statusBarOffset + 10,
                  paddingBottom: Math.max(insets.bottom, spacing.md) + layout.bottomInsetExtra,
                },
                sheetStyle,
              ]}
            >
          <View style={styles.handle} />
          <ScrollView
            bounces={false}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <View style={styles.header}>
              <ThemedText variant="title" style={styles.title}>
                {copy.logging.manualLogTitle}
              </ThemedText>
              <Pressable
                onPress={onClose}
                hitSlop={8}
                style={({ pressed }) => [styles.closeButton, pressed && styles.closeButtonPressed]}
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

            <View style={styles.photoWrap}>
              <View style={styles.photoCircle}>
                {imageUri ? (
                  <Image source={{ uri: imageUri }} style={styles.photoImage} contentFit="cover" />
                ) : (
                  <SymbolView
                    name={{ ios: 'fork.knife', android: 'restaurant', web: 'restaurant' }}
                    size={36}
                    tintColor={colors.textLight}
                  />
                )}
              </View>
              <Pressable
                onPress={pickPhoto}
                style={({ pressed }) => [styles.photoButton, pressed && styles.photoButtonPressed]}
                accessibilityRole="button"
                accessibilityLabel={imageUri ? copy.logging.manualLogChangePhoto : copy.logging.manualLogAddPhoto}
              >
                <SymbolView
                  name={{ ios: 'square.and.arrow.up', android: 'upload', web: 'upload' }}
                  size={16}
                  tintColor={colors.ctaText}
                />
              </Pressable>
            </View>

            <View style={styles.sectionHeader}>
              <SymbolView
                name={{ ios: 'lightbulb.fill', android: 'lightbulb', web: 'lightbulb' }}
                size={16}
                tintColor={colors.accent}
              />
              <ThemedText variant="bodySmall" style={styles.sectionTitle}>
                {copy.logging.manualLogGeneral}
              </ThemedText>
            </View>

            <View style={styles.fieldBlock}>
              <FieldLabel>{copy.logging.manualLogMealName}</FieldLabel>
              <View style={[styles.inputRow, nameFocused && styles.inputRowFocused]}>
                <SymbolView
                  name={{ ios: 'doc.text', android: 'description', web: 'description' }}
                  size={18}
                  tintColor={nameFocused ? colors.accent : colors.textLight}
                />
                <TextInput
                  value={mealName}
                  onChangeText={setMealName}
                  placeholder={copy.logging.manualLogMealNamePlaceholder}
                  placeholderTextColor={colors.textLight}
                  style={styles.input}
                  onFocus={() => setNameFocused(true)}
                  onBlur={() => setNameFocused(false)}
                  autoCorrect
                  returnKeyType="next"
                />
              </View>
            </View>

            <View style={styles.splitRow}>
              <View style={[styles.fieldBlock, styles.splitField]}>
                <FieldLabel>{copy.logging.manualLogServingAmount}</FieldLabel>
                <View style={styles.stepper}>
                  <Pressable
                    onPress={() => setServingAmount((value) => Math.max(1, value - 1))}
                    style={styles.stepperButton}
                    accessibilityRole="button"
                    accessibilityLabel="Decrease serving amount"
                  >
                    <SymbolView
                      name={{ ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }}
                      size={16}
                      tintColor={colors.text}
                    />
                  </Pressable>
                  <DisplayNumber value={servingAmount} variant="md" />
                  <Pressable
                    onPress={() => setServingAmount((value) => value + 1)}
                    style={styles.stepperButton}
                    accessibilityRole="button"
                    accessibilityLabel="Increase serving amount"
                  >
                    <SymbolView
                      name={{ ios: 'chevron.up', android: 'expand_less', web: 'expand_less' }}
                      size={16}
                      tintColor={colors.text}
                    />
                  </Pressable>
                </View>
              </View>

              <View style={[styles.fieldBlock, styles.splitField]}>
                <FieldLabel>{copy.logging.manualLogServingUnit}</FieldLabel>
                <Pressable
                  onPress={() => {
                    setCategoryMenuOpen(false);
                    setUnitMenuOpen((open) => !open);
                  }}
                  style={styles.selectRow}
                  accessibilityRole="button"
                  accessibilityLabel={copy.logging.manualLogServingUnit}
                >
                  <ThemedText variant="bodySmall" style={styles.selectValue}>
                    {servingUnit}
                  </ThemedText>
                  <SymbolView
                    name={{ ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }}
                    size={16}
                    tintColor={colors.textLight}
                  />
                </Pressable>
                {unitMenuOpen ? (
                  <View style={styles.menu}>
                    {SERVING_UNITS.map((unit) => (
                      <Pressable
                        key={unit}
                        onPress={() => {
                          setServingUnit(unit);
                          setUnitMenuOpen(false);
                        }}
                        style={[styles.menuItem, unit === servingUnit && styles.menuItemSelected]}
                      >
                        <ThemedText variant="bodySmall">{unit}</ThemedText>
                      </Pressable>
                    ))}
                  </View>
                ) : null}
              </View>
            </View>

            <View style={styles.fieldBlock}>
              <FieldLabel>{copy.logging.manualLogMealCategory}</FieldLabel>
              <Pressable
                onPress={() => {
                  setUnitMenuOpen(false);
                  setCategoryMenuOpen((open) => !open);
                }}
                style={styles.selectRow}
                accessibilityRole="button"
                accessibilityLabel={copy.logging.manualLogMealCategory}
              >
                <MealSlotIcon slot={mealSlot} size={18} color={colors.accent} />
                <ThemedText variant="bodySmall" style={styles.selectValue}>
                  {MEAL_SLOT_LABELS[mealSlot]}
                </ThemedText>
                <SymbolView
                  name={{ ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }}
                  size={16}
                  tintColor={colors.textLight}
                />
              </Pressable>
              {categoryMenuOpen ? (
                <View style={styles.menu}>
                  {MEAL_SLOT_OPTIONS.map((slot) => (
                    <Pressable
                      key={slot}
                      onPress={() => {
                        setMealSlot(slot);
                        setMealSlotTouched(true);
                        setCategoryMenuOpen(false);
                      }}
                      style={[styles.menuItem, slot === mealSlot && styles.menuItemSelected]}
                    >
                      <MealSlotIcon slot={slot} size={16} color={colors.accent} />
                      <ThemedText variant="bodySmall">{MEAL_SLOT_LABELS[slot]}</ThemedText>
                    </Pressable>
                  ))}
                </View>
              ) : null}
            </View>

            <View style={styles.fieldBlock}>
              <FieldLabel>{copy.logging.manualLogDescription}</FieldLabel>
              <View style={styles.textAreaWrap}>
                <TextInput
                  value={description}
                  onChangeText={(text) => setDescription(text.slice(0, DESCRIPTION_MAX_LENGTH))}
                  placeholder={copy.logging.manualLogDescriptionPlaceholder}
                  placeholderTextColor={colors.textLight}
                  style={styles.textArea}
                  multiline
                  textAlignVertical="top"
                />
                <ThemedText variant="caption" muted style={styles.charCount}>
                  {`${description.length}/${DESCRIPTION_MAX_LENGTH}`}
                </ThemedText>
              </View>
            </View>

            <Button title={copy.logging.manualLogSave} onPress={submit} disabled={!canSave} size="lg" />
          </ScrollView>
            </Animated.View>
          </>
        ) : null}
      </KeyboardAvoidingView>
    </LogSheetHost>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(47, 47, 47, 0.28)',
  },
  sheet: {
    maxHeight: '92%',
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderCurve: 'continuous',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    ...shadows.float,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.border,
    marginBottom: spacing.sm,
  },
  scrollContent: {
    gap: spacing.md,
    paddingBottom: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
    letterSpacing: -0.3,
  },
  closeButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonPressed: {
    opacity: 0.85,
  },
  photoWrap: {
    alignSelf: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  photoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.backgroundWarm,
    borderWidth: 1,
    borderColor: colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  photoButton: {
    position: 'absolute',
    bottom: -2,
    alignSelf: 'center',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.surface,
  },
  photoButtonPressed: {
    opacity: 0.88,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  sectionTitle: {
    fontFamily: fonts.bodyBold,
    letterSpacing: -0.1,
  },
  fieldBlock: {
    gap: spacing.xs,
  },
  fieldLabel: {
    fontFamily: fonts.bodyBold,
    color: colors.text,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    ...capsule,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: Platform.OS === 'ios' ? spacing.sm + 2 : spacing.xs,
    backgroundColor: colors.surface,
  },
  inputRowFocused: {
    borderColor: colors.accent,
    borderWidth: 2,
  },
  input: {
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
    color: colors.text,
    fontFamily: fonts.body,
    paddingVertical: 0,
  },
  splitRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  splitField: {
    flex: 1,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...capsule,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
  },
  stepperButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    ...capsule,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    backgroundColor: colors.surface,
  },
  selectValue: {
    flex: 1,
    color: colors.text,
  },
  menu: {
    marginTop: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  menuItemSelected: {
    backgroundColor: colors.surfaceBlush,
  },
  textAreaWrap: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm + 2,
    paddingBottom: spacing.sm,
    minHeight: 120,
  },
  textArea: {
    minHeight: 88,
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
    fontFamily: fonts.body,
  },
  charCount: {
    alignSelf: 'flex-end',
    marginTop: spacing.xs,
  },
});
