import { fonts, radius, spacing, typography } from '@/src/constants/design';

/**
 * Style-guide palette — petal, rose, bloom, ink.
 * #FFE9F0  #E94B69  #F8B2D8  #2F2F2F
 */
export const glassPalette = {
  petal: '#FFE9F0',
  rose: '#E94B69',
  bloom: '#F8B2D8',
  ink: '#2F2F2F',
  inkSoft: 'rgba(47, 47, 47, 0.72)',
  white: '#FFFFFF',
  dawn: '#FFE9F0',
  peach: '#F8B2D8',
  apricot: '#F8B2D8',
  amber: '#E94B69',
  gold: '#E94B69',
  coral: '#E94B69',
  blush: '#F8B2D8',
  foam: '#FFE9F0',
  sky: '#FFE9F0',
  skyDeep: '#F8B2D8',
  aqua: '#F8B2D8',
  tide: '#E94B69',
  deep: '#2F2F2F',
  ocean: '#2F2F2F',
  mist: 'rgba(255, 233, 240, 0.88)',
} as const;

export const glassFills = {
  light: 'rgba(255, 233, 240, 0.42)',
  frost: 'rgba(255, 255, 255, 0.22)',
  tinted: 'rgba(248, 178, 216, 0.38)',
  dark: 'rgba(47, 47, 47, 0.42)',
} as const;

export const glassBorders = {
  light: 'rgba(255, 233, 240, 0.72)',
  frost: 'rgba(255, 255, 255, 0.42)',
  tinted: 'rgba(248, 178, 216, 0.55)',
  dark: 'rgba(255, 233, 240, 0.28)',
} as const;

export const glassSheen = {
  light: ['rgba(255, 233, 240, 0.55)', 'rgba(248, 178, 216, 0.08)', 'transparent'] as const,
  dark: ['rgba(248, 178, 216, 0.22)', 'rgba(255, 255, 255, 0.04)', 'transparent'] as const,
};

/** Rose → bloom, or rose → bloom → petal. Ink stays on type and CTAs. */
export const sunriseDiagonal = {
  colors: ['#E94B69', '#F8B2D8', '#FFE9F0'] as const,
  locations: [0, 0.5, 1] as const,
  css: 'linear-gradient(135deg, #E94B69 0%, #F8B2D8 50%, #FFE9F0 100%)',
} as const;

export const glassGradients = {
  roseBloom: ['#E94B69', '#F8B2D8'] as const,
  roseBloomPetal: ['#E94B69', '#F8B2D8', '#FFE9F0'] as const,
  sunrise: ['#E94B69', '#F8B2D8', '#FFE9F0'] as const,
  bloom: ['#E94B69', '#F8B2D8'] as const,
  dusk: ['#E94B69', '#F8B2D8', '#FFE9F0'] as const,
  tide: ['#E94B69', '#F8B2D8'] as const,
  goldOrb: ['#E94B69', '#F8B2D8', '#FFE9F0'] as const,
} as const;

export const glassShadows = {
  panel: {
    shadowColor: 'rgba(233, 75, 105, 0.28)',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 1,
    shadowRadius: 36,
    elevation: 10,
  },
  float: {
    shadowColor: 'rgba(47, 47, 47, 0.36)',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 1,
    shadowRadius: 28,
    elevation: 8,
  },
} as const;

export const glassRadius = {
  panel: 32,
  control: 999,
  media: 22,
} as const;

export { fonts, radius, spacing, typography };
