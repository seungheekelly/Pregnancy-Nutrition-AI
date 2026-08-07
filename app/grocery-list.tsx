import { StyleSheet, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { spacing } from '@/src/constants/design';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import { getGroceryList } from '@/src/features/recommendations/service';

export default function GroceryListScreen() {
  const profile = useBioTwinStore((s) => s.profile);
  const items = profile ? getGroceryList(profile) : [];

  return (
    <Screen>
      <ThemedText variant="body" muted style={styles.intro}>
        Prepared for your current phase and symptoms — adjust as needed.
      </ThemedText>

      <Card style={styles.list}>
        {items.map((item) => (
          <View key={item} style={styles.item}>
            <ThemedText variant="body">· {item}</ThemedText>
          </View>
        ))}
      </Card>

      <ThemedText variant="caption" muted style={styles.note}>
        No checklist pressure — use this as a gentle prep guide for easier days ahead.
      </ThemedText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    marginBottom: spacing.md,
  },
  list: {
    gap: spacing.sm,
  },
  item: {
    paddingVertical: spacing.xs,
  },
  note: {
    marginTop: spacing.lg,
    textAlign: 'center',
  },
});
