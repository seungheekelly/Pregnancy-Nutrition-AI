import { useLayoutEffect, type CSSProperties } from 'react';
import { StyleSheet, View } from 'react-native';

import type { GlassCardProps } from '@/src/components/ui/glass-card/types';
import { glassCardDefaults, spacing } from '@/src/components/ui/glass-card/types';

const FILTER_ID = 'liquidGlass';
const STYLE_ATTR = 'data-liquid-glass-style';

const LIQUID_GLASS_CSS = `
.glass-card-liquid {
  backdrop-filter: blur(var(--glass-blur, 12px)) saturate(1.55);
  -webkit-backdrop-filter: blur(var(--glass-blur, 12px)) saturate(1.55);
}
@supports (backdrop-filter: url(#${FILTER_ID})) {
  .glass-card-liquid {
    backdrop-filter: blur(2px) saturate(1.45) url(#${FILTER_ID});
    -webkit-backdrop-filter: blur(2px) saturate(1.45) url(#${FILTER_ID});
  }
}
`;

function installLiquidGlassOnce() {
  if (typeof document === 'undefined') return;

  if (!document.getElementById(FILTER_ID)) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.style.cssText =
      'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    svg.innerHTML = `
      <defs>
        <filter id="${FILTER_ID}" x="-20%" y="-20%" width="140%" height="140%" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.008 0.008" numOctaves="2" seed="4" result="noise" />
          <feGaussianBlur in="noise" stdDeviation="2" result="blurred" />
          <feDisplacementMap in="SourceGraphic" in2="blurred" scale="36" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    `;
    document.body.appendChild(svg);
  }

  if (!document.querySelector(`style[${STYLE_ATTR}]`)) {
    const style = document.createElement('style');
    style.setAttribute(STYLE_ATTR, '');
    style.textContent = LIQUID_GLASS_CSS;
    document.head.appendChild(style);
  }
}

function ringMask(radius: number, thickness: number, extra?: CSSProperties): CSSProperties {
  return {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: radius,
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

export function GlassCard({
  children,
  cornerRadius = glassCardDefaults.cornerRadius,
  blurAmount = glassCardDefaults.blurAmount,
  style,
  contentStyle,
}: GlassCardProps) {
  useLayoutEffect(() => {
    installLiquidGlassOnce();
  }, []);

  const extra = StyleSheet.flatten(style) ?? {};

  return (
    <div
      className="glass-card-liquid"
      style={{
        position: 'relative',
        overflow: 'hidden',
        minHeight: extra.minHeight ?? 120,
        borderRadius: extra.borderRadius ?? cornerRadius,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        border: '1px solid rgba(255, 255, 255, 0.55)',
        boxShadow:
          'inset 0 1px 0 rgba(255,255,255,0.72), 0 18px 40px rgba(40, 70, 100, 0.12)',
        ['--glass-blur' as string]: `${blurAmount}px`,
      }}
    >
      <div
        style={ringMask(cornerRadius, 14, {
          backdropFilter: 'blur(0.8px) brightness(1.28) saturate(1.55) contrast(1.12)',
          WebkitBackdropFilter: 'blur(0.8px) brightness(1.28) saturate(1.55) contrast(1.12)',
        })}
      />
      <div
        style={ringMask(cornerRadius, 1.6, {
          background:
            'conic-gradient(from 210deg, rgba(255,255,255,0.95) 0%, rgba(170,225,255,0.7) 18%, rgba(255,210,230,0.35) 40%, rgba(255,255,255,0.12) 58%, rgba(190,235,255,0.5) 78%, rgba(255,255,255,0.9) 100%)',
        })}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: cornerRadius,
          pointerEvents: 'none',
          background:
            'linear-gradient(165deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.08) 18%, transparent 42%)',
        }}
      />
      <View style={[{ padding: spacing.lg, zIndex: 1 }, contentStyle]}>{children}</View>
    </div>
  );
}

export default GlassCard;
export type { GlassCardProps };
