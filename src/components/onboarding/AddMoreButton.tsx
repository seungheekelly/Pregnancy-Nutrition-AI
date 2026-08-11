import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, spacing } from '@/src/constants/design';

interface AddMoreButtonProps {
  label?: string;
  onPress: () => void;
}

export function AddMoreButton({ label = 'add more', onPress }: AddMoreButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <ThemedText variant="bodySmall" style={styles.icon}>
        +
      </ThemedText>
      <ThemedText variant="bodySmall" style={styles.label}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

interface CancelAddButtonProps {
  onPress: () => void;
}

export function CancelAddButton({ onPress }: CancelAddButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.cancel, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel="Cancel"
    >
      <ThemedText variant="bodySmall" style={styles.cancelLabel}>
        Cancel
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  pressed: {
    opacity: 0.75,
  },
  icon: {
    color: colors.accentDark,
    fontSize: 18,
    lineHeight: 20,
    fontWeight: '600',
  },
  label: {
    color: colors.accentDark,
    fontWeight: '600',
  },
  cancel: {
    alignSelf: 'flex-end',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  cancelLabel: {
    color: colors.textMuted,
    fontWeight: '500',
  },
});
