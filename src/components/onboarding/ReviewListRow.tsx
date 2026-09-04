import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, radius, spacing } from '@/src/constants/design';

interface ReviewListRowProps {
  label: string;
  onRemove: () => void;
  onEdit?: () => void;
}

export function ReviewListRow({ label, onRemove, onEdit }: ReviewListRowProps) {
  return (
    <View style={styles.row}>
      <ThemedText variant="bodySmall" style={styles.label}>
        {label}
      </ThemedText>
      <View style={styles.actions}>
        {onEdit ? (
          <Pressable
            onPress={onEdit}
            style={styles.action}
            accessibilityRole="button"
            accessibilityLabel="Edit"
            hitSlop={8}
          >
            <ThemedText variant="caption" style={styles.editIcon}>
              ✎
            </ThemedText>
          </Pressable>
        ) : null}
        <Pressable
          onPress={onRemove}
          style={styles.action}
          accessibilityRole="button"
          accessibilityLabel="Remove"
          hitSlop={8}
        >
          <ThemedText variant="caption" style={styles.removeIcon}>
            ✕
          </ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  label: {
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  action: {
    padding: 2,
  },
  editIcon: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 16,
  },
  removeIcon: {
    color: colors.textLight,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '600',
  },
});
