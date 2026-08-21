import { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';

import { StateBadge } from '@/src/components/ui/StateBadge';
import { NutrientSourceBadge } from '@/src/components/meals/NutrientSourceBadge';
import { MealSlotIcon } from '@/src/components/meals/MealSlotIcon';
import { AppModal } from '@/src/components/ui/AppModal';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, fonts, radius, spacing } from '@/src/constants/design';
import { formatMealMenuName } from '@/src/features/home/meal-insights';
import { formatNutrientLine } from '@/src/features/meals/nutrient-analysis';
import {
  MEAL_SLOT_LABELS,
  MEAL_SLOT_OPTIONS,
  type MealEntryView,
  type MealSlot,
} from '@/src/features/meals/day-log';
import type { MealLog } from '@/src/types';

interface MealEntryCardProps {
  entry: MealEntryView;
  onSave?: (
    mealId: string,
    patch: Partial<Pick<MealLog, 'mealSlot' | 'loggedAt' | 'inferredItems' | 'title'>>
  ) => void;
  onDelete?: (mealId: string) => void;
  highlighted?: boolean;
}

function formatTimeInput(loggedAt: string): string {
  const date = new Date(loggedAt);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

function applyTimeToLoggedAt(loggedAt: string, timeValue: string): string | null {
  const match = timeValue.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  const next = new Date(loggedAt);
  next.setHours(hours, minutes, 0, 0);
  return next.toISOString();
}

function parseIngredients(raw: string): string[] {
  return raw
    .split(/,|\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function MealEntryCard({ entry, onSave, onDelete, highlighted }: MealEntryCardProps) {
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
      setTimeError('Use 24-hour time like 08:30');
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
    onDelete?.(entry.log.id);
    setEditing(false);
  };

  return (
    <>
      <Card variant="glass" style={[styles.card, highlighted && styles.cardHighlighted]}>
        {entry.log.imageUri ? (
          <Image
            source={{ uri: entry.log.imageUri }}
            style={styles.thumbnail}
            contentFit="cover"
            contentPosition={{ top: '65%', left: '50%' }}
          />
        ) : (
          <View style={[styles.thumbnail, styles.thumbnailPlaceholder]}>
            <ThemedText variant="caption" muted>
              No photo
            </ThemedText>
          </View>
        )}

        <View style={styles.metaRow}>
          <View style={styles.metaLeft}>
            <View style={styles.slotTitleRow}>
              <MealSlotIcon slot={entry.slot} size={18} />
              <ThemedText variant="subtitle" style={styles.slotLabel}>
                {entry.slotLabel}
              </ThemedText>
            </View>
            <ThemedText variant="caption" muted style={styles.timeLabel}>
              {entry.timeLabel}
            </ThemedText>
          </View>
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
        </View>

        <ThemedText
          variant="body"
          style={[styles.description, entry.vitalSourceTags.length === 0 && entry.otherTags.length === 0 && entry.ingredients.length === 0 && styles.descriptionSolo]}
        >
          {entry.description}
        </ThemedText>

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
              <NutrientSourceBadge key={tag.id} tag={tag} />
            ))}
            {entry.otherTags.slice(0, 4).map((tag) => (
              <StateBadge key={tag} label={tag} variant="gentle" />
            ))}
          </View>
        ) : null}
      </Card>

      <AppModal visible={editing} transparent animationType="fade" onRequestClose={() => setEditing(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setEditing(false)}>
          <Pressable style={styles.modalCard} onPress={(event) => event.stopPropagation()}>
            <ScrollView contentContainerStyle={styles.modalContent} keyboardShouldPersistTaps="handled">
              <ThemedText variant="title" style={styles.modalTitle}>
                Edit meal
              </ThemedText>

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
                      style={[styles.slotChip, selected && styles.slotChipSelected]}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                    >
                      <MealSlotIcon slot={option} size={16} color={selected ? colors.ctaText : colors.text} />
                      <ThemedText
                        variant="caption"
                        style={[styles.slotChipText, selected && styles.slotChipTextSelected]}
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
              <TextInput
                style={styles.input}
                value={timeValue}
                onChangeText={(value) => {
                  setTimeValue(value);
                  setTimeError(null);
                }}
                placeholder="08:30"
                placeholderTextColor={colors.textLight}
                autoCapitalize="none"
                autoCorrect={false}
              />
              {timeError ? (
                <ThemedText variant="caption" style={styles.errorText}>
                  {timeError}
                </ThemedText>
              ) : null}

              <ThemedText variant="caption" muted style={styles.fieldLabel}>
                Ingredients
              </ThemedText>
              <TextInput
                style={[styles.input, styles.ingredientsInput]}
                value={ingredientsText}
                onChangeText={setIngredientsText}
                placeholder="Sourdough toast, avocado, eggs"
                placeholderTextColor={colors.textLight}
                multiline
                textAlignVertical="top"
              />

              <View style={styles.modalActions}>
                <Button title="Save changes" onPress={handleSave} size="lg" />
                <Button title="Cancel" variant="secondary" onPress={() => setEditing(false)} size="lg" />
                <Button title="Delete log" variant="ghost" onPress={handleDelete} size="lg" titleStyle={styles.deleteText} />
              </View>
            </ScrollView>
          </Pressable>
        </Pressable>
      </AppModal>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    overflow: 'hidden',
    padding: 0,
  },
  cardHighlighted: {
    borderColor: colors.accent,
    borderWidth: 1.5,
  },
  thumbnail: {
    width: '100%',
    aspectRatio: 3 / 2,
    backgroundColor: colors.surfaceWarm,
  },
  thumbnailPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  metaLeft: {
    flex: 1,
    gap: 2,
  },
  slotTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  slotLabel: {
    letterSpacing: -0.2,
    lineHeight: 20,
  },
  timeLabel: {
    paddingLeft: 18 + spacing.xs,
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
  description: {
    fontFamily: fonts.display,
    letterSpacing: -0.1,
    paddingHorizontal: spacing.md,
  },
  descriptionSolo: {
    paddingBottom: spacing.md,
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
    gap: spacing.xs,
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
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderLight,
    overflow: 'hidden',
  },
  modalContent: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  modalTitle: {
    marginBottom: spacing.xs,
  },
  fieldLabel: {
    marginTop: spacing.sm,
    fontWeight: '500',
  },
  slotPicker: {
    gap: spacing.xs,
  },
  slotChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  slotChipSelected: {
    backgroundColor: colors.surfaceBlush,
    borderColor: colors.accentLight,
  },
  slotChipText: {
    color: colors.text,
    fontWeight: '500',
  },
  slotChipTextSelected: {
    color: colors.text,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.sm + 2,
    fontSize: 16,
    fontFamily: fonts.body,
    color: colors.text,
    backgroundColor: colors.background,
  },
  ingredientsInput: {
    minHeight: 96,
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
