import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { MealSlotIcon } from '@/src/components/meals/MealSlotIcon';
import { NutrientSourceBadge } from '@/src/components/meals/NutrientSourceBadge';
import { SuggestionPhoto } from '@/src/components/home/SuggestionCard';
import { AppModal } from '@/src/components/ui/AppModal';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { StateBadge } from '@/src/components/ui/StateBadge';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, fonts, radius, spacing } from '@/src/constants/design';
import { formatMealMenuName } from '@/src/features/home/meal-insights';
import { normalizeMealImageUri } from '@/src/features/onboarding/image-utils';
import {
    MEAL_SLOT_LABELS,
    MEAL_SLOT_OPTIONS,
    type MealEntryView,
    type MealSlot,
} from '@/src/features/meals/day-log';
import { formatNutrientLine } from '@/src/features/meals/nutrient-analysis';
import { getHydratedRecipeById } from '@/src/features/meals/recipe-catalog';
import type { MealLog } from '@/src/types';

const EDIT_FIELD_LINE_HEIGHT = 24;
const EDIT_FIELD_VERTICAL_PADDING = 12;
const EDIT_FIELD_HEIGHT = EDIT_FIELD_LINE_HEIGHT + EDIT_FIELD_VERTICAL_PADDING * 2;
const EDIT_MULTILINE_MIN_HEIGHT = 96;
const THUMBNAIL_ASPECT = 3 / 2;

interface MealEntryCardProps {
  entry: MealEntryView;
  onSave?: (
    mealId: string,
    patch: Partial<Pick<MealLog, 'mealSlot' | 'loggedAt' | 'inferredItems' | 'title'>>
  ) => void;
  onDelete?: (mealId: string) => void;
}

function formatTimeInput(loggedAt: string): string {
  const date = new Date(loggedAt);
  let hours = date.getHours();
  const minutes = date.getMinutes();
  const meridiem = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  if (hours === 0) hours = 12;
  return `${hours}:${String(minutes).padStart(2, '0')} ${meridiem}`;
}

function applyTimeToLoggedAt(loggedAt: string, timeValue: string): string | null {
  const match = timeValue.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridiem = match[3].toUpperCase();

  if (hours < 1 || hours > 12 || minutes > 59) return null;

  if (meridiem === 'AM') {
    if (hours === 12) hours = 0;
  } else if (hours !== 12) {
    hours += 12;
  }

  const next = new Date(loggedAt);
  next.setHours(hours, minutes, 0, 0);
  return next.toISOString();
}

function confirmDeleteMealLog(onConfirm: () => void) {
  const title = 'Delete this log?';
  const message = 'Are you sure you want to delete this log?';

  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    if (window.confirm(`${title}\n\n${message}`)) {
      onConfirm();
    }
    return;
  }

  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete log', style: 'destructive', onPress: onConfirm },
  ]);
}

