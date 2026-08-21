import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AmbientBackdrop } from '@/src/components/ui/AmbientBackdrop';
import { AppLogo } from '@/src/components/ui/AppLogo';
import { DisplayNumber } from '@/src/components/ui/DisplayNumber';
import { GlassCard } from '@/src/components/ui/GlassCard';
import { GlassPanel } from '@/src/components/ui/GlassPanel';
import { SunriseWash } from '@/src/components/ui/SunriseWash';
import { fonts, radius, spacing, typography } from '@/src/constants/design';
import {
  glassBorders,
  glassFills,
  glassGradients,
  glassPalette,
  glassRadius,
} from '@/src/constants/design-glass';
import { getScreenTopPadding } from '@/src/lib/layout-insets';

const GRADIENT_SWATCHES = [
  { name: 'Sunrise', colors: glassGradients.sunrise, usage: 'Oval orange glow dissolving into sky blue' },
  { name: 'Bloom', colors: glassGradients.bloom, usage: 'Nurture, check-ins, gentle alerts' },
  { name: 'Dusk', colors: glassGradients.dusk, usage: 'Hero stats, emphasis orbs' },
  { name: 'Tide', colors: glassGradients.tide, usage: 'Hydration, rest, dark glass' },
] as const;

const TONE_SWATCHES = [
  { tone: 'light' as const, label: 'Light', usage: 'Default cards on dawn' },
  { tone: 'frost' as const, label: 'Frost', usage: 'Secondary, quieter panels' },
  { tone: 'tinted' as const, label: 'Tinted', usage: 'Warm accent surfaces' },
  { tone: 'dark' as const, label: 'Dark', usage: 'On tide / photo backdrops' },
];

function SectionLabel({ children, light }: { children: string; light?: boolean }) {
  return (
    <Text style={[styles.sectionLabel, light && styles.sectionLabelLight]}>{children}</Text>
  );
}

