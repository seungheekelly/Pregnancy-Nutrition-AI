import { useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import { router } from 'expo-router';

import { Screen } from '@/src/components/layout/Screen';
import { ConvexConnectionStatus } from '@/src/components/settings/ConvexConnectionStatus';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Disclaimer } from '@/src/components/ui/Disclaimer';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, spacing } from '@/src/constants/design';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import { connectWearable } from '@/src/features/wearables/service';

export default function SettingsScreen() {
  const profile = useBioTwinStore((s) => s.profile);
  const updateSettings = useBioTwinStore((s) => s.updateSettings);

  const [wearableStatus, setWearableStatus] = useState('Not connected');

  if (!profile) {
    return (
      <Screen>
        <ThemedText variant="body" muted>
          No profile found.
        </ThemedText>
      </Screen>
    );
  }

  const handleGoodEnoughToggle = async (value: boolean) => {
    await updateSettings({ goodEnoughModeEnabled: value });
  };

  const handlePartnerToggle = async (value: boolean) => {
    await updateSettings({ partnerModeEnabled: value });
  };

  const handleWearableConnect = async () => {
    await connectWearable('apple-health');
    setWearableStatus('Placeholder. Integration coming soon');
  };

  return (
    <Screen stackHeader tabBarInset={false}>
      <ThemedText variant="hero" style={styles.title}>
        Settings
      </ThemedText>

      <Card style={styles.section}>
        <ThemedText variant="body">Convex backend</ThemedText>
        <ThemedText variant="bodySmall" muted>
          Cloud sync and server functions for Mothered.
        </ThemedText>
        <ConvexConnectionStatus />
      </Card>

      <Card style={styles.section}>
        <View style={styles.row}>
          <View style={styles.rowText}>
            <ThemedText variant="body">Good enough mode</ThemedText>
            <ThemedText variant="bodySmall" muted>
              Stop new suggestions. Just affirm what you've eaten.
            </ThemedText>
          </View>
          <Switch
            value={profile.settings.goodEnoughModeEnabled}
            onValueChange={handleGoodEnoughToggle}
            trackColor={{ true: colors.accentLight, false: colors.border }}
            thumbColor={profile.settings.goodEnoughModeEnabled ? colors.accent : colors.textLight}
          />
        </View>
      </Card>

      <Card style={styles.section}>
        <View style={styles.row}>
          <View style={styles.rowText}>
            <ThemedText variant="body">Partner view</ThemedText>
            <ThemedText variant="bodySmall" muted>
              A simple read-only preview of how to help today
            </ThemedText>
          </View>
          <Switch
            value={profile.settings.partnerModeEnabled}
            onValueChange={handlePartnerToggle}
            trackColor={{ true: colors.accentLight, false: colors.border }}
            thumbColor={profile.settings.partnerModeEnabled ? colors.accent : colors.textLight}
          />
        </View>
        {profile.settings.partnerModeEnabled && (
          <Button title="Open partner view" variant="secondary" onPress={() => router.push('/partner-view')} />
        )}
      </Card>

      <Card style={styles.section}>
        <ThemedText variant="body">Wearable / HRV</ThemedText>
        <ThemedText variant="bodySmall" muted>
          Early nausea detection via heart rate variability. {wearableStatus}
        </ThemedText>
        <Button title="Connect wearable (placeholder)" variant="secondary" onPress={handleWearableConnect} />
      </Card>

      <View style={styles.links}>
        <Button title="Hydration guide" variant="ghost" onPress={() => router.push('/hydration-guide')} />
        <Button title="Style guide" variant="ghost" onPress={() => router.push('/style-guide-glass')} />
        <Button title="Prep for appointment" variant="secondary" onPress={() => router.push('/clinician-export')} />
        <Button title="Translate my chart" variant="ghost" onPress={() => router.push('/chart-translate')} />
      </View>

      <Disclaimer />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    marginBottom: spacing.lg,
  },
  section: {
    marginBottom: spacing.md,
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
  links: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
});