function parseIngredients(raw: string): string[] {
  return raw
    .split(/,|\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function MealLogThumbnail({ log }: { log: MealLog }) {
  const imageUri = normalizeMealImageUri(log.imageUri);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [log.imageUri]);

  if (imageUri && !failed) {
    return (
      <Image
        key={imageUri}
        source={{ uri: imageUri }}
        style={styles.thumbnailPhoto}
        contentFit="cover"
        onError={() => setFailed(true)}
      />
    );
  }

  const recipe = log.recipeId ? getHydratedRecipeById(log.recipeId) : undefined;
  if (recipe) {
    return (
      <View style={styles.thumbnailPhoto}>
        <SuggestionPhoto recommendation={recipe} fill />
      </View>
    );
  }

  return (
    <View style={[styles.thumbnailPhoto, styles.thumbnailPlaceholder]}>
      <ThemedText variant="caption" muted>
        No photo
      </ThemedText>
    </View>
  );
}

export function MealEntryCard({ entry, onSave, onDelete }: MealEntryCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [slot, setSlot] = useState<MealSlot>(entry.slot);
  const [timeValue, setTimeValue] = useState(formatTimeInput(entry.log.loggedAt));
  const [ingredientsText, setIngredientsText] = useState(entry.log.inferredItems.join(', '));
  const [timeError, setTimeError] = useState<string | null>(null);

  useEffect(() => {
    if (!editing) {
      setSlot(entry.slot);
      setTimeValue(formatTimeInput(entry.log.loggedAt));
      setIngredientsText(entry.log.inferredItems.join(', '));
      setTimeError(null);
    }
  }, [editing, entry]);

  const handleSave = () => {
    const nextLoggedAt = applyTimeToLoggedAt(entry.log.loggedAt, timeValue);
    if (!nextLoggedAt) {
      setTimeError('Use 12-hour time like 8:30 AM');
      return;
    }
    const inferredItems = parseIngredients(ingredientsText);
    onSave?.(entry.log.id, {
      mealSlot: slot,
      loggedAt: nextLoggedAt,
      inferredItems,
      title: formatMealMenuName(inferredItems),
    });
    setEditing(false);
  };

  const handleDelete = () => {
    confirmDeleteMealLog(() => {
      onDelete?.(entry.log.id);
      setEditing(false);
    });
  };

  return (
    <>
      <View style={styles.cardOuter}>
        <Card variant="default" style={styles.card}>
          <View style={styles.thumbnail}>
            <MealLogThumbnail log={entry.log} />
          </View>

        <View
          style={[
            styles.metaBlock,
            entry.vitalSourceTags.length === 0 &&
              entry.otherTags.length === 0 &&
              entry.ingredients.length === 0 &&
              styles.metaBlockSolo,
          ]}
        >
          <View style={styles.titleRow}>
            <ThemedText variant="title" style={styles.mealTitle} numberOfLines={2}>
              {entry.description}
            </ThemedText>
            {(onSave || onDelete) ? (
              <Pressable
                onPress={() => setEditing(true)}
                style={styles.editButton}
                accessibilityRole="button"
                accessibilityLabel="Edit meal log"
              >
                <SymbolView
                  name={{ ios: 'pencil', android: 'edit', web: 'edit' }}
                  size={16}
                  tintColor={colors.text}
                />
                <ThemedText variant="caption" style={styles.editLabel}>
                  Edit
                </ThemedText>
              </Pressable>
            ) : null}
          </View>
          <View style={styles.metaSubline}>
            <MealSlotIcon slot={entry.slot} size={16} color={colors.textMuted} />
            <ThemedText variant="bodySmall" muted style={styles.metaSublineText}>
              {`${entry.slotLabel} · ${entry.timeLabel}`}
            </ThemedText>
          </View>
        </View>

        {entry.ingredients.length > 0 ? (
          <Pressable onPress={() => setExpanded(!expanded)} style={styles.expandTrigger}>
            <ThemedText variant="caption" style={styles.expandText}>
              {expanded ? 'Hide ingredients' : `${entry.ingredients.length} ingredients · tap to expand`}
            </ThemedText>
          </Pressable>
        ) : null}

        {expanded && entry.ingredients.length > 0 ? (
          <View style={styles.ingredientsSection}>
            {entry.ingredients.map((item) => (
              <View key={item.name} style={styles.ingredientRow}>
                <View style={[styles.ingredientDot, { backgroundColor: item.color }]} />
                <View style={styles.ingredientCopy}>
                  <ThemedText variant="bodySmall" style={styles.ingredientName}>
                    {item.name}
                  </ThemedText>
                  {item.nutrients.length > 0 ? (
                    <ThemedText variant="caption" muted>
                      {item.nutrients.map(formatNutrientLine).join(' · ')}
                    </ThemedText>
                  ) : null}
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {(entry.vitalSourceTags.length > 0 || entry.otherTags.length > 0) ? (
          <View style={styles.tags}>
            {entry.vitalSourceTags.map((tag) => (
              <NutrientSourceBadge key={tag.id} tag={tag} nudgeText />
            ))}
            {entry.otherTags.slice(0, 4).map((tag) => (
              <StateBadge key={tag} label={tag} variant="muted" nudgeText />
            ))}
          </View>
        ) : null}
        </Card>
      </View>

      <AppModal visible={editing} transparent animationType="fade" onRequestClose={() => setEditing(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setEditing(false)}>
          <Pressable style={styles.modalCard} onPress={(event) => event.stopPropagation()}>
            <ScrollView contentContainerStyle={styles.modalContent} keyboardShouldPersistTaps="handled">
              <View style={styles.modalHeader}>
                <ThemedText variant="title" style={styles.modalTitle}>
                  Edit meal
                </ThemedText>
                <Pressable
                  onPress={() => setEditing(false)}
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

              <ThemedText variant="caption" muted style={styles.fieldLabel}>
                Meal type
              </ThemedText>
              <View style={styles.slotPicker}>
                {MEAL_SLOT_OPTIONS.map((option) => {
                  const selected = option === slot;
                  return (
                    <Pressable
                      key={option}
                      onPress={() => setSlot(option)}
                      style={[styles.fieldBox, selected && styles.fieldBoxSelected]}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                    >
                      <MealSlotIcon slot={option} size={18} color={selected ? colors.accent : colors.text} />
                      <ThemedText
                        variant="body"
                        style={[styles.fieldBoxText, selected && styles.fieldBoxTextSelected]}
                      >
                        {MEAL_SLOT_LABELS[option]}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>

              <ThemedText variant="caption" muted style={styles.fieldLabel}>
                Time logged
              </ThemedText>
              <View style={[styles.fieldBox, styles.timeFieldBox]}>
                <TextInput
                  style={[styles.input, styles.singleLineInput]}
                  value={timeValue}
                  onChangeText={(value) => {
                    setTimeValue(value);
                    setTimeError(null);
                  }}
                  placeholder="8:30 AM"
                  placeholderTextColor={colors.textLight}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
              {timeError ? (
                <ThemedText variant="caption" style={styles.errorText}>
                  {timeError}
                </ThemedText>
              ) : null}

              <ThemedText variant="caption" muted style={styles.fieldLabel}>
                Ingredients
              </ThemedText>
              <View style={[styles.fieldBox, styles.multilineFieldBox]}>
                <TextInput
                  style={[styles.input, styles.ingredientsInput]}
                  value={ingredientsText}
                  onChangeText={setIngredientsText}
                  placeholder="Sourdough toast, avocado, eggs"
                  placeholderTextColor={colors.textLight}
                  multiline
                  textAlignVertical="top"
                />
              </View>

              <View style={styles.modalActions}>
                {onSave ? <Button title="Save changes" onPress={handleSave} size="lg" /> : null}
                {onDelete ? (
                  <Button
                    title="Delete log"
                    variant="secondary"
                    onPress={handleDelete}
                    size="lg"
                    titleStyle={styles.deleteText}
                  />
                ) : null}
              </View>
            </ScrollView>
          </Pressable>
        </Pressable>
      </AppModal>
    </>
  );
}

const styles = StyleSheet.create({
  cardOuter: {
    borderRadius: radius.xl,
    borderCurve: 'continuous',
    shadowColor: 'rgba(47, 47, 47, 0.1)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 14,
    elevation: 5,
  },
  card: {
    gap: spacing.sm,
    overflow: 'hidden',
    padding: 0,
    paddingTop: 0,
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  thumbnail: {
    width: '100%',
    overflow: 'hidden',
  },
  thumbnailPhoto: {
    width: '100%',
    aspectRatio: THUMBNAIL_ASPECT,
    marginTop: -9,
    backgroundColor: colors.surfaceWarm,
  },
  thumbnailPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaBlock: {
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  metaBlockSolo: {
    paddingBottom: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  mealTitle: {
    flex: 1,
    letterSpacing: -0.3,
  },
  metaSubline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  metaSublineText: {
    flex: 1,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  editLabel: {
    color: colors.text,
    fontWeight: '500',
  },
  expandTrigger: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  expandText: {
    color: colors.accent,
    fontWeight: '500',
  },
  ingredientsSection: {
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  ingredientDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
  },
  ingredientCopy: {
    flex: 1,
    gap: 2,
  },
  ingredientName: {
    fontWeight: '500',
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.xs,
    rowGap: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(20, 16, 14, 0.45)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    maxHeight: '88%',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.borderLight,
    overflow: 'hidden',
  },
  modalContent: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  modalTitle: {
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
  fieldLabel: {
    marginTop: spacing.sm,
    fontWeight: '500',
  },
  slotPicker: {
    gap: spacing.xs,
  },
  fieldBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: EDIT_FIELD_HEIGHT,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: EDIT_FIELD_VERTICAL_PADDING,
    backgroundColor: colors.background,
  },
  fieldBoxSelected: {
    borderColor: colors.accent,
  },
  fieldBoxText: {
    color: colors.text,
    fontWeight: '500',
  },
  fieldBoxTextSelected: {
    color: colors.accent,
  },
  multilineFieldBox: {
    minHeight: EDIT_MULTILINE_MIN_HEIGHT,
    alignItems: 'stretch',
    paddingTop: EDIT_FIELD_VERTICAL_PADDING,
    paddingBottom: EDIT_FIELD_VERTICAL_PADDING + 4,
  },
  timeFieldBox: {
    paddingTop: EDIT_FIELD_VERTICAL_PADDING - 4,
    paddingBottom: EDIT_FIELD_VERTICAL_PADDING + 4,
  },
  input: {
    flex: 1,
    fontSize: 16,
    lineHeight: EDIT_FIELD_LINE_HEIGHT,
    fontFamily: fonts.body,
    color: colors.text,
    padding: 0,
    margin: 0,
  },
  singleLineInput: {
    height: EDIT_FIELD_LINE_HEIGHT,
    ...(Platform.OS === 'android' ? { includeFontPadding: false, textAlignVertical: 'center' } : null),
  },
  ingredientsInput: {
    minHeight: EDIT_MULTILINE_MIN_HEIGHT - EDIT_FIELD_VERTICAL_PADDING - (EDIT_FIELD_VERTICAL_PADDING + 4),
    marginTop: -3,
    textAlignVertical: 'top',
    ...(Platform.OS === 'android' ? { includeFontPadding: false } : null),
  },
  errorText: {
    color: colors.errorText,
  },
  modalActions: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  deleteText: {
    color: colors.errorText,
  },
});
