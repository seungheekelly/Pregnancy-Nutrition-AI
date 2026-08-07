import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOutUp } from 'react-native-reanimated';
import { colors, radius, spacing } from '@/src/constants/design';
import { ThemedText } from '@/src/components/ui/ThemedText';

interface SoftAlertProps {
  message: string;
  visible: boolean;
  variant?: 'info' | 'gentle' | 'urgent';
  onDismiss?: () => void;
}

export function SoftAlert({ message, visible, variant = 'info' }: SoftAlertProps) {
  useEffect(() => {
    // Auto-dismiss handled by parent if needed
  }, [visible]);

  if (!visible) return null;

  return (
    <Animated.View
      entering={FadeInDown.duration(300).springify().damping(20)}
      exiting={FadeOutUp.duration(200)}
      style={[
        styles.container,
        variant === 'gentle' && styles.gentle,
        variant === 'urgent' && styles.urgent,
      ]}
    >
      <View style={styles.indicator} />
      <ThemedText variant="bodySmall" style={styles.text}>
        {message}
      </ThemedText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.accentLight,
    borderRadius: radius.md,
    padding: spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
    gap: spacing.sm,
  },
  gentle: {
    backgroundColor: colors.warmLight,
    borderLeftColor: colors.warm,
  },
  urgent: {
    backgroundColor: '#F5EBE8',
    borderLeftColor: '#B8847A',
  },
  indicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accent,
    marginTop: 6,
  },
  text: {
    flex: 1,
    color: colors.text,
  },
});
