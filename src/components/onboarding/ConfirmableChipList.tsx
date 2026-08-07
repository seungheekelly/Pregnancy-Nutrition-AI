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
        <Pressable
          key={item.id}
          onPress={() => {
            if (!item.confirmed) onConfirm(item.id);
          }}
          onLongPress={() => onRemove(item.id)}
          style={[styles.chip, item.confirmed ? styles.chipConfirmed : styles.chipPending]}
        >
          <ThemedText variant="bodySmall" style={item.confirmed ? styles.chipTextConfirmed : styles.chipTextPending}>
            {item.confirmed ? '✓ ' : ''}
            {item.name}
          </ThemedText>
          {!item.confirmed && item.fromScan ? (
            <ThemedText variant="caption" style={styles.confirmHint}>
              Tap to confirm
            </ThemedText>
          ) : null}
        </Pressable>
      ))}
      <ThemedText variant="caption" muted>
        Long-press to remove
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  chipPending: {
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderStyle: 'dashed',
  },
  chipConfirmed: {
    borderColor: colors.accent,
    backgroundColor: colors.accentLight,
  },
  chipTextPending: {
    color: colors.text,
  },
  chipTextConfirmed: {
    color: colors.accentDark,
    fontWeight: '500',
  },
  confirmHint: {
    color: colors.textLight,
    marginTop: 2,
  },
});
