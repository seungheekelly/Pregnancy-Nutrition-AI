import { StyleSheet, View } from 'react-native';

import { SymptomIcon } from '@/src/components/home/SymptomIcon';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { radius, spacing } from '@/src/constants/design';
import {
  getSymptomOption,
  SYMPTOM_TAG_BG,
  SYMPTOM_TAG_COLORS,
} from '@/src/features/home/check-in-constants';
import type { CheckInSymptomTag } from '@/src/types';

interface SymptomHelpBadgeProps {
  tag: CheckInSymptomTag;
  compact?: boolean;
  dense?: boolean;
}

export function SymptomHelpBadge({ tag, compact = false, dense = false }: SymptomHelpBadgeProps) {
  const option = getSymptomOption(tag);
  const color = SYMPTOM_TAG_COLORS[tag];
  const iconSize = dense ? 9 : compact ? 11 : 12;

  return (
    <View
      style={[
        styles.badge,
        compact && styles.compact,
        dense && styles.dense,
        {
          backgroundColor: SYMPTOM_TAG_BG[tag],
          borderColor: color,
        },
      ]}
    >
      <SymptomIcon icon={option.icon} size={iconSize} color={color} />
      <ThemedText variant="label" style={[dense && styles.denseText, { color }]}>
        {option.label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  compact: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  dense: {
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 0.75,
  },
  denseText: {
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 0.1,
  },
});
