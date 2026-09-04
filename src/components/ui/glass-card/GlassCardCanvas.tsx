import { Canvas, Fill, Shader, Skia } from '@shopify/react-native-skia';
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View, useWindowDimensions, type View as RNView } from 'react-native';

import { useGlassBackdropSpace } from '@/src/components/ui/glass-card/backdrop-space';
import { LIQUID_GLASS_SKSL } from '@/src/components/ui/glass-card/shaders';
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

type Space = {
  width: number;
  height: number;
  originX: number;
  originY: number;
  backdropW: number;
  backdropH: number;
};

function LiquidGlassFill({
  space,
  cornerRadius,
  tint,
  frostAmount,
}: {
  space: Space;
  cornerRadius: number;
  tint: number[];
  frostAmount: number;
}) {
  const liquidEffect = useMemo(() => makeEffect(LIQUID_GLASS_SKSL, 'liquid-glass'), []);

  if (!liquidEffect) {
    return <Fill color="#D9EEF8" />;
  }

  return (
    <Fill>
      <Shader
        source={liquidEffect}
        uniforms={{
          size: [space.width, space.height],
          origin: [space.originX, space.originY],
          backdropSize: [space.backdropW, space.backdropH],
          radius: cornerRadius,
          tint,
          frostAmount,
        }}
      />
    </Fill>
  );
}

export function LiquidGlassSurface({
  children,
  cornerRadius = glassCardDefaults.cornerRadius,
  style,
  contentStyle,
  tint = [1, 1, 1, 0.07],
  frostAmount = 0.85,
}: GlassCardProps & { tint?: number[]; frostAmount?: number }) {
  const wrapRef = useRef<RNView>(null);
  const { width: winW, height: winH } = useWindowDimensions();
  const { scrollTick, frame } = useGlassBackdropSpace();
  const [space, setSpace] = useState<Space | null>(null);

  const measure = useCallback(() => {
    wrapRef.current?.measureInWindow((x, y, width, height) => {
      if (width < 2 || height < 2) return;
      const bx = frame?.x ?? 0;
      const by = frame?.y ?? 0;
      setSpace({
        width,
        height,
        originX: x - bx,
        originY: y - by,
        backdropW: frame?.width ?? winW,
        backdropH: frame?.height ?? winH,
      });
    });
  }, [frame, winH, winW]);

  useLayoutEffect(() => {
    measure();
  }, [measure, scrollTick]);

  return (
    <View
      ref={wrapRef}
      collapsable={false}
      style={[styles.wrap, { borderRadius: cornerRadius }, style]}
      onLayout={measure}
    >
      {space ? (
        <Canvas opaque={false} style={styles.canvas}>
          <LiquidGlassFill
            space={space}
            cornerRadius={cornerRadius}
            tint={tint}
            frostAmount={frostAmount}
          />
        </Canvas>
      ) : null}
      <View style={[styles.content, contentStyle]}>{children}</View>
    </View>
  );
}

export function GlassCard({
  children,
  cornerRadius,
  style,
  contentStyle,
}: GlassCardProps) {
  return (
    <LiquidGlassSurface
      cornerRadius={cornerRadius}
      style={style}
      contentStyle={contentStyle}
      tint={[1, 1, 1, 0.04]}
      frostAmount={0.55}
    >
      {children}
    </LiquidGlassSurface>
  );
}

export default GlassCard;

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
    minHeight: 120,
    backgroundColor: 'transparent',
  },
  canvas: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
    pointerEvents: 'none',
  },
  content: {
    padding: spacing.lg,
    zIndex: 1,
  },
});
