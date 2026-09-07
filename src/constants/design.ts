export const fonts = {
  logo: 'AkayaKanadaka',
  body: 'Lato_400Regular',
  bodyBold: 'Lato_700Bold',
  /** Standalone numbers & subheaders */
  display: 'Huninn_400Regular',
} as const;

/**
 * Core brand palette — petal, bloom, rose, ink.
 * #FFE9F0  #F8B2D8  #E94B69  #2F2F2F
 */
export const palette = {
  petal: '#FFE9F0',
  bloom: '#F8B2D8',
  rose: '#E94B69',
  ink: '#2F2F2F',
  cream: '#FFFFFF',
  creamWarm: '#FFE9F0',
  blush: '#F8B2D8',
  sand: '#F8B2D8',
  taupe: '#E94B69',
  espresso: '#2F2F2F',
} as const;

export const colors = {
  background: '#FFFFFF',
  backgroundWarm: palette.petal,
  surface: '#FFFFFF',
  surfaceMuted: 'rgba(248, 178, 216, 0.28)',
  surfaceBlush: palette.bloom,
  surfaceWarm: palette.petal,
  text: palette.ink,
  textMuted: 'rgba(47, 47, 47, 0.56)',
  textLight: 'rgba(47, 47, 47, 0.38)',
  /** Emphasis, active states, gradient start */
  accent: palette.rose,
  accentLight: palette.petal,
  accentDark: palette.ink,
  warm: palette.bloom,
  warmLight: palette.petal,
  /** Ink pill CTAs */
  cta: palette.ink,
  ctaText: '#FFFFFF',
  ctaSoft: palette.bloom,
  border: 'rgba(47, 47, 47, 0.14)',
  borderLight: 'rgba(47, 47, 47, 0.08)',
  shadow: 'rgba(47, 47, 47, 0.12)',
  glass: 'rgba(255, 255, 255, 0.78)',
  glassBorder: 'rgba(255, 233, 240, 0.72)',
  errorSurface: '#FCF0F0',
  errorBorder: '#E8C4C4',
  errorText: '#8B4545',
  signOut: '#C93A2B',
  heart: palette.rose,
  toggleOn: palette.rose,
  toggleTrackOn: palette.bloom,
  plus: palette.ink,
  tabBar: '#FFFFFF',
  tabActive: palette.rose,
  tabInactive: 'rgba(47, 47, 47, 0.38)',
  tabScan: palette.ink,
} as const;

export const gradients = {
  screen: ['#FFFFFF', '#FFFFFF', palette.petal] as const,
  screenTop: [palette.petal, '#FFFFFF', '#FFFFFF'] as const,
  hero: [palette.rose, palette.bloom, palette.petal] as const,
  warm: [palette.petal, palette.bloom] as const,
  dark: [palette.ink, palette.rose] as const,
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

/** Style-guide one-line capsule: fully rounded, 48px tall. */
export const capsule = {
  borderRadius: radius.full,
  minHeight: 48,
  borderCurve: 'continuous',
} as const;

/** Style-guide card / panel box: 32px continuous corners. */
export const panel = {
  borderRadius: radius.xl,
  borderCurve: 'continuous',
} as const;

export const typography = {
  hero: { fontSize: 30, fontWeight: '700' as const, lineHeight: 38, letterSpacing: -0.6, fontFamily: fonts.bodyBold },
  title: { fontSize: 22, fontWeight: '700' as const, lineHeight: 28, letterSpacing: -0.3, fontFamily: fonts.bodyBold },
  subtitle: { fontSize: 16, fontWeight: '700' as const, lineHeight: 26, letterSpacing: -0.2, fontFamily: fonts.bodyBold },
  display: { fontSize: 36, fontWeight: '400' as const, lineHeight: 40, letterSpacing: -0.8, fontFamily: fonts.display },
  displayMd: { fontSize: 24, fontWeight: '400' as const, lineHeight: 28, letterSpacing: -0.4, fontFamily: fonts.display },
  displaySm: { fontSize: 15, fontWeight: '400' as const, lineHeight: 18, letterSpacing: -0.2, fontFamily: fonts.display },
  body: { fontSize: 16, fontWeight: '400' as const, lineHeight: 24, fontFamily: fonts.body },
  bodySmall: { fontSize: 14, fontWeight: '400' as const, lineHeight: 21, fontFamily: fonts.body },
  caption: { fontSize: 12, fontWeight: '400' as const, lineHeight: 16, fontFamily: fonts.body },
  /** Pills, badges, and chip labels */
  label: { fontSize: 12, fontWeight: '400' as const, lineHeight: 16, letterSpacing: 0.2, fontFamily: fonts.body },
  labelMd: { fontSize: 14, fontWeight: '400' as const, lineHeight: 18, letterSpacing: 0.1, fontFamily: fonts.body },
  labelCaps: {
    fontSize: 11,
    fontWeight: '500' as const,
    lineHeight: 16,
    letterSpacing: 1.4,
    textTransform: 'uppercase' as const,
    fontFamily: fonts.body,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '500' as const,
    lineHeight: 16,
    letterSpacing: 1.4,
    textTransform: 'uppercase' as const,
    fontFamily: fonts.body,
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
