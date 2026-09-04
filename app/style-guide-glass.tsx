import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppLogo } from '@/src/components/ui/AppLogo';
import { Button } from '@/src/components/ui/Button';
import { DisplayNumber } from '@/src/components/ui/DisplayNumber';
import { GlassCard } from '@/src/components/ui/GlassCard';
import { GlassPanel } from '@/src/components/ui/GlassPanel';
import { fonts, radius, spacing, typography } from '@/src/constants/design';
import { glassGradients, glassPalette, glassRadius } from '@/src/constants/design-glass';
import { getScreenTopPadding } from '@/src/lib/layout-insets';

const PALETTE = [
  { name: 'Petal', hex: glassPalette.petal, usage: 'Page field, light surfaces' },
  { name: 'Bloom', hex: glassPalette.bloom, usage: 'Soft accent, tinted glass' },
  { name: 'Rose', hex: glassPalette.rose, usage: 'Emphasis, active states, gradient start' },
  { name: 'Ink', hex: glassPalette.ink, usage: 'Type and CTAs' },
] as const;

const GRADIENT_SWATCHES = [
  {
    name: 'Rose → bloom',
    colors: glassGradients.roseBloom,
    usage: '#E94B69 → #F8B2D8',
  },
  {
    name: 'Rose → bloom → petal',
    colors: glassGradients.roseBloomPetal,
    usage: '#E94B69 → #F8B2D8 → #FFE9F0',
  },
] as const;

function SectionLabel({ children }: { children: string }) {
  return <Text style={styles.sectionLabel}>{children}</Text>;
}

function ColorSwatch({
  name,
  hex,
  usage,
}: {
  name: string;
  hex: string;
  usage: string;
}) {
  const light = hex === glassPalette.petal || hex === glassPalette.bloom;
  return (
    <View style={styles.swatch}>
      <View
        style={[
          styles.swatchFill,
          { backgroundColor: hex },
          hex === glassPalette.petal && styles.swatchPetalBorder,
        ]}
      >
        <Text style={[styles.swatchHex, { color: light ? glassPalette.ink : glassPalette.petal }]}>
          {hex.toUpperCase()}
        </Text>
      </View>
      <Text style={styles.swatchName}>{name}</Text>
      <Text style={styles.swatchUsage}>{usage}</Text>
    </View>
  );
}

