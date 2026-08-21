import { LinearGradient } from 'expo-linear-gradient';
import { Platform, StyleSheet, View } from 'react-native';

import { SunriseWash } from '@/src/components/ui/SunriseWash';
import { glassPalette } from '@/src/constants/design-glass';

type AmbientVariant = 'dawn' | 'tide';

interface AmbientBackdropProps {
  variant?: AmbientVariant;
}

const webTide =
  Platform.OS === 'web'
    ? ({
        backgroundColor: glassPalette.deep,
        backgroundImage: [
          'radial-gradient(ellipse 80% 60% at 82% 12%, rgba(228, 243, 247, 0.38) 0%, transparent 52%)',
          'radial-gradient(ellipse 70% 80% at 8% 92%, rgba(8, 28, 40, 0.85) 0%, transparent 58%)',
          'radial-gradient(ellipse 50% 40% at 48% 48%, rgba(110, 191, 212, 0.35) 0%, transparent 62%)',
          'linear-gradient(158deg, #0C3344 0%, #143C52 30%, #1F7A96 64%, #6EBFD4 100%)',
        ].join(', '),
      } as const)
    : null;

export function AmbientBackdrop({ variant = 'dawn' }: AmbientBackdropProps) {
  if (variant === 'dawn') {
    return (
      <View pointerEvents="none" style={styles.root}>
        <SunriseWash size="background" style={StyleSheet.absoluteFill} />
      </View>
    );
  }

  if (webTide) {
    return <View pointerEvents="none" style={[styles.root, webTide]} />;
  }

  return (
    <View pointerEvents="none" style={styles.root}>
      <LinearGradient
        colors={[glassPalette.deep, glassPalette.ocean, glassPalette.tide, glassPalette.aqua]}
        locations={[0, 0.28, 0.62, 1]}
        start={{ x: 0.15, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.orb, styles.tideFoam]} />
      <View style={[styles.orb, styles.tideDeep]} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  orb: {
    position: 'absolute',
    borderRadius: 999,
  },
  tideFoam: {
    width: 300,
    height: 300,
    top: -40,
    right: -70,
    backgroundColor: glassPalette.foam,
    opacity: 0.22,
  },
  tideDeep: {
    width: 260,
    height: 260,
    bottom: -60,
    left: -50,
    backgroundColor: glassPalette.deep,
    opacity: 0.45,
  },
});
