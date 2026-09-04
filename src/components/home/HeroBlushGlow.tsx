import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';

import { heroGlowBlob, heroGlowBlobC, heroGlowBlobL3 } from '@/src/assets/images';

interface HeroBlushGlowProps {
  style?: StyleProp<ViewStyle>;
  variant?: 'blush' | 'companion';
}

/** Circular header glow that bleeds off the top and sides into the white page. */
export function HeroBlushGlow({ style, variant = 'blush' }: HeroBlushGlowProps) {
  const [width, setWidth] = useState(0);
  const companion = variant === 'companion';

  const onLayout = (event: LayoutChangeEvent) => {
    const nextWidth = event.nativeEvent.layout.width;
    if (nextWidth === width) return;
    setWidth(nextWidth);
  };

  const blobWidth = width * 1.36;
  const blobHeight = blobWidth;
  const blobStyle = {
    position: 'absolute' as const,
    top: -blobHeight * 0.22 + 10,
    left: (width - blobWidth) / 2,
    width: blobWidth,
    height: blobHeight,
  };

  return (
    <View pointerEvents="none" style={[styles.root, style]} onLayout={onLayout}>
      {width > 1 ? (
        companion ? (
          <Image
            source={heroGlowBlobC}
            style={blobStyle}
            contentFit="contain"
            accessibilityIgnoresInvertColors
          />
        ) : (
          <>
            <Image
              source={heroGlowBlob}
              style={blobStyle}
              contentFit="contain"
              accessibilityIgnoresInvertColors
            />
            <Image
              source={heroGlowBlobL3}
              style={[blobStyle, styles.layer2]}
              contentFit="contain"
              accessibilityIgnoresInvertColors
            />
          </>
        )
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    overflow: 'visible',
  },
  layer2: {
    zIndex: 1,
  },
});
