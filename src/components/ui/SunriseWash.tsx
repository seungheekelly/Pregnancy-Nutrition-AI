import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { SkiaWash } from '@/src/components/ui/SkiaWash';
import { glassPalette, sunriseDiagonal } from '@/src/constants/design-glass';

type SunriseSize = 'background' | 'swatch';

interface SunriseWashProps {
  style?: StyleProp<ViewStyle>;
  /** Kept for callers; native Skia and web CSS both draw a tall oval. */
  size?: SunriseSize;
}

const webWash =
  Platform.OS === 'web'
    ? ({
        backgroundColor: glassPalette.sky,
        backgroundImage: sunriseDiagonal.css,
      } as const)
    : null;

export function SunriseWash({ style, size: _size = 'swatch' }: SunriseWashProps) {
  if (Platform.OS !== 'web') {
    return <SkiaWash kind="sunrise" style={[styles.root, style]} />;
  }

  return <View style={[styles.root, webWash, style]} />;
}

const styles = StyleSheet.create({
  root: {
    overflow: 'hidden',
  },
});
