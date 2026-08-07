import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, radius, spacing } from '@/src/constants/design';

interface TrustPointRowProps {
  icon: string;
  title: string;
  body: string;
  tint?: 'accent' | 'warm';
}

export function TrustPointRow({ icon, title, body, tint = 'accent' }: TrustPointRowProps) {
  return (
    <View style={styles.row}>
      <View style={[styles.iconWrap, tint === 'warm' ? styles.iconWarm : styles.iconAccent]}>
        <ThemedText variant="subtitle" style={styles.icon}>
          {icon}
        </ThemedText>
      </View>
      <View style={styles.copy}>
        <ThemedText variant="subtitle" style={styles.title}>
          {title}
        </ThemedText>
        <ThemedText variant="bodySmall" muted style={styles.body}>
          {body}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconAccent: {
    backgroundColor: colors.accentLight,
  },
  iconWarm: {
    backgroundColor: colors.warmLight,
  },
  icon: {
    fontSize: 22,
    lineHeight: 28,
  },
  copy: {
    flex: 1,
    gap: spacing.xs,
    paddingTop: 2,
  },
  title: {
    fontWeight: '600',
  },
  body: {
    lineHeight: 20,
  },
});