export default function GlassStyleGuideScreen() {
  const insets = useSafeAreaInsets();
  const topPad = getScreenTopPadding(insets.top);

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: topPad, paddingBottom: insets.bottom + spacing.xxl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          onPress={() => router.back()}
          style={styles.backWrap}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Text style={styles.backLabel}>Back</Text>
        </Pressable>

        <View style={styles.hero}>
          <SectionLabel>DESIGN SYSTEM</SectionLabel>
          <Text style={styles.heroTitle}>Style guide</Text>
          <Text style={styles.heroSubtitle}>
            Color, type, buttons, and glass — one system so the product stays professional and cohesive.
          </Text>
        </View>

        <View style={styles.section}>
          <SectionLabel>COLORS</SectionLabel>
          <View style={styles.paletteGrid}>
            {PALETTE.map((swatch) => (
              <ColorSwatch key={swatch.name} {...swatch} />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <SectionLabel>GRADIENTS</SectionLabel>
          <View style={styles.stack}>
            {GRADIENT_SWATCHES.map((swatch) => (
              <View key={swatch.name} style={styles.gradientBlock}>
                <View style={styles.gradientClip}>
                  <LinearGradient
                    colors={[...swatch.colors]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.gradientFill}
                  />
                </View>
                <Text style={styles.swatchName}>{swatch.name}</Text>
                <Text style={styles.swatchUsage}>{swatch.usage}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <SectionLabel>TYPOGRAPHY</SectionLabel>
          <View style={styles.typeBlock}>
            <Text style={styles.fontName}>Akaya Kanadaka</Text>
            <AppLogo size={44} color={glassPalette.ink} />
          </View>
          <View style={styles.typeBlock}>
            <Text style={styles.fontName}>Lato</Text>
            <Text style={styles.typeBody}>Your body knows what it needs</Text>
          </View>
          <View style={styles.typeBlock}>
            <Text style={styles.fontName}>Huninn</Text>
            <DisplayNumber value="1,842" variant="hero" color={glassPalette.ink} />
          </View>
        </View>

        <View style={styles.section}>
          <SectionLabel>BUTTONS</SectionLabel>
          <View style={styles.buttonStack}>
            <Button title="Get started" variant="primary" />
            <Button title="Secondary action" variant="secondary" />
            <Button title="Ghost action" variant="ghost" />
            <Button title="Disabled" variant="primary" disabled />
          </View>
        </View>

        <View style={styles.section}>
          <SectionLabel>LIQUID GLASS</SectionLabel>
          <View style={styles.stack}>
            <GlassCard cornerRadius={32} style={styles.liquidCard} contentStyle={styles.liquidInner}>
              <Text style={styles.panelLabel}>Clear</Text>
              <Text style={styles.panelUsage}>
                See-through liquid glass for cards on petal or photo.
              </Text>
            </GlassCard>
            <GlassPanel tone="dark" style={styles.liquidCard} contentStyle={styles.liquidInner}>
              <Text style={[styles.panelLabel, styles.onDark]}>Dark</Text>
              <Text style={[styles.panelUsage, styles.onDarkMuted]}>
                Ink glass for louder color. Keep type in petal.
              </Text>
            </GlassPanel>
          </View>
        </View>

        <View style={styles.section}>
          <SectionLabel>SPACING & SHAPE</SectionLabel>
          <View style={styles.radiusRow}>
            <View style={[styles.radiusSample, { borderRadius: radius.md }]} />
            <View style={[styles.radiusSample, { borderRadius: glassRadius.panel }]} />
            <View style={[styles.radiusSample, { borderRadius: glassRadius.control, width: 72 }]} />
          </View>
          <View style={styles.oneLineBox}>
            <Text style={styles.oneLineText}>One line</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <AppLogo size={26} color={glassPalette.ink} />
          <Text style={styles.footerText}>Mothered · Style guide</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: glassPalette.white,
  },
  scroll: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  scrollContent: {
    paddingHorizontal: spacing.md,
  },
  backWrap: {
    alignSelf: 'flex-start',
    marginBottom: spacing.lg,
    paddingVertical: spacing.xs,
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
    maxWidth: 340,
  },
  section: {
    marginBottom: spacing.xl,
    gap: spacing.sm,
  },
  sectionLabel: {
    ...typography.sectionLabel,
    color: glassPalette.inkSoft,
  },
  paletteGrid: {
    gap: spacing.md,
  },
  swatch: {
    gap: 6,
  },
  swatchFill: {
    height: 88,
    borderRadius: radius.lg,
    padding: spacing.md,
    justifyContent: 'flex-end',
  },
  swatchPetalBorder: {
    borderWidth: 1,
    borderColor: 'rgba(47, 47, 47, 0.12)',
  },
  swatchHex: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.4,
  },
  stack: {
    gap: spacing.md,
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
  typeBlock: {
    gap: 6,
    marginBottom: spacing.md,
  },
  fontName: {
    fontFamily: fonts.body,
    fontSize: 16,
    fontWeight: '500',
    color: glassPalette.ink,
  },
  typeBody: {
    ...typography.body,
    color: glassPalette.ink,
  },
  buttonStack: {
    gap: spacing.sm,
  },
  liquidCard: {
    minHeight: 148,
  },
  liquidInner: {
    minHeight: 148,
    justifyContent: 'center',
    gap: spacing.sm,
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
  },
  onDark: {
    color: glassPalette.petal,
  },
  onDarkMuted: {
    color: 'rgba(255, 233, 240, 0.78)',
  },
  radiusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  radiusSample: {
    width: 48,
    height: 48,
    backgroundColor: glassPalette.bloom,
    borderWidth: 1,
    borderColor: 'rgba(47, 47, 47, 0.12)',
  },
  oneLineBox: {
    alignSelf: 'flex-start',
    height: 48,
    justifyContent: 'center',
    backgroundColor: glassPalette.bloom,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(47, 47, 47, 0.12)',
  },
  oneLineText: {
    fontFamily: fonts.body,
    fontSize: 16,
    color: glassPalette.ink,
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
