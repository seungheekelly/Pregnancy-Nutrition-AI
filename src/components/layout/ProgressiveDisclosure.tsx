import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, spacing } from '@/src/constants/design';
import { ThemedText } from '@/src/components/ui/ThemedText';

interface ProgressiveDisclosureProps {
  summary: string;
  details: string;
  initiallyExpanded?: boolean;
}

export function ProgressiveDisclosure({
  summary,
  details,
  initiallyExpanded = false,
}: ProgressiveDisclosureProps) {
  const [expanded, setExpanded] = useState(initiallyExpanded);

  return (
    <View style={styles.container}>
      <ThemedText variant="body">{summary}</ThemedText>
      {expanded && (
        <ThemedText variant="bodySmall" muted style={styles.details}>
          {details}
        </ThemedText>
      )}
      <Pressable onPress={() => setExpanded(!expanded)} style={styles.toggle}>
        <ThemedText variant="bodySmall" style={styles.toggleText}>
          {expanded ? 'Show less' : 'Learn why'}
        </ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  details: {
    lineHeight: 20,
  },
  toggle: {
    alignSelf: 'flex-start',
  },
  toggleText: {
    color: colors.accent,
    fontWeight: '500',
  },
});
