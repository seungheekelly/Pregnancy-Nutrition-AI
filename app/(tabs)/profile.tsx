import { router } from 'expo-router';
import { StyleSheet, Switch, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { StateBadge } from '@/src/components/ui/StateBadge';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { spacing, colors } from '@/src/constants/design';
import { scheduleHydrationReminders } from '@/src/features/hydration/service';
import { getProfileFirstName } from '@/src/features/home/greeting';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import { withCurrentPregnancyTiming } from '@/src/features/bio-twin/pregnancy-timing';
import { getHomeState } from '@/src/lib/phase-engine';

export default function ProfileTabScreen() {
  const profile = useBioTwinStore((s) => s.profile);
  const updateSettings = useBioTwinStore((s) => s.updateSettings);

  if (!profile) {
    return (
      <Screen>
        <ThemedText variant="body" muted>
          Complete onboarding to view your profile.
        </ThemedText>
      </Screen>
    );
  }

  const effectiveProfile = withCurrentPregnancyTiming(profile);
  const homeState = getHomeState(effectiveProfile);
  const firstName = getProfileFirstName(effectiveProfile);

  return (
    <Screen>
      <ThemedText variant="hero" style={styles.title}>
        {firstName}
      </ThemedText>
      <ThemedText variant="bodySmall" muted>
        Week {effectiveProfile.weekOfPregnancy} · Trimester {effectiveProfile.trimester}
      </ThemedText>

      <Card style={styles.card}>
        <ThemedText variant="subtitle">Today&apos;s mode</ThemedText>
        <StateBadge label={homeState.stateLabel} variant={homeState.isGoodEnoughMode ? 'gentle' : 'default'} />
        <ThemedText variant="bodySmall" muted>
          {homeState.isGoodEnoughMode
            ? 'Calm mode. Gentle suggestions only, no pressure.'
            : 'Full mode. Personalized meal ideas and tips.'}
        </ThemedText>
      </Card>

      <Card style={styles.card}>
        <View style={styles.row}>
          <View style={styles.rowText}>
            <ThemedText variant="subtitle">Hydration reminders</ThemedText>
            <ThemedText variant="bodySmall" muted>
              Timed nudges throughout the day. Your home water log stays visible either way.
            </ThemedText>
          </View>
          <Switch
            value={profile.settings.hydrationReminderEnabled}
            onValueChange={async (value) => {
              await updateSettings({ hydrationReminderEnabled: value });
              await scheduleHydrationReminders(value);
            }}
            trackColor={{ true: colors.accentLight, false: colors.border }}
            thumbColor={profile.settings.hydrationReminderEnabled ? colors.accent : colors.textLight}
          />
        </View>
      </Card>

      <View style={styles.actions}>
        <Button title="Edit profile" variant="secondary" onPress={() => router.push('/settings')} />
        <Button title="Grocery list" variant="ghost" onPress={() => router.push('/grocery-list')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    marginBottom: spacing.xs,
  },
  card: {
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  rowText: {
    flex: 1,
    gap: spacing.xs,
  },
  actions: {
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
});
