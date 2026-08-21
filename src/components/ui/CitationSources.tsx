import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, spacing } from '@/src/constants/design';
import { formatSourceLine, getCitations } from '@/src/lib/medical/citations';
import type { Citation } from '@/src/types';

interface CitationSourcesProps {
  citationIds: string[];
  /** Compact single-line attribution (e.g. cards). Default is full source cards. */
  compact?: boolean;
  title?: string;
}

export function CitationSources({
  citationIds,
  compact = false,
  title = 'Sources',
}: CitationSourcesProps) {
  const list = getCitations(citationIds);
  if (list.length === 0) return null;

  if (compact) {
    const line = formatSourceLine(citationIds);
    if (!line) return null;
    return (
      <ThemedText variant="caption" muted style={styles.compactLine}>
        {line}
      </ThemedText>
    );
  }

  return (
    <View style={styles.wrap}>
      <ThemedText variant="subtitle">{title}</ThemedText>
      {list.map((c) => (
        <CitationCard key={c.id} citation={c} />
      ))}
    </View>
  );
}

function CitationCard({ citation }: { citation: Citation }) {
  const open = () => {
    void Linking.openURL(citation.url);
  };

  return (
    <Pressable onPress={open} accessibilityRole="link" accessibilityLabel={`Open ${citation.source} source`}>
      <Card variant="muted" style={styles.card}>
        <ThemedText variant="bodySmall" style={styles.source}>
          {citation.source}
        </ThemedText>
        <ThemedText variant="bodySmall">{citation.quote ?? citation.title}</ThemedText>
        <ThemedText variant="caption" muted style={styles.link}>
          View source
        </ThemedText>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  card: {
    gap: spacing.xs,
  },
  source: {
    color: colors.accentDark,
    fontWeight: '600',
  },
  link: {
    color: colors.accent,
    fontWeight: '500',
  },
  compactLine: {
    marginTop: spacing.xs,
  },
});