function TickScale({
  count = 17,
  active = 8,
  color = 'rgba(58, 44, 38, 0.28)',
  activeColor = glassPalette.ink,
}: {
  count?: number;
  active?: number;
  color?: string;
  activeColor?: string;
}) {
  return (
    <View style={styles.ticks}>
      {Array.from({ length: count }, (_, i) => {
        const isActive = i === active;
        return (
          <View
            key={i}
            style={[
              styles.tick,
              {
                height: isActive ? 16 : 9,
                backgroundColor: isActive ? activeColor : color,
                width: isActive ? 2 : 1.25,
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const DOT_MAP: Record<string, number[][]> = {
  '0': [
    [0, 1, 1, 1, 0],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
  ],
  '1': [
    [0, 0, 1, 0, 0],
    [0, 1, 1, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 1, 1, 1, 0],
  ],
  '2': [
    [0, 1, 1, 1, 0],
    [1, 0, 0, 0, 1],
    [0, 0, 0, 0, 1],
    [0, 0, 1, 1, 0],
    [0, 1, 0, 0, 0],
    [1, 0, 0, 0, 0],
    [1, 1, 1, 1, 1],
  ],
  '3': [
    [0, 1, 1, 1, 0],
    [1, 0, 0, 0, 1],
    [0, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
    [0, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
  ],
  '4': [
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [1, 1, 1, 1, 1],
    [0, 0, 0, 0, 1],
    [0, 0, 0, 0, 1],
    [0, 0, 0, 0, 1],
  ],
  '5': [
    [1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0],
    [1, 1, 1, 1, 0],
    [0, 0, 0, 0, 1],
    [0, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
  ],
};

function DottedDigit({ value, color }: { value: string; color: string }) {
  const map = DOT_MAP[value] ?? DOT_MAP['0'];
  return (
    <View style={styles.digit}>
      {map.map((row, y) => (
        <View key={y} style={styles.digitRow}>
          {row.map((on, x) => (
            <View
              key={x}
              style={[styles.dot, { backgroundColor: on ? color : 'transparent' }]}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

function DottedNumber({ value, color = glassPalette.ink }: { value: string; color?: string }) {
  return (
    <View style={styles.dottedRow}>
      {value.split('').map((char, i) => (
        <DottedDigit key={`${char}-${i}`} value={char} color={color} />
      ))}
    </View>
  );
}

function GlassControl({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.control}>
      <BlurView intensity={28} tint="light" style={StyleSheet.absoluteFill} />
      <View style={styles.controlInner}>{children}</View>
    </View>
  );
}

function SkipIcon({ flip }: { flip?: boolean }) {
  return (
    <View style={[styles.skipIcon, flip && styles.skipFlip]}>
      <View style={styles.skipTri} />
      <View style={styles.skipBar} />
    </View>
  );
}

export default function GlassStyleGuideScreen() {
  const insets = useSafeAreaInsets();
  const topPad = getScreenTopPadding(insets.top);

  return (
    <View style={styles.screen}>
      {Platform.OS !== 'web' ? <AmbientBackdrop /> : null}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: topPad, paddingBottom: insets.bottom + spacing.xxl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {Platform.OS === 'web' ? (
          <div
            aria-hidden
            style={{
              position: 'sticky',
              top: 0,
              height: '100vh',
              marginBottom: '-100vh',
              zIndex: 0,
              pointerEvents: 'none',
            }}
          >
            <AmbientBackdrop />
          </div>
        ) : null}
        <View style={styles.scrollForeground}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backWrap}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <GlassPanel tone="frost" padded={false} intensity={28} style={styles.backChip} contentStyle={styles.backChipInner}>
            <Text style={styles.backLabel}>Back</Text>
          </GlassPanel>
        </Pressable>

        <View style={styles.hero}>
          <SectionLabel>DESIGN SYSTEM</SectionLabel>
          <Text style={styles.heroTitle}>Glass & gradient</Text>
          <Text style={styles.heroSubtitle}>
            Light as material. Frosted panels over luminous color. A calmer, more modern Mothered.
          </Text>
        </View>

        <View style={styles.section}>
          <SectionLabel>PRINCIPLES</SectionLabel>
          <GlassPanel tone="light">
            <View style={styles.principleList}>
              <Text style={styles.principle}>Color lives in the atmosphere, not in boxes.</Text>
              <View style={styles.hairline} />
              <Text style={styles.principle}>Glass reveals the gradient. It never fights it.</Text>
              <View style={styles.hairline} />
              <Text style={styles.principle}>White hairlines, soft sheen, generous radius.</Text>
            </View>
          </GlassPanel>
        </View>

        <View style={styles.section}>
          <SectionLabel>GRADIENTS</SectionLabel>
          <Text style={styles.sectionTitle}>Atmospheric color</Text>
          <View style={styles.stack}>
            {GRADIENT_SWATCHES.map((swatch) => (
              <View key={swatch.name} style={styles.gradientBlock}>
                {swatch.name === 'Sunrise' ? (
                  <>
                    <View style={styles.gradientClip}>
                      <SunriseWash style={styles.gradientFill} />
                    </View>
                    <View style={styles.sunriseThumb}>
                      <SunriseWash style={StyleSheet.absoluteFill} />
                    </View>
                  </>
                ) : (
                  <View style={styles.gradientClip}>
                    <LinearGradient
                      colors={[...swatch.colors]}
                      locations={[0, 0.5, 1]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.gradientFill}
                    />
                  </View>
                )}
                <Text style={styles.swatchName}>{swatch.name}</Text>
                <Text style={styles.swatchUsage}>{swatch.usage}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <SectionLabel>LIQUID GLASS</SectionLabel>
          <Text style={styles.sectionTitle}>Clear panel · optical rim</Text>
          <GlassCard
            cornerRadius={32}
            blurAmount={10}
            style={styles.liquidCard}
            contentStyle={styles.liquidInner}
          >
            <Text style={styles.panelLabel}>Liquid glass</Text>
            <Text style={styles.panelUsage}>
              Backdrop blur, edge displacement, and a top-left sheen. The middle stays undistorted.
            </Text>
          </GlassCard>
        </View>

        <View style={styles.section}>
          <SectionLabel>GLASS PANELS</SectionLabel>
          <Text style={styles.sectionTitle}>Four tones</Text>
          <View style={styles.stack}>
            {TONE_SWATCHES.map((item) => (
              <GlassPanel key={item.tone} tone={item.tone}>
                <Text style={[styles.panelLabel, item.tone === 'dark' && styles.onDark]}>
                  {item.label}
                </Text>
                <Text style={[styles.panelUsage, item.tone === 'dark' && styles.onDarkMuted]}>
                  {item.usage}
                </Text>
              </GlassPanel>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <SectionLabel>HERO STAT</SectionLabel>
          <Text style={styles.sectionTitle}>Luminous number card</Text>
          <GlassPanel tone="frost" intensity={24} style={styles.statCard} contentStyle={styles.statInner}>
            <LinearGradient
              colors={['rgba(255, 214, 176, 0.0)', 'rgba(240, 138, 75, 0.38)', 'rgba(224, 122, 106, 0.22)']}
              start={{ x: 0.3, y: 0 }}
              end={{ x: 1, y: 1 }}
              pointerEvents="none"
              style={StyleSheet.absoluteFill}
            />
            <Text style={styles.statEyebrow}>Week of pregnancy</Text>
            <DottedNumber value="24" />
            <Text style={styles.statCaption}>Second trimester</Text>
            <TickScale />
          </GlassPanel>
        </View>

        <View style={styles.section}>
          <SectionLabel>LIQUID GLASS</SectionLabel>
          <Text style={styles.sectionTitle}>On tide</Text>
          <View style={styles.tideScene}>
            <AmbientBackdrop variant="tide" />
            <GlassPanel tone="dark" intensity={48} style={styles.mediaCard} contentStyle={styles.mediaInner}>
              <View style={styles.mediaRow}>
                <View style={styles.album}>
                  <LinearGradient
                    colors={[glassPalette.tide, glassPalette.aqua, glassPalette.foam]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  />
                </View>
                <View style={styles.mediaCopy}>
                  <Text style={styles.mediaTitle}>Sip slowly</Text>
                  <Text style={styles.mediaArtist}>Hydration</Text>
                </View>
              </View>
              <View style={styles.waveform}>
                {WAVE.map((h, i) => (
                  <View
                    key={i}
                    style={[
                      styles.waveBar,
                      { height: h, opacity: i < 14 ? 1 : 0.35 },
                    ]}
                  />
                ))}
              </View>
              <View style={styles.timeRow}>
                <Text style={styles.timeLabel}>1.2 L</Text>
                <Text style={styles.timeLabel}>2.3 L</Text>
              </View>
              <View style={styles.controls}>
                <GlassControl>
                  <SkipIcon flip />
                </GlassControl>
                <GlassControl>
                  <View style={styles.playTri} />
                </GlassControl>
                <GlassControl>
                  <SkipIcon />
                </GlassControl>
              </View>
            </GlassPanel>
          </View>
        </View>

        <View style={styles.section}>
          <SectionLabel>TYPOGRAPHY</SectionLabel>
          <Text style={styles.sectionTitle}>Same three fonts, more air</Text>
          <GlassPanel>
            <Text style={styles.fontName}>Akaya Kanadaka</Text>
            <Text style={styles.fontMeta}>Logo & wordmark only</Text>
            <AppLogo size={44} color={glassPalette.ink} style={styles.logoSample} />
            <View style={styles.hairline} />
            <Text style={styles.fontName}>Lato</Text>
            <Text style={styles.fontMeta}>UI copy, labels, buttons</Text>
            <Text style={styles.typeHero}>Your body knows what it needs</Text>
            <Text style={styles.typeBody}>
              Nutrition guidance that meets you where you are. No streaks, no guilt.
            </Text>
            <Text style={styles.typeCaption}>Not medical advice · Tap to learn more</Text>
            <View style={styles.hairline} />
            <Text style={styles.fontName}>Huninn</Text>
            <Text style={styles.fontMeta}>Subheaders & standalone numbers</Text>
            <Text style={styles.typeSubtitle}>Nutrients today</Text>
            <DisplayNumber value="1,842" variant="hero" color={glassPalette.ink} />
          </GlassPanel>
        </View>

        <View style={styles.section}>
          <SectionLabel>COMPONENTS</SectionLabel>
          <Text style={styles.sectionTitle}>Buttons on glass</Text>
          <GlassPanel style={styles.buttonCard}>
            <Pressable style={styles.ctaPrimary}>
              <Text style={styles.ctaPrimaryLabel}>Get started</Text>
            </Pressable>
            <GlassPanel tone="frost" padded={false} style={styles.ctaGlass} contentStyle={styles.ctaGlassInner}>
              <Text style={styles.ctaGlassLabel}>Continue</Text>
            </GlassPanel>
            <Pressable>
              <Text style={styles.ctaGhost}>Already have an account?</Text>
            </Pressable>
          </GlassPanel>
        </View>

        <View style={styles.section}>
          <SectionLabel>COMPOSITION</SectionLabel>
          <Text style={styles.sectionTitle}>Welcome</Text>
          <GlassPanel tone="light" style={styles.welcomeCard}>
            <Text style={styles.welcomeKicker}>Welcome to</Text>
            <AppLogo size={40} color={glassPalette.ink} />
            <Text style={styles.welcomeBody}>
              Personalized nutrition that adapts to your pregnancy.
            </Text>
            <Pressable style={styles.ctaPrimary}>
              <Text style={styles.ctaPrimaryLabel}>Start your journey</Text>
            </Pressable>
          </GlassPanel>
        </View>

        <View style={styles.section}>
          <SectionLabel>SHAPE</SectionLabel>
          <GlassPanel>
            <Text style={styles.metricLabel}>Radius</Text>
            <Text style={styles.metricValue}>
              panel {glassRadius.panel} · media {glassRadius.media} · pill {glassRadius.control}
            </Text>
            <View style={styles.radiusRow}>
              <View style={[styles.radiusSample, { borderRadius: radius.md }]} />
              <View style={[styles.radiusSample, { borderRadius: glassRadius.media }]} />
              <View style={[styles.radiusSample, { borderRadius: glassRadius.panel }]} />
              <View style={[styles.radiusSample, { borderRadius: glassRadius.control, width: 72 }]} />
            </View>
            <View style={styles.hairline} />
            <Text style={styles.metricLabel}>Spacing</Text>
            <Text style={styles.metricValue}>
              xs {spacing.xs} · sm {spacing.sm} · md {spacing.md} · lg {spacing.lg} · xl {spacing.xl}
            </Text>
          </GlassPanel>
        </View>

        <View style={styles.footer}>
          <AppLogo size={26} color={glassPalette.inkSoft} />
          <Text style={styles.footerText}>Mothered · Glass language v1</Text>
        </View>
        </View>
      </ScrollView>
    </View>
  );
}

const WAVE = [8, 14, 22, 18, 28, 16, 24, 32, 20, 26, 14, 30, 18, 22, 12, 20, 16, 10, 18, 14, 8, 12, 16, 10];

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: glassPalette.sky,
  },
  scroll: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  scrollContent: {
    paddingHorizontal: spacing.md,
  },
  scrollForeground: {
    position: 'relative',
    zIndex: 1,
  },
  backWrap: {
    alignSelf: 'flex-start',
    marginBottom: spacing.lg,
  },
  backChip: {
    borderRadius: glassRadius.control,
  },
  backChipInner: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 4,
  },
  backLabel: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: glassPalette.ink,
  },
  hero: {
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  heroTitle: {
    ...typography.hero,
    fontFamily: fonts.bodyBold,
    color: glassPalette.ink,
    letterSpacing: -0.8,
  },
  heroSubtitle: {
    ...typography.body,
    color: glassPalette.inkSoft,
    maxWidth: 300,
  },
  section: {
    marginBottom: spacing.xl,
    gap: spacing.sm,
  },
  sectionLabel: {
    fontFamily: fonts.body,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: glassPalette.inkSoft,
    fontWeight: '500',
  },
  sectionLabelLight: {
    color: 'rgba(255,255,255,0.7)',
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: 18,
    lineHeight: 24,
    color: glassPalette.ink,
    marginBottom: spacing.xs,
  },
  stack: {
    gap: spacing.sm,
  },
  principleList: {
    gap: spacing.md,
  },
  principle: {
    ...typography.body,
    color: glassPalette.ink,
  },
  hairline: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(58, 44, 38, 0.12)',
  },
  gradientBlock: {
    gap: 6,
  },
  gradientClip: {
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  gradientFill: {
    height: 64,
  },
  sunriseThumb: {
    height: 168,
    borderRadius: radius.lg,
    overflow: 'hidden',
    marginTop: 2,
  },
  liquidCard: {
    minHeight: 148,
  },
  liquidInner: {
    minHeight: 148,
    justifyContent: 'center',
    gap: 6,
  },
  swatchName: {
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: '500',
    color: glassPalette.ink,
  },
  swatchUsage: {
    ...typography.caption,
    color: glassPalette.inkSoft,
  },
  panelLabel: {
    fontFamily: fonts.body,
    fontSize: 16,
    fontWeight: '500',
    color: glassPalette.ink,
  },
  panelUsage: {
    ...typography.caption,
    color: glassPalette.inkSoft,
    marginTop: 4,
  },
  onDark: {
    color: glassPalette.white,
  },
  onDarkMuted: {
    color: 'rgba(255,255,255,0.72)',
  },
  statCard: {
    minHeight: 280,
  },
  statInner: {
    minHeight: 280,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xl,
  },
  statEyebrow: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: glassPalette.inkSoft,
  },
  statCaption: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: glassPalette.inkSoft,
  },
  dottedRow: {
    flexDirection: 'row',
    gap: 10,
    marginVertical: spacing.sm,
  },
  digit: {
    gap: 3,
  },
  digitRow: {
    flexDirection: 'row',
    gap: 3,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  ticks: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    width: '88%',
    marginTop: spacing.sm,
  },
  tick: {
    borderRadius: 1,
  },
  tideScene: {
    borderRadius: glassRadius.panel,
    overflow: 'hidden',
    minHeight: 340,
    padding: spacing.md,
    justifyContent: 'center',
  },
  mediaCard: {
    ...({ backgroundColor: glassFills.dark } as object),
  },
  mediaInner: {
    gap: spacing.md,
    paddingVertical: spacing.lg,
  },
  mediaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  album: {
    width: 64,
    height: 64,
    borderRadius: glassRadius.media,
    overflow: 'hidden',
  },
  mediaCopy: {
    flex: 1,
    gap: 2,
  },
  mediaTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 28,
    letterSpacing: -0.6,
    color: glassPalette.white,
  },
  mediaArtist: {
    fontFamily: fonts.body,
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
  },
  waveform: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 36,
    gap: 3,
  },
  waveBar: {
    flex: 1,
    backgroundColor: glassPalette.white,
    borderRadius: 2,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -spacing.sm,
  },
  timeLabel: {
    fontFamily: fonts.display,
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.lg,
    marginTop: spacing.xs,
  },
  control: {
    width: 52,
    height: 52,
    borderRadius: 26,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: glassBorders.dark,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  controlInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playTri: {
    width: 0,
    height: 0,
    marginLeft: 3,
    borderTopWidth: 7,
    borderBottomWidth: 7,
    borderLeftWidth: 12,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: glassPalette.white,
  },
  skipIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 1,
  },
  skipFlip: {
    transform: [{ scaleX: -1 }],
  },
  skipTri: {
    width: 0,
    height: 0,
    borderTopWidth: 6,
    borderBottomWidth: 6,
    borderLeftWidth: 9,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: glassPalette.white,
  },
  skipBar: {
    width: 2,
    height: 12,
    borderRadius: 1,
    backgroundColor: glassPalette.white,
  },
  fontName: {
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: '600',
    color: glassPalette.ink,
  },
  fontMeta: {
    ...typography.caption,
    color: glassPalette.inkSoft,
    marginBottom: spacing.sm,
  },
  logoSample: {
    marginBottom: spacing.sm,
  },
  typeHero: {
    ...typography.hero,
    color: glassPalette.ink,
    marginBottom: spacing.sm,
  },
  typeBody: {
    ...typography.body,
    color: glassPalette.ink,
    marginBottom: spacing.xs,
  },
  typeCaption: {
    ...typography.caption,
    color: glassPalette.inkSoft,
    marginBottom: spacing.md,
  },
  typeSubtitle: {
    ...typography.subtitle,
    color: glassPalette.ink,
    marginBottom: spacing.xs,
  },
  buttonCard: {
    gap: spacing.md,
  },
  ctaPrimary: {
    backgroundColor: glassPalette.ink,
    borderRadius: glassRadius.control,
    paddingVertical: spacing.sm + 4,
    alignItems: 'center',
  },
  ctaPrimaryLabel: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: glassPalette.white,
  },
  ctaGlass: {
    borderRadius: glassRadius.control,
  },
  ctaGlassInner: {
    paddingVertical: spacing.sm + 4,
    alignItems: 'center',
  },
  ctaGlassLabel: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: glassPalette.ink,
  },
  ctaGhost: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: glassPalette.inkSoft,
    textAlign: 'center',
  },
  welcomeCard: {
    gap: spacing.sm,
  },
  welcomeKicker: {
    fontFamily: fonts.body,
    fontSize: 22,
    letterSpacing: -0.4,
    color: glassPalette.ink,
  },
  welcomeBody: {
    ...typography.bodySmall,
    color: glassPalette.inkSoft,
    maxWidth: 240,
    marginBottom: spacing.sm,
  },
  metricLabel: {
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: '500',
    color: glassPalette.ink,
  },
  metricValue: {
    ...typography.caption,
    color: glassPalette.inkSoft,
    marginBottom: spacing.sm,
  },
  radiusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  radiusSample: {
    width: 48,
    height: 48,
    backgroundColor: 'rgba(255,255,255,0.45)',
    borderWidth: 1,
    borderColor: glassBorders.light,
  },
  footer: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.md,
  },
  footerText: {
    ...typography.caption,
    color: glassPalette.inkSoft,
  },
});
