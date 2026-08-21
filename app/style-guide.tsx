import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { AppLogo } from '@/src/components/ui/AppLogo';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { DisplayNumber } from '@/src/components/ui/DisplayNumber';
import { GradientBackground } from '@/src/components/ui/GradientBackground';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, fonts, gradients, palette, radius, spacing, typography } from '@/src/constants/design';

type SwatchSpec = {
  name: string;
  hex: string;
  usage: string;
  large?: boolean;
};

const BRAND_SWATCHES: SwatchSpec[] = [
  { name: 'Cream', hex: palette.cream, usage: 'Page background, light beige near white', large: true },
  { name: 'Blush', hex: palette.blush, usage: 'Soft highlights, hero gradients', large: true },
  { name: 'Sand', hex: palette.sand, usage: 'Warm secondary surfaces', large: true },
  { name: 'Taupe', hex: palette.taupe, usage: 'Primary accent & interactive states', large: true },
  { name: 'Espresso', hex: palette.espresso, usage: 'Headlines, CTAs, active nav pill', large: true },
];

const SUPPORT_SWATCHES: SwatchSpec[] = [
  { name: 'Surface', hex: colors.surface, usage: 'Cards, inputs' },
  { name: 'Surface muted', hex: colors.surfaceMuted, usage: 'Secondary panels' },
  { name: 'Text muted', hex: colors.textMuted, usage: 'Supporting copy' },
  { name: 'Text light', hex: colors.textLight, usage: 'Placeholders, hints' },
  { name: 'Border', hex: colors.border, usage: 'Dividers, outlines' },
  { name: 'Accent', hex: colors.accent, usage: 'In-app primary actions' },
  { name: 'Accent light', hex: colors.accentLight, usage: 'Soft highlights' },
  { name: 'Warm', hex: colors.warm, usage: 'Secondary warmth' },
];

function SectionLabel({ children }: { children: string }) {
  return (
    <ThemedText variant="caption" muted style={styles.sectionLabel}>
      {children}
    </ThemedText>
  );
}

function ColorSwatch({ name, hex, usage, large }: SwatchSpec) {
  const isLight =
    hex === palette.cream ||
    hex === palette.creamWarm ||
    hex === palette.blush ||
    hex === colors.surface ||
    hex === colors.surfaceMuted ||
    hex === colors.accentLight ||
    hex === colors.warmLight;
  const labelColor = isLight ? colors.text : colors.ctaText;

  return (
    <View style={[styles.swatch, large && styles.swatchLarge]}>
      <View style={[styles.swatchFill, { backgroundColor: hex }, large && styles.swatchFillLarge]}>
        <Text style={[styles.swatchHex, { color: labelColor }]}>{hex.toUpperCase()}</Text>
      </View>
      <View style={styles.swatchMeta}>
        <ThemedText variant="bodySmall" style={styles.swatchName}>
          {name}
        </ThemedText>
        <ThemedText variant="caption" muted>
          {usage}
        </ThemedText>
      </View>
    </View>
  );
}

function TypeSpecimen({
  label,
  sample,
  meta,
  fontFamily,
  fontSize,
  lineHeight,
  fontWeight,
  color = colors.text,
}: {
  label: string;
  sample: string;
  meta: string;
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  fontWeight: string;
  color?: string;
}) {
  return (
    <View style={styles.typeRow}>
      <View style={styles.typeMeta}>
        <ThemedText variant="bodySmall" style={styles.typeLabel}>
          {label}
        </ThemedText>
        <ThemedText variant="caption" muted>
          {meta}
        </ThemedText>
      </View>
      <Text
        style={{
          fontFamily,
          fontSize,
          lineHeight,
          fontWeight: fontWeight as '400' | '500' | '600',
          color,
          flex: 1,
        }}
      >
        {sample}
      </Text>
    </View>
  );
}

