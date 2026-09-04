import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { NativeLiquidGlass, type GlassTone } from '@/src/components/ui/native-liquid-glass';
import { glassBorders, glassFills, glassRadius, glassShadows, glassSheen, spacing } from '@/src/constants/design-glass';

export type { GlassTone };

interface GlassPanelProps {
  children?: React.ReactNode;
  tone?: GlassTone;
  intensity?: number;
  padded?: boolean;
  showRim?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
}

const TINT = {
  light: 'light',
  frost: 'extraLight',
  tinted: 'light',
  dark: 'dark',
} as const satisfies Record<GlassTone, 'light' | 'dark' | 'extraLight'>;

const webGlass =
  Platform.OS === 'web'
    ? ({
        light: {
          boxShadow:
            'inset 0 0 0 0.5px rgba(255,255,255,0.28), 0 18px 40px rgba(80,42,24,0.16)',
        },
        frost: {
          boxShadow:
            'inset 0 0 0 0.5px rgba(255,255,255,0.2), 0 16px 36px rgba(80,42,24,0.14)',
        },
        tinted: {
          boxShadow: '0 18px 40px rgba(80,42,24,0.16)',
        },
        dark: {
          boxShadow:
            'inset 0 0 0 0.5px rgba(255,255,255,0.12), 0 18px 36px rgba(8,24,36,0.28)',
        },
      } as const)
    : null;

export function GlassPanel({
  children,
  tone = 'light',
  intensity,
  padded = true,
  showRim = false,
  style,
  contentStyle,
}: GlassPanelProps) {
  if (Platform.OS !== 'web') {
    return (
      <NativeLiquidGlass
        tone={tone}
        padded={padded}
        showRim={showRim}
        style={style}
        contentStyle={contentStyle}
      >
        {children}
      </NativeLiquidGlass>
    );
  }

  const blurIntensity = intensity ?? (tone === 'dark' ? 55 : 38);

  return (
    <View style={[styles.base, toneStyles[tone], webGlass?.[tone], style]}>
      <BlurView intensity={blurIntensity} tint={TINT[tone]} style={StyleSheet.absoluteFill} />
      <LinearGradient
        colors={[...(tone === 'dark' ? glassSheen.dark : glassSheen.light)]}
        start={{ x: 0.15, y: 0 }}
        end={{ x: 0.85, y: 1 }}
        pointerEvents="none"
        style={styles.sheen}
      />
      <View style={[padded && styles.content, contentStyle]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: glassRadius.panel,
    overflow: 'hidden',
    borderWidth: 1,
    ...glassShadows.panel,
  },
  sheen: {
    ...StyleSheet.absoluteFill,
  },
  content: {
    padding: spacing.lg,
  },
});

const toneStyles = StyleSheet.create({
  light: {
    backgroundColor: glassFills.light,
    borderColor: glassBorders.light,
  },
  frost: {
    backgroundColor: glassFills.frost,
    borderColor: glassBorders.frost,
  },
  tinted: {
    backgroundColor: glassFills.tinted,
    borderColor: glassBorders.tinted,
  },
  dark: {
    backgroundColor: glassFills.dark,
    borderColor: glassBorders.dark,
    ...glassShadows.float,
  },
});
