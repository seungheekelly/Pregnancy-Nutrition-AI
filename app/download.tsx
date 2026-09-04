import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { spacing } from '@/src/constants/design';

export default function DownloadScreen() {
  return (
    <Screen stackHeader tabBarInset={false}>
      <ThemedText variant="body" muted style={styles.intro}>
        Download the app, then open it as a companion and enter the 6-digit invite code from your
        message.
      </ThemedText>

      <Card style={styles.section}>
        <ThemedText variant="subtitle">If you already have the app</ThemedText>
        <ThemedText variant="bodySmall" muted>
          Open {copy.appName}, choose Join as a companion, and paste your code.
        </ThemedText>
      </Card>

      <View style={styles.actions}>
        <Button
          title="I have an invite code"
          size="lg"
          onPress={() =>
            router.push({ pathname: '/companion/create-account', params: { role: 'companion' } })
          }
        />
        <Button
          title="Start as a mother"
          variant="secondary"
          onPress={() => router.push('/(onboarding)/welcome')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    marginBottom: spacing.lg,
  },
  section: {
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  actions: {
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
});
