import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { ThemedText } from '@/src/components/ui/ThemedText';
import { onboardingFieldStyles } from '@/src/components/onboarding/onboarding-styles';
import { colors, radius, spacing } from '@/src/constants/design';
import { SUPPORT_CIRCLE_RELATIONSHIPS } from '@/src/features/support-circle/constants';
import type { SupportCircleRelationship } from '@/src/types';

interface RelationshipPickerProps {
  value: SupportCircleRelationship;
  customValue: string;
  onChange: (value: SupportCircleRelationship) => void;
  onCustomChange: (value: string) => void;
}

export function RelationshipPicker({
  value,
  customValue,
  onChange,
  onCustomChange,
}: RelationshipPickerProps) {
  const [open, setOpen] = useState(false);
  const selected = SUPPORT_CIRCLE_RELATIONSHIPS.find((item) => item.id === value);

  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={() => setOpen((current) => !current)}
        style={styles.selectRow}
        accessibilityRole="button"
        accessibilityLabel="Relationship"
        accessibilityState={{ expanded: open }}
      >
        <ThemedText variant="bodySmall" style={styles.selectValue}>
          {selected?.label ?? 'Choose relationship'}
        </ThemedText>
        <SymbolView
          name={{ ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }}
          size={16}
          tintColor={colors.textLight}
        />
      </Pressable>
      {open ? (
        <View style={styles.menu}>
          {SUPPORT_CIRCLE_RELATIONSHIPS.map((item, index) => {
            const isSelected = value === item.id;
            const isLast = index === SUPPORT_CIRCLE_RELATIONSHIPS.length - 1;
            return (
              <Pressable
                key={item.id}
                onPress={() => {
                  onChange(item.id);
                  setOpen(false);
                }}
                style={[
                  styles.menuItem,
                  isSelected && styles.menuItemSelected,
                  isLast && styles.menuItemLast,
                ]}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
              >
                <ThemedText variant="bodySmall">{item.label}</ThemedText>
              </Pressable>
            );
          })}
        </View>
      ) : null}
      {value === 'other' ? (
        <TextInput
          value={customValue}
          onChangeText={onCustomChange}
          placeholder="Their relationship to you"
          placeholderTextColor={colors.textLight}
          style={onboardingFieldStyles.input}
          autoCapitalize="words"
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  selectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    backgroundColor: colors.surface,
    minHeight: 48,
  },
  selectValue: {
    flex: 1,
    color: colors.text,
  },
  menu: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  menuItem: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  menuItemLast: {
    borderBottomWidth: 0,
  },
  menuItemSelected: {
    backgroundColor: colors.accentLight,
  },
});
