import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, radius, spacing } from '@/src/constants/design';

interface StateBadgeProps {
  label: string;
  variant?: 'default' | 'gentle' | 'muted';
}

export function StateBadge({ label, variant = 'default' }: StateBadgeProps) {
  return (
    <View
      style={[
        styles.badge,
        variant === 'gentle' && styles.gentle,
        variant === 'muted' && styles.muted,
      ]}
    >
      <ThemedText variant="caption" style={styles.text}>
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
    fontWeight: '500',
  },
});
