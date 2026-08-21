import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { SuggestionPhoto } from '@/src/components/home/SuggestionCard';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, radius, spacing } from '@/src/constants/design';
import { getLocalDateKey } from '@/src/features/home/check-in-constants';
import { getHydratedRecipeById } from '@/src/features/meals/recipe-catalog';
import { RECIPE_THEME_OPTIONS } from '@/src/features/meals/recipe-themes';

interface RecipeThemeGridProps {
  planDate?: Date;
}

export function RecipeThemeGrid({ planDate }: RecipeThemeGridProps) {
  return (
    <View style={styles.grid}>
      {[0, 2].map((start) => (
        <View key={start} style={styles.row}>
          {RECIPE_THEME_OPTIONS.slice(start, start + 2).map((theme) => {
            const recipe = getHydratedRecipeById(theme.recipeId);
            const copyItem = copy.recipes.themes[theme.id];

            return (
              <Pressable
                key={theme.id}
                onPress={() =>
                  router.push({
                    pathname: '/recipe-theme/[theme]',
                    params: {
                      theme: theme.id,
                      ...(planDate ? { date: getLocalDateKey(planDate) } : {}),
                    },
                  })
                }
                style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel={`${copyItem.title}. ${copyItem.blurb}`}
              >
                <View style={styles.photo}>
                  {recipe ? <SuggestionPhoto recommendation={recipe} fill /> : null}
                  <LinearGradient
                    colors={['rgba(0,0,0,0.82)', 'rgba(0,0,0,0.45)', 'rgba(0,0,0,0)']}
                    locations={[0, 0.42, 0.78]}
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                    style={styles.scrim}
                  />
                  <View style={styles.copy}>
                    <ThemedText variant="body" numberOfLines={2} style={styles.title}>
                      {copyItem.title}
                    </ThemedText>
                    <ThemedText variant="caption" numberOfLines={2} style={styles.blurb}>
                      {copyItem.blurb}
                    </ThemedText>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    gap: spacing.sm,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  tile: {
    flex: 1,
    minWidth: 0,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  photo: {
    width: '100%',
    aspectRatio: 1,
    overflow: 'hidden',
    backgroundColor: colors.surfaceWarm,
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
  },
  copy: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    gap: 2,
  },
  title: {
    color: '#FFFFFF',
    fontWeight: '600',
    textAlign: 'left',
  },
  blurb: {
    color: 'rgba(255,255,255,0.92)',
    textAlign: 'left',
  },
  pressed: {
    opacity: 0.92,
  },
});
