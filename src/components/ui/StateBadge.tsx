import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '@/src/constants/design';
import { ThemedText } from '@/src/components/ui/ThemedText';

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
    backgroundColor: colors.accentLight,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
  },
  gentle: {
    backgroundColor: colors.warmLight,
  },
  muted: {
    backgroundColor: colors.surfaceMuted,
  },
  text: {
    color: colors.accentDark,
    fontWeight: '500',
  },
});