export default function StyleGuideScreen() {
  return (
    <Screen>
      <View style={styles.hero}>
        <SectionLabel>DESIGN SYSTEM</SectionLabel>
        <ThemedText variant="hero" style={styles.heroTitle}>
          Style guide
        </ThemedText>
        <ThemedText variant="body" muted style={styles.heroSubtitle}>
          Earthy warmth with soft blush gradients. Calm, nurturing, and modern.
        </ThemedText>
      </View>

      <View style={styles.section}>
        <SectionLabel>GRADIENTS</SectionLabel>
        <Card style={styles.gradientCard}>
          <View style={styles.gradientSampleWrap}>
            <View style={styles.gradientSampleClip}>
              <GradientBackground variant="screen" style={styles.gradientSample} />
            </View>
            <ThemedText variant="caption" style={styles.gradientLabel}>
              Screen · {gradients.screen.join(' → ')}
            </ThemedText>
          </View>
          <View style={styles.gradientSampleWrap}>
            <View style={styles.gradientSampleClip}>
              <GradientBackground variant="hero" style={styles.gradientSample} />
            </View>
            <ThemedText variant="caption" style={styles.gradientLabel}>
              Hero card · {gradients.hero.join(' → ')}
            </ThemedText>
          </View>
        </Card>
      </View>

      <View style={styles.section}>
        <SectionLabel>BRAND COLORS</SectionLabel>
        <ThemedText variant="subtitle" style={styles.sectionTitle}>
          Core palette
        </ThemedText>
        <View style={styles.brandSwatches}>
          {BRAND_SWATCHES.map((swatch) => (
            <ColorSwatch key={swatch.name} {...swatch} />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionLabel>SUPPORTING NEUTRALS</SectionLabel>
        <View style={styles.supportGrid}>
          {SUPPORT_SWATCHES.map((swatch) => (
            <View key={swatch.name} style={styles.supportCell}>
              <ColorSwatch {...swatch} />
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionLabel>TYPOGRAPHY</SectionLabel>
        <ThemedText variant="subtitle" style={styles.sectionTitle}>
          Three-font system
        </ThemedText>

        <Card style={styles.typeCard}>
          <View style={styles.fontHeader}>
            <ThemedText variant="bodySmall" style={styles.fontName}>
              Akaya Kanadaka
            </ThemedText>
            <ThemedText variant="caption" muted>
              Logo & wordmark only
            </ThemedText>
          </View>
          <AppLogo size={52} style={styles.logoSample} />
          <View style={styles.divider} />
          <TypeSpecimen
            label="Logo 68"
            sample="Mothered"
            meta="68 / 82 · Regular"
            fontFamily={fonts.logo}
            fontSize={68}
            lineHeight={82}
            fontWeight="400"
          />
          <TypeSpecimen
            label="Logo 32"
            sample="Mothered"
            meta="32 / 38 · Regular"
            fontFamily={fonts.logo}
            fontSize={32}
            lineHeight={38}
            fontWeight="400"
          />
        </Card>

        <Card style={styles.typeCard}>
          <View style={styles.fontHeader}>
            <ThemedText variant="bodySmall" style={styles.fontName}>
              Lato
            </ThemedText>
            <ThemedText variant="caption" muted>
              All UI copy, labels, and buttons
            </ThemedText>
          </View>
          <TypeSpecimen
            label="Welcome label"
            sample="Welcome to"
            meta="24 / 30 · Regular · −0.5 tracking"
            fontFamily={fonts.body}
            fontSize={24}
            lineHeight={30}
            fontWeight="400"
          />
          <View style={styles.divider} />
          <TypeSpecimen
            label="Hero"
            sample="Your body knows what it needs"
            meta={`${typography.hero.fontSize} / ${typography.hero.lineHeight} · Semibold`}
            fontFamily={fonts.body}
            fontSize={typography.hero.fontSize}
            lineHeight={typography.hero.lineHeight}
            fontWeight={typography.hero.fontWeight}
          />
          <TypeSpecimen
            label="Title"
            sample="Today's gentle focus"
            meta={`${typography.title.fontSize} / ${typography.title.lineHeight} · Semibold`}
            fontFamily={fonts.body}
            fontSize={typography.title.fontSize}
            lineHeight={typography.title.lineHeight}
            fontWeight={typography.title.fontWeight}
          />
          <TypeSpecimen
            label="Body"
            sample="Nutrition guidance that meets you where you are. No streaks, no guilt."
            meta={`${typography.body.fontSize} / ${typography.body.lineHeight} · Regular`}
            fontFamily={fonts.body}
            fontSize={typography.body.fontSize}
            lineHeight={typography.body.lineHeight}
            fontWeight={typography.body.fontWeight}
          />
          <TypeSpecimen
            label="Body small"
            sample="Already have an account? Sign in"
            meta={`${typography.bodySmall.fontSize} / ${typography.bodySmall.lineHeight} · Regular`}
            fontFamily={fonts.body}
            fontSize={typography.bodySmall.fontSize}
            lineHeight={typography.bodySmall.lineHeight}
            fontWeight={typography.bodySmall.fontWeight}
            color={colors.textMuted}
          />
          <TypeSpecimen
            label="Caption"
            sample="Not medical advice · Tap to learn more"
            meta={`${typography.caption.fontSize} / ${typography.caption.lineHeight} · Regular`}
            fontFamily={fonts.body}
            fontSize={typography.caption.fontSize}
            lineHeight={typography.caption.lineHeight}
            fontWeight={typography.caption.fontWeight}
            color={colors.textLight}
          />
        </Card>

        <Card style={styles.typeCard}>
          <View style={styles.fontHeader}>
            <ThemedText variant="bodySmall" style={styles.fontName}>
              Huninn
            </ThemedText>
            <ThemedText variant="caption" muted>
              Subheaders & standalone numbers — never inside body sentences
            </ThemedText>
          </View>
          <TypeSpecimen
            label="Subtitle"
            sample="Nutrients today"
            meta={`${typography.subtitle.fontSize} / ${typography.subtitle.lineHeight} · Regular`}
            fontFamily={fonts.display}
            fontSize={typography.subtitle.fontSize}
            lineHeight={typography.subtitle.lineHeight}
            fontWeight="400"
          />
          <View style={styles.divider} />
          <View style={styles.displayRow}>
            <ThemedText variant="caption" muted style={styles.displayLabel}>
              Display hero
            </ThemedText>
            <DisplayNumber value="1,842" variant="hero" />
            <ThemedText variant="caption" muted>
              Calorie totals, large stats
            </ThemedText>
          </View>
          <View style={styles.displayRow}>
            <ThemedText variant="caption" muted style={styles.displayLabel}>
              Display md + suffix
            </ThemedText>
            <DisplayNumber value={24} suffix="g" variant="md" />
            <ThemedText variant="caption" muted>
              Macro rings — number in Huninn, unit in Lato
            </ThemedText>
          </View>
          <View style={styles.displayRow}>
            <ThemedText variant="caption" muted style={styles.displayLabel}>
              Week chip
            </ThemedText>
            <DisplayNumber value={24} variant="md" />
            <ThemedText variant="caption" muted>
              Standalone numeric labels only
            </ThemedText>
          </View>
        </Card>
      </View>

      <View style={styles.section}>
        <SectionLabel>COMPONENTS</SectionLabel>
        <ThemedText variant="subtitle" style={styles.sectionTitle}>
          Buttons & logo
        </ThemedText>

        <Card style={styles.previewCard}>
          <ThemedText variant="bodySmall" muted style={styles.previewLabel}>
            Welcome screen composition
          </ThemedText>
          <View style={styles.welcomePreview}>
            <View style={styles.welcomePreviewInner}>
              <ThemedText variant="body" style={styles.welcomeLabel}>
                Welcome to
              </ThemedText>
              <AppLogo size={44} style={styles.welcomeLogo} />
              <ThemedText variant="bodySmall" style={styles.welcomeSubtitle}>
                Personalized nutrition that adapts to your pregnancy, stored on your device.
              </ThemedText>
              <Button
                title="Get started"
                size="md"
                style={styles.welcomeCta}
                titleStyle={styles.welcomeCtaText}
              />
            </View>
          </View>
        </Card>

        <Card style={styles.buttonCard}>
          <ThemedText variant="bodySmall" style={styles.buttonCardTitle}>
            Welcome CTA
          </ThemedText>
          <Button
            title="Get started"
            size="md"
            style={styles.welcomeCtaStandalone}
            titleStyle={styles.welcomeCtaText}
          />
          <ThemedText variant="caption" muted>
            {colors.cta} fill · pill radius · Lato 15 / white label
          </ThemedText>

          <View style={styles.divider} />

          <ThemedText variant="bodySmall" style={styles.buttonCardTitle}>
            In-app actions
          </ThemedText>
          <View style={styles.buttonStack}>
            <Button title="Primary action" variant="primary" />
            <Button title="Secondary action" variant="secondary" />
            <Button title="Ghost action" variant="ghost" />
          </View>
        </Card>
      </View>

      <View style={styles.section}>
        <SectionLabel>SPACING & SHAPE</SectionLabel>
        <Card style={styles.metricsCard}>
          <View style={styles.metricRow}>
            <ThemedText variant="bodySmall">Spacing scale</ThemedText>
            <ThemedText variant="caption" muted>
              xs {spacing.xs} · sm {spacing.sm} · md {spacing.md} · lg {spacing.lg} · xl {spacing.xl}
            </ThemedText>
          </View>
          <View style={styles.spacingBars}>
            {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((key) => (
              <View key={key} style={styles.spacingBarRow}>
                <ThemedText variant="caption" muted style={styles.spacingKey}>
                  {key}
                </ThemedText>
                <View style={[styles.spacingBar, { width: spacing[key] * 3, backgroundColor: colors.cta }]} />
                <ThemedText variant="caption" muted>
                  {spacing[key]}px
                </ThemedText>
              </View>
            ))}
          </View>
          <View style={styles.divider} />
          <View style={styles.metricRow}>
            <ThemedText variant="bodySmall">Corner radius</ThemedText>
            <ThemedText variant="caption" muted>
              sm {radius.sm} · md {radius.md} · lg {radius.lg} · full pill
            </ThemedText>
          </View>
          <View style={styles.radiusRow}>
            <View style={[styles.radiusSample, { borderRadius: radius.sm }]} />
            <View style={[styles.radiusSample, { borderRadius: radius.md }]} />
            <View style={[styles.radiusSample, { borderRadius: radius.lg }]} />
            <View style={[styles.radiusSample, { borderRadius: radius.full, width: 72 }]} />
          </View>
        </Card>
      </View>

      <View style={styles.footer}>
        <AppLogo size={28} />
        <ThemedText variant="caption" muted style={styles.footerText}>
          Mothered · Calm design for pregnancy nutrition
        </ThemedText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    marginBottom: spacing.xl,
    gap: spacing.xs,
  },
  heroTitle: {
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    maxWidth: 320,
    lineHeight: 24,
  },
  section: {
    marginBottom: spacing.xl,
    gap: spacing.sm,
  },
  sectionLabel: {
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    fontWeight: '500',
  },
  sectionTitle: {
    marginBottom: spacing.xs,
  },
  gradientCard: {
    gap: spacing.md,
  },
  gradientSampleWrap: {
    gap: spacing.xs,
    alignItems: 'center',
  },
  gradientSampleClip: {
    width: '100%',
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  gradientSample: {
    height: 72,
    borderRadius: radius.lg,
    position: 'relative',
  },
  gradientLabel: {
    color: colors.textMuted,
    textAlign: 'center',
    width: '100%',
  },
  brandSwatches: {
    gap: spacing.md,
  },
  supportGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  supportCell: {
    width: '48%',
  },
  swatch: {
    gap: spacing.sm,
  },
  swatchLarge: {
    marginBottom: spacing.xs,
  },
  swatchFill: {
    height: 72,
    borderRadius: radius.lg,
    padding: spacing.md,
    justifyContent: 'flex-end',
    borderWidth: 1,
    borderColor: colors.border,
  },
  swatchFillLarge: {
    height: 96,
  },
  swatchHex: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  swatchMeta: {
    gap: 2,
  },
  swatchName: {
    fontWeight: '500',
  },
  typeCard: {
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  fontHeader: {
    gap: 2,
  },
  fontName: {
    fontWeight: '600',
  },
  logoSample: {
    marginVertical: spacing.xs,
  },
  typeRow: {
    gap: spacing.sm,
  },
  typeMeta: {
    gap: 2,
  },
  typeLabel: {
    fontWeight: '500',
  },
  displayRow: {
    gap: spacing.xs,
  },
  displayLabel: {
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.xs,
  },
  previewCard: {
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  previewLabel: {
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  welcomePreview: {
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  welcomePreviewInner: {
    padding: spacing.lg,
    gap: spacing.xs,
  },
  welcomeLabel: {
    fontFamily: fonts.body,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.5,
  },
  welcomeLogo: {
    marginTop: -2,
    marginBottom: spacing.xs,
  },
  welcomeSubtitle: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
    maxWidth: 220,
    marginBottom: spacing.md,
  },
  welcomeCta: {
    alignSelf: 'stretch',
    borderRadius: radius.full,
    backgroundColor: colors.cta,
    paddingVertical: spacing.sm + 2,
  },
  welcomeCtaStandalone: {
    alignSelf: 'stretch',
    borderRadius: radius.full,
    backgroundColor: colors.cta,
    paddingVertical: spacing.sm + 2,
  },
  welcomeCtaText: {
    color: colors.ctaText,
    fontFamily: fonts.body,
    fontWeight: '400',
    fontSize: 15,
  },
  buttonCard: {
    gap: spacing.md,
  },
  buttonCardTitle: {
    fontWeight: '500',
  },
  buttonStack: {
    gap: spacing.sm,
  },
  metricsCard: {
    gap: spacing.md,
  },
  metricRow: {
    gap: spacing.xs,
  },
  spacingBars: {
    gap: spacing.sm,
  },
  spacingBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  spacingKey: {
    width: 24,
    textTransform: 'uppercase',
  },
  spacingBar: {
    height: 8,
    borderRadius: radius.full,
    opacity: 0.85,
  },
  radiusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  radiusSample: {
    width: 48,
    height: 48,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  footer: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  footerText: {
    textAlign: 'center',
  },
});
