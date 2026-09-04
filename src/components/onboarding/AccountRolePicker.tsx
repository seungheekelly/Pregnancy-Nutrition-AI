import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, radius, spacing } from '@/src/constants/design';
import type { AccountRole } from '@/src/features/auth/service';

interface AccountRolePickerProps {
  value: AccountRole;
  onChange: (value: AccountRole) => void;
}

const OPTIONS: { id: AccountRole; label: string; body: string }[] = [
  {
    id: 'mom',
    label: copy.onboarding.createAccountMom,
    body: copy.onboarding.createAccountMomBody,
  },
  {
    id: 'companion',
    label: copy.onboarding.createAccountCompanion,
    body: copy.onboarding.createAccountCompanionBody,
  },
];

export function AccountRolePicker({ value, onChange }: AccountRolePickerProps) {
  return (
    <View style={styles.wrap}>
      <ThemedText variant="bodySmall" muted>
        {copy.onboarding.createAccountRole}
      </ThemedText>
      <View style={styles.row}>
        {OPTIONS.map((option) => {
          const selected = value === option.id;
          return (
            <Pressable
              key={option.id}
              onPress={() => onChange(option.id)}
              style={[styles.option, selected && styles.optionSelected]}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={option.label}
            >
              <ThemedText variant="body">{option.label}</ThemedText>
              <ThemedText variant="caption" muted>
                {option.body}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  option: {
    flex: 1,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.sm + 4,
    backgroundColor: colors.surface,
    minHeight: 88,
  },
  optionSelected: {
    borderColor: colors.text,
    backgroundColor: colors.accentLight,
  },
});
