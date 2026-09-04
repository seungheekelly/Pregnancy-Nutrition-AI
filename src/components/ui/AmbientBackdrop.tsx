import { Image } from 'expo-image';
import { useCallback, useLayoutEffect, useRef } from 'react';
import { Platform, StyleSheet, View, type View as RNView } from 'react-native';

import { glassTestCity } from '@/src/assets/images';
import { SkiaWash } from '@/src/components/ui/SkiaWash';
import { SunriseWash } from '@/src/components/ui/SunriseWash';
import { useGlassBackdropSpace } from '@/src/components/ui/glass-card/backdrop-space';
import { glassPalette } from '@/src/constants/design-glass';

type AmbientVariant = 'dawn' | 'tide' | 'city';

interface AmbientBackdropProps {
  variant?: AmbientVariant;
  /** Measure this layer so liquid glass samples the same space. */
  sampleSource?: boolean;
}

const webTide =
  Platform.OS === 'web'
    ? ({
        backgroundColor: glassPalette.ink,
        backgroundImage: [
          'radial-gradient(ellipse 80% 60% at 82% 12%, rgba(248, 178, 216, 0.38) 0%, transparent 52%)',
          'radial-gradient(ellipse 70% 80% at 8% 92%, rgba(47, 47, 47, 0.85) 0%, transparent 58%)',
          'radial-gradient(ellipse 50% 40% at 48% 48%, rgba(233, 75, 105, 0.35) 0%, transparent 62%)',
          'linear-gradient(158deg, #2F2F2F 0%, #E94B69 64%, #F8B2D8 100%)',
        ].join(', '),
      } as const)
    : null;

export function AmbientBackdrop({ variant = 'dawn', sampleSource = false }: AmbientBackdropProps) {
  const wrapRef = useRef<RNView>(null);
  const { setFrame } = useGlassBackdropSpace();

  const measure = useCallback(() => {
    if (!sampleSource) return;
    wrapRef.current?.measureInWindow((x, y, width, height) => {
      if (width < 2 || height < 2) return;
      setFrame({ x, y, width, height });
    });
  }, [sampleSource, setFrame]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  if (variant === 'city') {
    return (
      <View
        ref={wrapRef}
        collapsable={false}
        pointerEvents="none"
        style={styles.root}
        onLayout={measure}
      >
        <Image
          source={glassTestCity}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          accessibilityIgnoresInvertColors
        />
      </View>
    );
  }

  const wash =
    variant === 'dawn' ? (
      <SunriseWash size="background" style={StyleSheet.absoluteFill} />
    ) : Platform.OS !== 'web' ? (
      <SkiaWash kind="tide" style={StyleSheet.absoluteFill} />
    ) : null;

  if (variant === 'tide' && Platform.OS === 'web') {
    return <View pointerEvents="none" style={[styles.root, webTide]} />;
  }

  return (
    <View
      ref={wrapRef}
      collapsable={false}
      pointerEvents="none"
      style={styles.root}
      onLayout={measure}
    >
      {wash}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    backgroundColor: '#0A0C10',
  },
});
