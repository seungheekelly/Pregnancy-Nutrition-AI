import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Image, type ImageSource } from 'expo-image';
import { router } from 'expo-router';

import { ProgressiveDisclosure } from '@/src/components/layout/ProgressiveDisclosure';
import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, radius, spacing } from '@/src/constants/design';
import { getSuggestionMockup, useSuggestionImage } from '@/src/features/recommendations/food-image';
import { getConvexClient } from '@/src/lib/convex/client';
import type { Recommendation } from '@/src/types';

interface SuggestionCardProps {
  recommendation: Recommendation;
  label?: string;
  featured?: boolean;
}

export function SuggestionCard({ recommendation, label, featured = false }: SuggestionCardProps) {
  return (
    <Card
      variant="glass"
      style={styles.card}
      onPress={() =>
        router.push({
          pathname: '/recipe/[id]',
          params: recommendation.contextNeed
            ? { id: recommendation.id, for: recommendation.contextNeed }
            : { id: recommendation.id },
        })
      }
    >
      <View style={[styles.row, !featured && styles.rowCompact]}>
        <SuggestionPhoto recommendation={recommendation} size={featured ? 112 : 84} />
        <View style={styles.copy}>
          {label ? (
            <ThemedText variant="labelCaps" muted>
              {label}
            </ThemedText>
          ) : null}
          <ThemedText variant={featured ? 'subtitle' : 'body'}>{recommendation.title}</ThemedText>
          <ThemedText variant="bodySmall" muted>
            {recommendation.description}
          </ThemedText>
          {featured ? (
            <ProgressiveDisclosure
              summary="Why this suggestion?"
              details={recommendation.plainLanguageWhy}
              citationIds={recommendation.citationIds}
            />
          ) : null}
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
}: {
  recommendation: Recommendation;
  size?: number;
  variant?: 'thumb' | 'hero';
  fill?: boolean;
}) {
  const thumbSize = fill ? undefined : size ?? (variant === 'hero' ? undefined : 84);
  const mockup = getSuggestionMockup(recommendation.id);
  if (mockup) {
    return <SuggestionPhotoFrame variant={variant} size={thumbSize} fill={fill} source={mockup} />;
  }
  if (!getConvexClient()) {
    return <SuggestionPhotoFrame variant={variant} size={thumbSize} fill={fill} />;
  }
  return (
    <SuggestionPhotoConnected
      recommendation={recommendation}
      variant={variant}
      size={thumbSize}
      fill={fill}
    />
  );
}

function SuggestionPhotoConnected({
  recommendation,
  size,
  variant,
  fill = false,
}: {
  recommendation: Recommendation;
  size?: number;
  variant: 'thumb' | 'hero';
  fill?: boolean;
}) {
  const image = useSuggestionImage(recommendation);
  return (
    <SuggestionPhotoFrame
      variant={variant}
      size={size}
      fill={fill}
      url={image.url}
      loading={image.loading}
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
}: {
  size?: number;
  source?: ImageSource | null;
  url?: string | null;
  loading?: boolean;
  variant?: 'thumb' | 'hero';
  fill?: boolean;
}) {
  const imageSource = source ?? (url ? { uri: url } : null);
  const isHero = variant === 'hero';

  return (
    <View
      style={[
        styles.imageWrap,
        isHero ? styles.heroWrap : fill ? styles.fillWrap : size ? { width: size, height: size } : null,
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
    padding: spacing.sm,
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
    borderRadius: radius.md,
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
    width: '100%',
    height: '100%',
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
  copy: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs,
    paddingVertical: 2,
  },
});
