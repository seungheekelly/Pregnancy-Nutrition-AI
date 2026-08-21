import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { glassRadius, spacing } from '@/src/constants/design-glass';

interface LiquidGlassPanelProps {
  children?: React.ReactNode;
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
}

const RADIUS = glassRadius.panel;
const isWeb = Platform.OS === 'web';

function ringMask(thickness: number, extra?: Record<string, string | number>): Record<string, string | number> {
  return {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: RADIUS,
    padding: thickness,
    pointerEvents: 'none',
    WebkitMaskImage: 'linear-gradient(#000 0 0), linear-gradient(#000 0 0)',
    WebkitMaskClip: 'content-box, border-box',
    WebkitMaskComposite: 'xor',
    maskImage: 'linear-gradient(#000 0 0), linear-gradient(#000 0 0)',
    maskClip: 'content-box, border-box',
    maskComposite: 'exclude',
    ...extra,
  };
}

function WebRefraction() {
  return (
    <>
      <div
        style={ringMask(14, {
          backdropFilter: 'blur(0.8px) brightness(1.32) saturate(1.7) contrast(1.16)',
          WebkitBackdropFilter: 'blur(0.8px) brightness(1.32) saturate(1.7) contrast(1.16)',
        })}
      />
      <div
        style={ringMask(7, {
          backdropFilter: 'blur(0.4px) brightness(1.12) saturate(1.35) hue-rotate(10deg)',
          WebkitBackdropFilter: 'blur(0.4px) brightness(1.12) saturate(1.35) hue-rotate(10deg)',
        })}
      />
      <div
        style={ringMask(1.6, {
          background:
            'conic-gradient(from 210deg, rgba(255,255,255,0.95) 0%, rgba(170,225,255,0.75) 18%, rgba(255,210,230,0.4) 38%, rgba(255,255,255,0.12) 55%, rgba(190,235,255,0.55) 78%, rgba(255,255,255,0.92) 100%)',
        })}
      />
      <div
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          borderRadius: RADIUS,
          pointerEvents: 'none',
          background:
            'linear-gradient(165deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.12) 16%, transparent 38%)',
          mixBlendMode: 'screen',
          opacity: 0.85,
        }}
      />
    </>
  );
}

export function LiquidGlassPanel({
  children,
  padded = true,
  style,
  contentStyle,
}: LiquidGlassPanelProps) {
  return (
    <View style={[styles.outer, isWeb && styles.outerWeb, style]}>
      <View style={styles.inner}>
        <BlurView intensity={18} tint="extraLight" style={StyleSheet.absoluteFill} />
        {isWeb ? (
          <WebRefraction />
        ) : (
          <>
            <LinearGradient
              colors={['rgba(255,255,255,0.55)', 'rgba(255,255,255,0.08)', 'transparent']}
              start={{ x: 0.15, y: 0 }}
              end={{ x: 0.8, y: 0.55 }}
              pointerEvents="none"
              style={styles.sheen}
            />
            <View pointerEvents="none" style={styles.nativeRim} />
          </>
        )}
        <View style={[padded && styles.content, contentStyle]}>{children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderRadius: RADIUS,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    shadowColor: 'rgba(40, 70, 100, 0.18)',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 1,
    shadowRadius: 32,
    elevation: 8,
  },
  outerWeb: {
    boxShadow:
      '0 18px 40px rgba(40, 70, 100, 0.14), inset 0 1px 0 rgba(255,255,255,0.55), inset 0 -1px 0 rgba(120,170,210,0.18)',
  } as object,
  inner: {
    borderRadius: RADIUS,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  sheen: {
    ...StyleSheet.absoluteFill,
  },
  nativeRim: {
    ...StyleSheet.absoluteFill,
    borderRadius: RADIUS,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  content: {
    padding: spacing.lg,
  },
});
