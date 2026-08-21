import { glassPalette, glassRadius, spacing } from '@/src/constants/design-glass';
import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

export type GlassCardProps = {
  children?: ReactNode;
  /** Rounded-rect corner radius. */
  cornerRadius?: number;
  /** Backdrop Gaussian blur radius. */
  blurAmount?: number;
  /** DisplacementMap scale — how far edge pixels bend. */
  displacementStrength?: number;
  /** Red/blue channel offset in px at the rim (native RuntimeShader). */
  chromaticAberration?: number;
  /** Skia nodes drawn behind the glass, or `sunrise` for the style-guide wash. */
  backdrop?: ReactNode | 'sunrise';
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
};

export const glassCardDefaults = {
  cornerRadius: glassRadius.panel,
  blurAmount: 8,
  displacementStrength: 20,
  chromaticAberration: 1.5,
} as const;

export { spacing, glassPalette, glassRadius };
