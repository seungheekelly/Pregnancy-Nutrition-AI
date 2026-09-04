import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, radius, spacing } from '@/src/constants/design';
import { ACCESS_LEVELS, SUPPORT_CIRCLE_FEATURES } from '@/src/features/support-circle/constants';
import { normalizeFeatureAccess } from '@/src/features/support-circle/service';
import type { SupportCircleAccessLevel, SupportCircleFeatureAccess, SupportCircleFeatureId } from '@/src/types';

interface FeatureAccessListProps {
  access: SupportCircleFeatureAccess;
  onChange: (featureId: SupportCircleFeatureId, level: SupportCircleAccessLevel) => void;
}

export function FeatureAccessList({ access, onChange }: FeatureAccessListProps) {
  const normalized = normalizeFeatureAccess(access);

  return (
    <View style={styles.list}>
      {SUPPORT_CIRCLE_FEATURES.map((feature) => {
        const level = normalized[feature.id];
        return (
          <View key={feature.id} style={styles.row}>
            <View style={styles.copy}>
              <ThemedText variant="body">{feature.label}</ThemedText>
              <ThemedText variant="bodySmall" muted>
                {feature.description}
              </ThemedText>
            </View>
            <View style={styles.levels}>
              {ACCESS_LEVELS.map((option) => {
                const selected = level === option.id;
                return (
                  <Pressable
                    key={option.id}
                    onPress={() => onChange(feature.id, option.id)}
                    style={[styles.level, selected && styles.levelSelected]}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    accessibilityLabel={`${feature.label}: ${option.label}`}
                  >
                    <ThemedText
                      variant="caption"
                      style={selected ? styles.levelTextSelected : styles.levelText}
                    >
                      {option.label}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.md,
  },
  row: {
    gap: spacing.sm,
  },
  copy: {
    gap: 2,
  },
  levels: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  level: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  levelSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentLight,
  },
  levelText: {
    color: colors.textMuted,
  },
  levelTextSelected: {
    color: colors.accentDark,
    fontWeight: '500',
  },
});
