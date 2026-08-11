import { useState } from 'react';
import { router } from 'expo-router';
import { StyleSheet, TextInput, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { ProgressiveDisclosure } from '@/src/components/layout/ProgressiveDisclosure';
import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, fonts, radius, spacing } from '@/src/constants/design';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import { getRecommendationsForProfile } from '@/src/features/recommendations/service';

export default function RecipesScreen() {
  const profile = useBioTwinStore((s) => s.profile);
  const [query, setQuery] = useState('');

  if (!profile) {
    return (
      <Screen>
        <ThemedText variant="body" muted>
          Complete onboarding to browse recipe ideas.
        </ThemedText>
      </Screen>
    );
  }

  const recommendations = getRecommendationsForProfile(profile);
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = normalizedQuery
    ? recommendations.filter(
        (rec) =>
          rec.title.toLowerCase().includes(normalizedQuery) ||
          rec.description.toLowerCase().includes(normalizedQuery)
      )
    : recommendations;

  return (
    <Screen padded={false} tabBarInset>
      <View style={styles.content}>
        <ThemedText variant="hero" style={styles.title}>
          Recipes & search
        </ThemedText>
        <ThemedText variant="bodySmall" muted>
          Ideas matched to your week and how you are feeling today.
        </ThemedText>

        <View style={styles.searchBox}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search meals, snacks, ingredients…"
            placeholderTextColor={colors.textLight}
            style={styles.searchInput}
          />
        </View>

        <View style={styles.list}>
          {filtered.length === 0 ? (
            <ThemedText variant="bodySmall" muted>
              No matches — try a simpler word like "snack" or "iron".
            </ThemedText>
          ) : (
            filtered.map((rec) => (
              <Card key={rec.id} variant="glass" onPress={() => router.push(`/recipe/${rec.id}`)} style={styles.recipeCard}>
                <ThemedText variant="subtitle">{rec.title}</ThemedText>
                <ThemedText variant="bodySmall" muted>
                  {rec.description}
                </ThemedText>
                <ProgressiveDisclosure summary="Why this?" details={rec.plainLanguageWhy} />
              </Card>
            ))
          )}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.md,
    gap: spacing.md,
  },
  title: {
    marginBottom: spacing.xs,
  },
  searchBox: {
    borderWidth: 1,
    borderColor: colors.borderLight,
    borderRadius: radius.lg,
    backgroundColor: colors.glass,
    paddingHorizontal: spacing.md,
  },
  searchInput: {
    minHeight: 44,
    fontSize: 16,
    fontFamily: fonts.body,
    color: colors.text,
  },
  list: {
    gap: spacing.sm,
  },
  recipeCard: {
    gap: spacing.xs,
  },
});
