import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '@/src/constants/design';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { globalDisclaimer } from '@/src/lib/medical/content';

interface DisclaimerProps {
  compact?: boolean;
  text?: string;
}

export function Disclaimer({ compact, text }: DisclaimerProps) {
  return (
    <View style={[styles.container, compact && styles.compact]}>
      <ThemedText variant="caption" style={styles.text}>
        {text ?? globalDisclaimer}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.sm,
    padding: spacing.sm + 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  compact: {
    padding: spacing.sm,
  },
  text: {
    color: colors.textMuted,
    lineHeight: 16,
  },
});
