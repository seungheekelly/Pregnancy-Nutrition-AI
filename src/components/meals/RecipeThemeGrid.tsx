import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { useAppRouter } from '@/src/lib/app-router';

import { SuggestionPhoto } from '@/src/components/home/SuggestionCard';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, panel, spacing } from '@/src/constants/design';
import { getLocalDateKey } from '@/src/features/home/check-in-constants';
import { getHydratedRecipeById } from '@/src/features/meals/recipe-catalog';
import { RECIPE_THEME_OPTIONS, type RecipeThemeId } from '@/src/features/meals/recipe-themes';

interface RecipeThemeGridProps {
  planDate?: Date;
}

function ThemeScrim({ width, height }: { width: number; height: number }) {
  if (width <= 0 || height <= 0) return null;

  const box = {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    width,
    height,
    zIndex: 1,
  };

  if (Platform.OS === 'web') {
    return (
      <View
        pointerEvents="none"
        style={[
          box,
          {
            backgroundImage:
              'linear-gradient(to bottom, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.45) 42%, rgba(0,0,0,0) 78%)',
          } as object,
        ]}
      />
    );
  }

  return (
    <LinearGradient
      colors={['rgba(0,0,0,0.82)', 'rgba(0,0,0,0.45)', 'rgba(0,0,0,0)']}
      locations={[0, 0.42, 0.78]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      pointerEvents="none"
      style={box}
    />
  );
}

function ThemeTile({
  themeId,
  recipeId,
  planDate,
}: {
  themeId: RecipeThemeId;
  recipeId: string;
  planDate?: Date;
}) {
  const { push } = useAppRouter();
  const [frame, setFrame] = useState({ width: 0, height: 0 });
  const recipe = getHydratedRecipeById(recipeId);
  const copyItem = copy.recipes.themes[themeId];

  return (
    <Pressable
      onPress={() =>
        push({
          pathname: '/recipe-theme/[theme]',
          params: {
            theme: themeId,
            ...(planDate ? { date: getLocalDateKey(planDate) } : {}),
          },
        })
      }
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${copyItem.title}. ${copyItem.blurb}`}
    >
      <View
        style={[styles.photo, frame.width > 0 ? { height: frame.width } : null]}
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout;
          setFrame({ width, height });
        }}
      >
        {recipe ? <SuggestionPhoto recommendation={recipe} fill /> : null}
        <ThemeScrim width={frame.width} height={frame.height} />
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
}

export function RecipeThemeGrid({ planDate }: RecipeThemeGridProps) {
  return (
    <View style={styles.grid}>
      {[0, 2].map((start) => (
        <View key={start} style={styles.row}>
          {RECIPE_THEME_OPTIONS.slice(start, start + 2).map((theme) => (
            <ThemeTile
              key={theme.id}
              themeId={theme.id}
              recipeId={theme.recipeId}
              planDate={planDate}
            />
          ))}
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
    flexShrink: 0,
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
    ...panel,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  photo: {
    width: '100%',
    aspectRatio: 1,
    overflow: 'hidden',
    backgroundColor: colors.surfaceWarm,
    position: 'relative',
  },
  copy: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 2,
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
