export const fonts = {
  logo: 'AkayaKanadaka',
  body: 'Lato_400Regular',
  bodyBold: 'Lato_700Bold',
  /** Standalone numbers & subheaders */
  display: 'Huninn_400Regular',
} as const;

/** Core brand palette — earthy, calm, nurturing */
export const palette = {
  cream: '#FDFBF8',
  creamWarm: '#FBF6F2',
  blush: '#F4D8E1',
  sand: '#C7A78E',
  taupe: '#957A67',
  espresso: '#59463D',
} as const;

export const colors = {
  background: palette.cream,
  backgroundWarm: palette.creamWarm,
  surface: '#FFFFFF',
  surfaceMuted: 'rgba(244, 216, 225, 0.35)',
  surfaceBlush: palette.blush,
  surfaceWarm: '#F5EBE4',
  text: palette.espresso,
  textMuted: '#7A6558',
  textLight: '#A89282',
  /** Primary brand — warm taupe */
  accent: palette.taupe,
  accentLight: palette.blush,
  accentDark: palette.espresso,
  warm: palette.sand,
  warmLight: '#F5E8DC',
  /** Dark pill CTAs (reference-style) */
  cta: palette.espresso,
  ctaText: '#FFFFFF',
  ctaSoft: palette.sand,
  border: 'rgba(149, 122, 103, 0.16)',
  borderLight: 'rgba(244, 216, 225, 0.65)',
  shadow: 'rgba(89, 70, 61, 0.12)',
  glass: 'rgba(255, 255, 255, 0.78)',
  glassBorder: 'rgba(255, 255, 255, 0.55)',
  errorSurface: '#FCF0F0',
  errorBorder: '#E8C4C4',
  errorText: '#8B4545',
  heart: '#E2342A',
  plus: palette.espresso,
  /** Bottom tab bar */
  tabBar: '#FFFFFF',
  tabActive: '#E8883A',
  tabInactive: '#C5C0BA',
  tabScan: '#1A1A1A',
} as const;

export const gradients = {
  /** Page background — cream into soft blush (pink settles toward bottom) */
  screen: [palette.cream, '#FAF3EF', palette.blush] as const,
  /** Home / dashboard — soft blush from the top fading to cream */
  screenTop: [palette.blush, '#FAF3EF', palette.cream] as const,
  /** Hero cards & daily banner */
  hero: ['#F8E4EB', '#F0DDD4', '#E8D5CC'] as const,
  /** Warm tinted panels */
  warm: [palette.creamWarm, '#F8EDE8'] as const,
  /** Dark accent surfaces */
  dark: [palette.espresso, '#6B5548'] as const,
} as const;

export const shadows = {
  soft: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 24,
    elevation: 4,
  },
  card: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 3,
  },
  float: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 1,
    shadowRadius: 32,
    elevation: 8,
  },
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
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
  full: 999,
} as const;

export const typography = {
  hero: { fontSize: 30, fontWeight: '700' as const, lineHeight: 38, letterSpacing: -0.6, fontFamily: fonts.bodyBold },
  title: { fontSize: 22, fontWeight: '700' as const, lineHeight: 28, letterSpacing: -0.3, fontFamily: fonts.bodyBold },
  subtitle: { fontSize: 18, fontWeight: '400' as const, lineHeight: 26, fontFamily: fonts.display },
  display: { fontSize: 36, fontWeight: '400' as const, lineHeight: 40, letterSpacing: -0.8, fontFamily: fonts.display },
  displayMd: { fontSize: 24, fontWeight: '400' as const, lineHeight: 28, letterSpacing: -0.4, fontFamily: fonts.display },
  displaySm: { fontSize: 15, fontWeight: '400' as const, lineHeight: 18, letterSpacing: -0.2, fontFamily: fonts.display },
  body: { fontSize: 16, fontWeight: '400' as const, lineHeight: 24, fontFamily: fonts.body },
  bodySmall: { fontSize: 14, fontWeight: '400' as const, lineHeight: 21, fontFamily: fonts.body },
  caption: { fontSize: 12, fontWeight: '400' as const, lineHeight: 16, fontFamily: fonts.body },
  /** Pills, badges, and chip labels */
  label: { fontSize: 12, fontWeight: '400' as const, lineHeight: 16, letterSpacing: 0.2, fontFamily: fonts.display },
  labelMd: { fontSize: 14, fontWeight: '400' as const, lineHeight: 18, letterSpacing: 0.1, fontFamily: fonts.display },
  labelCaps: {
    fontSize: 12,
    fontWeight: '400' as const,
    lineHeight: 16,
    letterSpacing: 0.8,
    textTransform: 'uppercase' as const,
    fontFamily: fonts.display,
  },
} as const;

export const motion = {
  softAlertDuration: 300,
  slideDistance: 20,
} as const;

/** Layout constants shared across screens */
export const layout = {
  /** Web preview status bar height (time, signal, wifi, battery) */
  statusBarHeight: 44,
  /** Extra padding beyond OS safe area at the top (camera island, etc.) */
  safeAreaExtra: 10,
  /** Extra top breathing room below the safe area (notch / Dynamic Island) */
  topInsetExtra: 18,
  /** Extra padding beyond OS safe area at the bottom (home indicator) */
  bottomInsetExtra: 10,
  /** Lift the floating tab bar slightly above the bottom safe area */
  tabBarLift: 12,
  /** Scroll/content clearance so items aren't hidden under the docked tab bar */
  floatingTabBarClearance: 80,
} as const;
