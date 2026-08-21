import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, type ViewStyle } from 'react-native';

interface ScannedPhotoGradientsProps {
  style?: ViewStyle;
}

/** Top and bottom scrims so titles and macros stay readable on meal photos. */
export function ScannedPhotoGradients({ style }: ScannedPhotoGradientsProps) {
  return (
    <View style={[StyleSheet.absoluteFill, style]} pointerEvents="none">
      <LinearGradient
        colors={['rgba(0,0,0,0.68)', 'rgba(0,0,0,0.24)', 'transparent']}
        locations={[0, 0.55, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.top}
      />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.24)', 'rgba(0,0,0,0.72)']}
        locations={[0, 0.45, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.bottom}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  top: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '44%',
  },
  bottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
  },
});
