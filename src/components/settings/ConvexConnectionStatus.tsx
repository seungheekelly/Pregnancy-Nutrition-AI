import { StyleSheet, View } from 'react-native';
import { useQuery } from 'convex/react';

import { ThemedText } from '@/src/components/ui/ThemedText';
import { spacing } from '@/src/constants/design';
import { api } from '@/convex/_generated/api';
import { getConvexUrl, isConvexConfigured } from '@/src/lib/convex/client';

export function ConvexConnectionStatus() {
  const configured = isConvexConfigured();
  const ping = useQuery(api.health.ping, configured ? {} : 'skip');
  const scanStatus = useQuery(api.scanning.scanStatus, configured ? {} : 'skip');

  if (!configured) {
    return (
      <ThemedText variant="bodySmall" muted>
        Not linked yet. Run{' '}
        <ThemedText variant="bodySmall" style={styles.mono}>
          npx convex dev --configure existing
        </ThemedText>{' '}
        in this repo and choose your Mothered project.
      </ThemedText>
    );
  }

  if (ping === undefined) {
    return <ThemedText variant="bodySmall" muted>Checking Convex connection…</ThemedText>;
  }

  if (ping === null) {
    return (
      <ThemedText variant="bodySmall" muted>
        Could not reach Convex. Confirm{' '}
        <ThemedText variant="bodySmall" style={styles.mono}>
          EXPO_PUBLIC_CONVEX_URL
        </ThemedText>{' '}
        in `.env.local` matches your Mothered deployment, then restart Expo.
      </ThemedText>
    );
  }

  const fdcReady = scanStatus?.usdaFdcKeyConfigured === true;
  const geminiReady = scanStatus?.geminiKeyConfigured === true;

  return (
    <View style={styles.connected}>
      <ThemedText variant="bodySmall">Connected to Mothered on Convex.</ThemedText>
      <ThemedText variant="caption" muted numberOfLines={1}>
        {getConvexUrl()}
      </ThemedText>
      <ThemedText variant="caption" muted>
        USDA FoodData Central: {fdcReady ? 'API key set' : 'set USDA_FDC_API_KEY in Convex env'}
      </ThemedText>
      <ThemedText variant="caption" muted>
        Gemini meal scan: {geminiReady ? 'API key set' : 'set GEMINI_API_KEY in Convex env'}
      </ThemedText>
      <ThemedText variant="caption" muted>
        Suggestion photos: {geminiReady ? `Nano Banana 2 (${scanStatus?.imageModel ?? 'gemini-3.1-flash-image'}) — paid Gemini billing required` : 'uses the same Gemini key'}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  connected: {
    gap: spacing.xs,
  },
  mono: {
    fontFamily: 'SpaceMono',
  },
});
