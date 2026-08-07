export const fonts = {
  logo: 'AkayaKanadaka',
  body: 'KoHo_400Regular',
} as const;

export const colors = {
  background: '#FAF8F5',
  surface: '#FFFFFF',
  surfaceMuted: '#F3F0EB',
  text: '#3D3832',
  textMuted: '#7A736A',
  textLight: '#A09890',
  /** Welcome screen CTA — warm sand, calming but distinct */
  cta: '#CDAE94',
  ctaText: '#FFFFFF',
  accent: '#6B9B8A',
  accentLight: '#E8F2EE',
  accentDark: '#4A7A6A',
  warm: '#C4A882',
  warmLight: '#F5EDE3',
  border: '#E8E4DE',
  shadow: 'rgba(61, 56, 50, 0.08)',
  errorSurface: '#FDEDED',
  errorBorder: '#F5C2C2',
  errorText: '#9B3A3A',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
} as const;

export const typography = {
  hero: { fontSize: 28, fontWeight: '600' as const, lineHeight: 36 },
  title: { fontSize: 22, fontWeight: '600' as const, lineHeight: 28 },
  subtitle: { fontSize: 18, fontWeight: '500' as const, lineHeight: 24 },
  body: { fontSize: 16, fontWeight: '400' as const, lineHeight: 24 },
  bodySmall: { fontSize: 14, fontWeight: '400' as const, lineHeight: 20 },
  caption: { fontSize: 12, fontWeight: '400' as const, lineHeight: 16 },
} as const;

export const motion = {
  softAlertDuration: 300,
  slideDistance: 20,
} as const;
