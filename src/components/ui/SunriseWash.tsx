import { LinearGradient } from 'expo-linear-gradient';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { glassPalette, sunriseDiagonal } from '@/src/constants/design-glass';

type SunriseSize = 'background' | 'swatch';

interface SunriseWashProps {
  style?: StyleProp<ViewStyle>;
  /** `background` uses a smaller oval. */
  size?: SunriseSize;
}

const webOval =
  Platform.OS === 'web'
    ? ({
        backgroundImage: sunriseDiagonal.css,
      } as const)
    : null;

export function SunriseWash({ style, size = 'swatch' }: SunriseWashProps) {
  const isBackground = size === 'background';

  return (
    <View style={[styles.root, { backgroundColor: glassPalette.sky }, style]}>
      <View
        style={[
          styles.oval,
          isBackground ? styles.haloBg : styles.haloSwatch,
          webOval,
          isBackground ? styles.blurHaloBg : styles.blurHaloSwatch,
        ]}
      >
        {Platform.OS !== 'web' ? <DiagonalFill /> : null}
      </View>
      <View
        style={[
          styles.oval,
          isBackground ? styles.coreBg : styles.coreSwatch,
          webOval,
          isBackground ? styles.blurCoreBg : styles.blurCoreSwatch,
        ]}
      >
        {Platform.OS !== 'web' ? <DiagonalFill /> : null}
      </View>
    </View>
  );
}

function DiagonalFill() {
  return (
    <LinearGradient
      colors={[...sunriseDiagonal.colors]}
      locations={[...sunriseDiagonal.locations]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={StyleSheet.absoluteFill}
    />
  );
}

const webBlur = (amount: number) =>
  Platform.OS === 'web' ? ({ filter: `blur(${amount}px)` } as const) : null;

const styles = StyleSheet.create({
  root: {
    overflow: 'hidden',
  },
  oval: {
    position: 'absolute',
    borderRadius: 999,
    overflow: Platform.OS === 'web' ? 'visible' : 'hidden',
  },
  haloBg: {
    width: '72%',
    height: '56%',
    left: '14%',
    top: '22%',
    opacity: 0.5,
  },
  coreBg: {
    width: '54%',
    height: '42%',
    left: '23%',
    top: '29%',
    opacity: 0.95,
  },
  haloSwatch: {
    width: '70%',
    height: '78%',
    left: '15%',
    top: '11%',
    opacity: 0.55,
  },
  coreSwatch: {
    width: '52%',
    height: '58%',
    left: '24%',
    top: '21%',
    opacity: 0.95,
  },
  blurHaloBg: {
    ...webBlur(72),
  },
  blurCoreBg: {
    ...webBlur(48),
  },
  blurHaloSwatch: {
    ...webBlur(36),
  },
  blurCoreSwatch: {
    ...webBlur(24),
  },
});
