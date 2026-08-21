import { Canvas, Fill, Shader, Skia } from '@shopify/react-native-skia';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  BLURRED_INPUT_SKSL,
  LIQUID_GLASS_SKSL,
  SUNRISE_SKSL,
} from '@/src/components/ui/glass-card/shaders';
import {
  glassCardDefaults,
  spacing,
  type GlassCardProps,
} from '@/src/components/ui/glass-card/types';

function makeEffect(source: string, label: string) {
  const effect = Skia.RuntimeEffect.Make(source);
  if (!effect) {
    console.warn(`[GlassCard] Failed to compile ${label} shader`);
  }
  return effect;
}

function LiquidGlassFill({
  width,
  height,
  cornerRadius,
  blurAmount,
}: {
  width: number;
  height: number;
  cornerRadius: number;
  blurAmount: number;
}) {
  const liquidEffect = useMemo(() => makeEffect(LIQUID_GLASS_SKSL, 'liquid-glass'), []);
  const sunriseEffect = useMemo(() => makeEffect(SUNRISE_SKSL, 'sunrise'), []);
  const blurEffect = useMemo(() => makeEffect(BLURRED_INPUT_SKSL, 'blurred-input'), []);
  const size = [width, height];

  if (!liquidEffect || !sunriseEffect) {
    return <Fill color="#D9EEF8" />;
  }

  const blurred = blurEffect ? (
    <Shader source={blurEffect} uniforms={{ blurStrength: Math.max(blurAmount, 1) }}>
      <Shader source={sunriseEffect} uniforms={{ size }} />
    </Shader>
  ) : (
    <Shader source={sunriseEffect} uniforms={{ size }} />
  );

  return (
    <Fill>
      <Shader source={liquidEffect} uniforms={{ size, radius: cornerRadius }}>
        <Shader source={sunriseEffect} uniforms={{ size }} />
        {blurred}
      </Shader>
    </Fill>
  );
}

export function GlassCard({
  children,
  cornerRadius = glassCardDefaults.cornerRadius,
  blurAmount = glassCardDefaults.blurAmount,
  style,
  contentStyle,
}: GlassCardProps) {
  const [layout, setLayout] = useState({ width: 0, height: 0 });
  const ready = layout.width > 1 && layout.height > 1;

  return (
    <View
      style={[styles.wrap, { borderRadius: cornerRadius }, style]}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        setLayout({ width, height });
      }}
    >
      {ready ? (
        <Canvas
          opaque={false}
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'transparent',
            pointerEvents: 'none',
          }}
        >
          <LiquidGlassFill
            width={layout.width}
            height={layout.height}
            cornerRadius={cornerRadius}
            blurAmount={blurAmount}
          />
        </Canvas>
      ) : null}
      <View style={[styles.content, contentStyle]}>{children}</View>
    </View>
  );
}

export default GlassCard;

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
    minHeight: 120,
    backgroundColor: 'transparent',
  },
  content: {
    padding: spacing.lg,
    zIndex: 1,
  },
});
