import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '@/src/constants/design';
import { ThemedText } from '@/src/components/ui/ThemedText';

interface ProgressHintProps {
  message: string;
  actionLabel?: string;
}

export function ProgressHint({ message, actionLabel }: ProgressHintProps) {
  return (
    <View style={styles.container}>
      <ThemedText variant="body" style={styles.message}>
        {message}
      </ThemedText>
      {actionLabel && (
        <ThemedText variant="bodySmall" style={styles.action}>
          {actionLabel} →
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surfaceBlush,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  message: {
    color: colors.text,
  },
  action: {
    color: colors.accentDark,
    marginTop: spacing.sm,
    fontWeight: '500',
  },
});
