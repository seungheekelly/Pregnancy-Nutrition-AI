import { NativeLiquidGlass } from '@/src/components/ui/native-liquid-glass';
import type { GlassCardProps } from '@/src/components/ui/glass-card/types';

export type { GlassCardProps };

export function LiquidGlassSurface({
  children,
  cornerRadius,
  style,
  contentStyle,
}: GlassCardProps) {
  return (
    <NativeLiquidGlass
      tone="light"
      cornerRadius={cornerRadius}
      style={style}
      contentStyle={contentStyle}
    >
      {children}
    </NativeLiquidGlass>
  );
}

export function GlassCard({
  children,
  cornerRadius,
  style,
  contentStyle,
}: GlassCardProps) {
  return (
    <NativeLiquidGlass
      tone="light"
      cornerRadius={cornerRadius}
      style={style}
      contentStyle={contentStyle}
    >
      {children}
    </NativeLiquidGlass>
  );
}

export default GlassCard;
