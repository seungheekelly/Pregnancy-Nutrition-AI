import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, radius, spacing } from '@/src/constants/design';
import type { ConfirmableItem } from '@/src/types';

interface ConfirmableChipListProps {
  items: ConfirmableItem[];
  onConfirm: (id: string) => void;
  onRemove: (id: string) => void;
  emptyHint?: string;
}

/** Scan-sourced items require an explicit tap-to-confirm before they count as saved. */
export function ConfirmableChipList({ items, onConfirm, onRemove, emptyHint }: ConfirmableChipListProps) {
  if (items.length === 0) {
    return emptyHint ? (
      <ThemedText variant="bodySmall" muted>
        {emptyHint}
      </ThemedText>
    ) : null;
  }

  return (
    <View style={styles.wrap}>
      {items.map((item) => (
        <View
          key={item.id}
          style={[styles.row, item.confirmed ? styles.rowConfirmed : styles.rowPending]}
        >
          <Pressable
            onPress={() => {
              if (!item.confirmed) onConfirm(item.id);
            }}
            style={styles.content}
          >
            <ThemedText variant="bodySmall" style={item.confirmed ? styles.textConfirmed : styles.textPending}>
              {item.confirmed ? '✓ ' : ''}
              {item.name}
            </ThemedText>
            {!item.confirmed && item.fromScan ? (
              <ThemedText variant="caption" style={styles.confirmHint}>
                Tap to confirm
              </ThemedText>
            ) : null}
          </Pressable>
          <Pressable
            onPress={() => onRemove(item.id)}
            style={styles.removeAction}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${item.name}`}
            hitSlop={8}
          >
            <ThemedText variant="caption" style={styles.removeIcon}>
              ✕
            </ThemedText>
          </Pressable>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    paddingLeft: spacing.md,
    paddingRight: spacing.sm,
    minHeight: 48,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
  },
  rowPending: {
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  rowConfirmed: {
    borderColor: colors.accent,
    backgroundColor: colors.accentLight,
  },
  content: {
    flex: 1,
    gap: 2,
  },
  textPending: {
    color: colors.text,
  },
  textConfirmed: {
    color: colors.accentDark,
    fontWeight: '500',
  },
  confirmHint: {
    color: colors.textLight,
  },
  removeAction: {
    padding: spacing.xs,
  },
  removeIcon: {
    color: colors.textLight,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '600',
  },
});
