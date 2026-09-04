import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { gradients } from '@/src/constants/design';

type GradientVariant = keyof typeof gradients;

interface GradientBackgroundProps {
  variant?: GradientVariant;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

export function GradientBackground({ variant = 'screen', style, children }: GradientBackgroundProps) {
  return (
    <View pointerEvents="none" style={[styles.wrap, style]}>
      <LinearGradient
        colors={[...gradients[variant]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.4, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFill,
  },
});
