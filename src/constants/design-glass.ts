import { fonts, radius, spacing, typography } from '@/src/constants/design';

/** Luminous glass language — light as material, not flat fills. */
export const glassPalette = {
  dawn: '#FFF7F1',
  peach: '#FFD4B8',
  apricot: '#F6B48A',
  amber: '#F08A4B',
  gold: '#E8883A',
  coral: '#E07A6A',
  blush: '#F4C4CC',
  rose: '#E8A8B8',
  foam: '#E4F3F7',
  sky: '#D9EEF8',
  skyDeep: '#BFDFF2',
  aqua: '#6EBFD4',
  tide: '#1F7A96',
  deep: '#0C3344',
  ocean: '#143C52',
  ink: '#3A2C26',
  inkSoft: 'rgba(58, 44, 38, 0.72)',
  mist: 'rgba(255, 247, 241, 0.88)',
  white: '#FFFFFF',
} as const;

export const glassFills = {
  light: 'rgba(255, 255, 255, 0.34)',
  frost: 'rgba(255, 255, 255, 0.18)',
  tinted: 'rgba(255, 214, 196, 0.28)',
  dark: 'rgba(10, 32, 46, 0.28)',
} as const;

export const glassBorders = {
  light: 'rgba(255, 255, 255, 0.62)',
  frost: 'rgba(255, 255, 255, 0.38)',
  tinted: 'rgba(255, 236, 224, 0.5)',
  dark: 'rgba(255, 255, 255, 0.28)',
} as const;

export const glassSheen = {
  light: ['rgba(255, 255, 255, 0.42)', 'rgba(255, 255, 255, 0.04)', 'transparent'] as const,
  dark: ['rgba(255, 255, 255, 0.22)', 'rgba(255, 255, 255, 0.04)', 'transparent'] as const,
};

/** Yellow (top-left) → blush → reddish orange (bottom-right). */
export const sunriseDiagonal = {
  colors: ['#FFF6C2', '#FFE89A', '#FFD070', '#FFB89A', '#FF9A88', '#FF8248', '#FF6B36', '#F25C28'] as const,
  locations: [0, 0.14, 0.28, 0.42, 0.56, 0.7, 0.84, 1] as const,
  css: 'linear-gradient(135deg, #FFF6C2 0%, #FFE89A 14%, #FFD070 28%, #FFB89A 42%, #FF9A88 56%, #FF8248 70%, #FF6B36 84%, #F25C28 100%)',
} as const;

export const glassGradients = {
  sunrise: sunriseDiagonal.colors,
  bloom: ['#FFF5F8', '#F6D0D8', '#E8A8B8'] as const,
  dusk: ['#F6B48A', '#E07A6A', '#C45C4A'] as const,
  tide: ['#0C3344', '#1F7A96', '#6EBFD4'] as const,
  goldOrb: ['#FFE7C8', '#F08A4B', '#E07A6A'] as const,
} as const;

export const glassShadows = {
  panel: {
    shadowColor: 'rgba(80, 42, 24, 0.28)',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 1,
    shadowRadius: 36,
    elevation: 10,
  },
  float: {
    shadowColor: 'rgba(20, 40, 56, 0.32)',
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
