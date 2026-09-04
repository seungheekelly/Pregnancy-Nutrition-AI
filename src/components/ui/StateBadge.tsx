import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, radius, spacing } from '@/src/constants/design';

interface StateBadgeProps {
  label: string;
  variant?: 'default' | 'gentle' | 'muted';
  /** Shifts label up 1px with extra bottom padding — logged meal cards only. */
  nudgeText?: boolean;
}

export function StateBadge({ label, variant = 'default', nudgeText = false }: StateBadgeProps) {
  return (
    <View
      style={[
        styles.badge,
        variant === 'gentle' && styles.gentle,
        variant === 'muted' && styles.muted,
      ]}
    >
      <ThemedText variant="label" style={[styles.text, nudgeText && styles.nudgeText]}>
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  gentle: {
    backgroundColor: colors.surfaceBlush,
  },
  muted: {
    backgroundColor: colors.surfaceWarm,
  },
  text: {
    color: colors.text,
  },
  nudgeText: {
    marginTop: -1,
    paddingBottom: 1,
  },
});
