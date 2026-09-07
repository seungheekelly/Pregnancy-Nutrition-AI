import { type ReactNode } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, panel, spacing } from '@/src/constants/design';

interface SettingsGroupProps {
  children: ReactNode;
}

export function SettingsGroup({ children }: SettingsGroupProps) {
  return <View style={styles.group}>{children}</View>;
}

export interface SettingsRowIcon {
  ios: string;
  android: string;
  web: string;
}

interface SettingsRowProps {
  label: string;
  subtitle?: string;
  icon?: SettingsRowIcon;
  value?: string;
  onPress?: () => void;
  switchValue?: boolean;
  onSwitchChange?: (value: boolean) => void;
  switchTrackOn?: string;
  switchThumbOn?: string;
  showChevron?: boolean;
  destructive?: boolean;
  isLast?: boolean;
}

export function SettingsRow({
  label,
  subtitle,
  icon,
  value,
  onPress,
  switchValue,
  onSwitchChange,
  switchTrackOn,
  switchThumbOn,
  showChevron,
  destructive,
  isLast,
}: SettingsRowProps) {
  const interactive = Boolean(onPress);
  const tint = destructive ? colors.signOut : colors.text;
  const content = (
    <View style={[styles.row, !isLast && styles.rowBorder]}>
      {icon ? (
        <SymbolView
          name={{ ios: icon.ios as never, android: icon.android as never, web: icon.web as never }}
          size={20}
          tintColor={tint}
        />
      ) : null}
      <View style={styles.labelBlock}>
        <ThemedText variant="body" style={[styles.label, destructive && styles.destructiveLabel]}>
          {label}
        </ThemedText>
        {subtitle ? (
          <ThemedText variant="caption" muted>
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
      <View style={styles.trailing}>
        {value ? (
          <ThemedText variant="body" muted style={styles.value} numberOfLines={1}>
            {value}
          </ThemedText>
        ) : null}
        {onSwitchChange ? (
          <Switch
            value={switchValue}
            onValueChange={onSwitchChange}
            trackColor={{ true: switchTrackOn ?? colors.toggleTrackOn, false: colors.border }}
            thumbColor={switchValue ? (switchThumbOn ?? colors.toggleOn) : colors.textLight}
          />
        ) : null}
        {showChevron ? (
          <SymbolView
            name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
            size={14}
            tintColor={colors.textLight}
          />
        ) : null}
      </View>
    </View>
  );

  if (!interactive) return content;

  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => pressed && styles.pressed}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  group: {
    backgroundColor: colors.surface,
    ...panel,
    borderWidth: 1,
    borderColor: colors.borderLight,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  labelBlock: {
    flex: 1,
    gap: 2,
  },
  label: {
    flexShrink: 1,
    fontSize: 16,
  },
  destructiveLabel: {
    color: colors.signOut,
  },
  trailing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexShrink: 1,
    maxWidth: '55%',
  },
  value: {
    flexShrink: 1,
    fontSize: 16,
  },
  pressed: {
    opacity: 0.88,
  },
});
