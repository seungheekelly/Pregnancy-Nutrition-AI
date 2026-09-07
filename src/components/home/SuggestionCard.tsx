import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Image, type ImageSource } from 'expo-image';
import { useAppRouter } from '@/src/lib/app-router';

import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, radius, spacing } from '@/src/constants/design';
import { getCatalogFoodPhoto, getSuggestionMockup, useSuggestionImage } from '@/src/features/recommendations/food-image';
import { getConvexClient } from '@/src/lib/convex/client';
import type { Recommendation } from '@/src/types';

interface SuggestionCardProps {
  recommendation: Recommendation;
  label?: string;
  featured?: boolean;
}

export function SuggestionCard({ recommendation, label, featured = false }: SuggestionCardProps) {
  const { push } = useAppRouter();
  return (
    <Card
      variant="glass"
      style={styles.card}
      onPress={() =>
        push({
          pathname: '/recipe/[id]',
          params: recommendation.contextNeed
            ? { id: recommendation.id, for: recommendation.contextNeed }
            : { id: recommendation.id },
        })
      }
    >
      <View style={[styles.row, !featured && styles.rowCompact]}>
        <View style={featured ? styles.thumbFeatured : undefined}>
          <SuggestionPhoto
            recommendation={recommendation}
            size={featured ? 112 : 84}
            bundled={featured}
          />
        </View>
        <View style={[styles.copy, featured && styles.copyFeatured]}>
          {label ? (
            <ThemedText variant="labelCaps" muted style={styles.label}>
              {label}
            </ThemedText>
          ) : null}
          <ThemedText variant={featured ? 'subtitle' : 'body'}>{recommendation.title}</ThemedText>
          <ThemedText variant="caption" muted>
            {recommendation.description}
          </ThemedText>
        </View>
      </View>
    </Card>
  );
}

export function SuggestionPhoto({
  recommendation,
  size,
  variant = 'thumb',
  fill = false,
  cornerRadius,
  bundled = false,
}: {
  recommendation: Recommendation;
  size?: number;
  variant?: 'thumb' | 'hero';
  fill?: boolean;
  cornerRadius?: number;
  bundled?: boolean;
}) {
  const thumbSize = fill ? undefined : size ?? (variant === 'hero' ? undefined : 84);
  const mockup = bundled
    ? getCatalogFoodPhoto(recommendation)
    : getSuggestionMockup(recommendation.id);
  if (mockup) {
    return (
      <SuggestionPhotoFrame
        variant={variant}
        size={thumbSize}
        fill={fill}
        source={mockup}
        cornerRadius={cornerRadius}
      />
    );
  }
  if (bundled || !getConvexClient()) {
    return (
      <SuggestionPhotoFrame
        variant={variant}
        size={thumbSize}
        fill={fill}
        cornerRadius={cornerRadius}
      />
    );
  }
  return (
    <SuggestionPhotoConnected
      recommendation={recommendation}
      variant={variant}
      size={thumbSize}
      fill={fill}
      cornerRadius={cornerRadius}
    />
  );
}

function SuggestionPhotoConnected({
  recommendation,
  size,
  variant,
  fill = false,
  cornerRadius,
}: {
  recommendation: Recommendation;
  size?: number;
  variant: 'thumb' | 'hero';
  fill?: boolean;
  cornerRadius?: number;
}) {
  const image = useSuggestionImage(recommendation);
  return (
    <SuggestionPhotoFrame
      variant={variant}
      size={size}
      fill={fill}
      url={image.url}
      loading={image.loading}
      cornerRadius={cornerRadius}
    />
  );
}

function SuggestionPhotoFrame({
  size,
  source = null,
  url = null,
  loading = false,
  variant = 'thumb',
  fill = false,
  cornerRadius,
}: {
  size?: number;
  source?: ImageSource | null;
  url?: string | null;
  loading?: boolean;
  variant?: 'thumb' | 'hero';
  fill?: boolean;
  cornerRadius?: number;
}) {
  const imageSource = source ?? (url ? { uri: url } : null);
  const isHero = variant === 'hero';

  return (
    <View
      style={[
        styles.imageWrap,
        isHero ? styles.heroWrap : fill ? styles.fillWrap : size ? { width: size, height: size } : null,
        cornerRadius != null && !isHero && !fill ? { borderRadius: cornerRadius } : null,
      ]}
    >
      {imageSource ? (
        <Image source={imageSource} style={styles.image} contentFit="cover" />
      ) : (
        <View style={styles.placeholder}>
          {loading ? <ActivityIndicator color={colors.accent} size="small" /> : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 0,
    paddingLeft: spacing.sm,
    paddingRight: spacing.sm,
    paddingBottom: spacing.sm,
    paddingTop: 0,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  rowCompact: {
    alignItems: 'center',
  },
  imageWrap: {
    position: 'relative',
    borderRadius: radius.xl,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: colors.surfaceWarm,
    flexShrink: 0,
  },
  heroWrap: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 0,
  },
  fillWrap: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 0,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 10,
    lineHeight: 14,
  },
  copy: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs,
  },
  thumbFeatured: {
    marginTop: spacing.sm,
  },
  copyFeatured: {
    paddingTop: 15,
  },
});
