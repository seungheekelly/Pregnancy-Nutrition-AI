import { useAppRouter } from '@/src/lib/app-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { recipeThumbnail } from '@/src/assets/images';
import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, spacing } from '@/src/constants/design';

const PHOTO_SCALE = 1.21;

export function RecipesCard() {
  const { push } = useAppRouter();
  const [frame, setFrame] = useState({ width: 0, height: 0 });

  return (
    <Card
      variant="muted"
      style={styles.card}
      onPress={() => push('/recipes')}
      accessibilityRole="button"
      accessibilityLabel={`${copy.recipes.title}. ${copy.recipes.cta}`}
    >
      {frame.width > 0 ? (
        <Image
          source={recipeThumbnail}
          style={{
            position: 'absolute',
            bottom: 0,
            left: -((frame.width * PHOTO_SCALE - frame.width) / 2),
            width: frame.width * PHOTO_SCALE,
            height: frame.height * PHOTO_SCALE,
          }}
          contentFit="cover"
          contentPosition="bottom center"
        />
      ) : null}
      {frame.height > 0 ? (
        <LinearGradient
          colors={['rgba(0,0,0,0.82)', 'rgba(0,0,0,0.45)', 'rgba(0,0,0,0)']}
          locations={[0, 0.42, 0.78]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          pointerEvents="none"
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      <View
        style={styles.content}
        pointerEvents="none"
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout;
          setFrame({ width, height });
        }}
      >
        <View style={styles.copy}>
          <ThemedText variant="subtitle" style={styles.title}>
            {copy.recipes.title}
          </ThemedText>
          <View style={styles.blurbRow}>
            <ThemedText variant="bodySmall" style={styles.blurb}>
              {copy.recipes.subtitle}
            </ThemedText>
            <ThemedText variant="bodySmall" style={[styles.blurb, styles.arrow]}>
              {' →'}
            </ThemedText>
          </View>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 0,
    overflow: 'hidden',
    backgroundColor: colors.backgroundWarm,
  },
  content: {
    padding: spacing.md,
    gap: spacing.sm,
    minHeight: 168,
    justifyContent: 'flex-start',
  },
  copy: {
    gap: 2,
  },
  title: {
    color: '#FFFFFF',
  },
  blurb: {
    color: 'rgba(255,255,255,0.92)',
  },
  blurbRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  arrow: {
    transform: [{ translateY: 3 }],
  },
});
