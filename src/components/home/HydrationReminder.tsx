import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { GlassIcon } from '@/src/components/home/GlassIcon';
import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, radius, spacing } from '@/src/constants/design';
import { getActiveHydrationReminder } from '@/src/features/hydration/reminder-logic';
import { scheduleHydrationReminders } from '@/src/features/hydration/service';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import type { BioDigitalTwin } from '@/src/types';

interface HydrationReminderProps {
  profile: BioDigitalTwin;
}

export function HydrationReminder({ profile }: HydrationReminderProps) {
  const dismissHydrationReminder = useBioTwinStore((s) => s.dismissHydrationReminder);
  const updateSettings = useBioTwinStore((s) => s.updateSettings);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((value) => value + 1), 60_000);
    return () => clearInterval(id);
  }, []);

  const reminder = useMemo(() => getActiveHydrationReminder(profile), [profile, tick]);

  if (!reminder) return null;

  return (
    <Card variant="glass" style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.copy}>
          <ThemedText variant="subtitle">{reminder.question}</ThemedText>
          <ThemedText variant="caption" muted style={styles.tip}>
            {reminder.tip}
          </ThemedText>
        </View>
        <View style={styles.actions}>
          <Pressable
            onPress={() => router.push('/hydration-guide')}
            style={({ pressed }) => [styles.iconButton, pressed && styles.iconButtonPressed]}
            accessibilityRole="button"
            accessibilityLabel="Open hydration guide"
          >
            <SymbolView name={{ ios: 'info.circle', android: 'info', web: 'info' }} size={20} tintColor={colors.textMuted} />
          </Pressable>
          <Pressable
            onPress={() => {
              void updateSettings({ hydrationReminderEnabled: false }).then(() => scheduleHydrationReminders(false));
            }}
            style={({ pressed }) => [styles.iconButton, pressed && styles.iconButtonPressed]}
            accessibilityRole="button"
            accessibilityLabel="Turn off hydration reminders"
          >
            <SymbolView
              name={{ ios: 'bell.slash', android: 'notifications_off', web: 'notifications_off' }}
              size={18}
              tintColor={colors.textMuted}
            />
          </Pressable>
        </View>
      </View>

      <Pressable
        onPress={() => void dismissHydrationReminder(reminder.slot.id)}
        style={({ pressed }) => [styles.yesRow, pressed && styles.yesRowPressed]}
        accessibilityRole="button"
        accessibilityLabel="Yes, I had water"
      >
        <GlassIcon size={28} filled color={colors.cta} waterColor={colors.warmLight} />
        <ThemedText variant="body" style={styles.yesLabel}>
          Yes
        </ThemedText>
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  copy: {
    flex: 1,
    gap: 4,
  },
  tip: {
    lineHeight: 16,
  },
  actions: {
    flexDirection: 'row',
    gap: 4,
  },
  iconButton: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonPressed: {
    opacity: 0.7,
    backgroundColor: colors.surfaceMuted,
  },
  yesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.borderLight,
    backgroundColor: colors.surface,
  },
  yesRowPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  yesLabel: {
    fontWeight: '500',
  },
});
