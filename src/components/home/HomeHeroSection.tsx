import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HeroBlushGlow } from '@/src/components/home/HeroBlushGlow';
import { DisplayNumber } from '@/src/components/ui/DisplayNumber';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, fonts, radius, spacing } from '@/src/constants/design';
import { trimesterLabel } from '@/src/features/onboarding/pregnancy-dates';
import { getScreenTopPadding } from '@/src/lib/layout-insets';
import type { Trimester } from '@/src/types';

interface HomeHeroSectionProps {
  greeting: string;
  weekOfPregnancy: number;
  trimester: Trimester;
  companion?: boolean;
}

export function HomeHeroSection({
  greeting,
  weekOfPregnancy,
  trimester,
  companion = false,
}: HomeHeroSectionProps) {
  const insets = useSafeAreaInsets();
  const topPad = Math.max(0, getScreenTopPadding(insets.top) - spacing.sm);

  return (
    <View style={[styles.hero, { paddingTop: topPad }]}>
      <HeroBlushGlow variant={companion ? 'companion' : 'blush'} style={styles.glow} />

      <View style={styles.content}>
        <ThemedText variant="title" style={styles.greeting}>{greeting}</ThemedText>

        <View style={styles.phaseBlock}>
          <View style={styles.weekBlock}>
            <ThemedText variant="sectionLabel" style={styles.weekLabel}>
              Week
            </ThemedText>
            <DisplayNumber value={weekOfPregnancy} style={styles.weekNumber} />
          </View>

          <View style={styles.trimesterTag}>
            <ThemedText variant="sectionLabel" style={styles.trimesterTagText}>
              {trimesterLabel(trimester)}
            </ThemedText>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    marginHorizontal: -spacing.md,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md + 8,
    overflow: 'visible',
    position: 'relative',
    backgroundColor: colors.surface,
  },
  glow: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: -120,
  },
  content: {
    zIndex: 1,
    alignItems: 'center',
    gap: spacing.md,
    width: '100%',
  },
  greeting: {
    letterSpacing: -0.3,
    fontFamily: fonts.body,
    fontWeight: '400',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  phaseBlock: {
    alignItems: 'center',
    gap: spacing.xs,
    width: '100%',
  },
  weekBlock: {
    alignItems: 'center',
    gap: 0,
    minWidth: 96,
    paddingHorizontal: spacing.sm,
  },
  weekLabel: {
    color: '#FFFFFF',
    fontSize: 13,
    lineHeight: 18,
    fontFamily: fonts.bodyBold,
    fontWeight: '700',
    textAlign: 'center',
  },
  weekNumber: {
    fontSize: 72,
    lineHeight: 72,
    letterSpacing: -3,
    marginTop: -2,
    color: '#FFFFFF',
  },
  trimesterTag: {
    alignSelf: 'center',
    backgroundColor: colors.surface,
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginTop: -2,
  },
  trimesterTagText: {
    color: '#E94B69',
    fontFamily: fonts.bodyBold,
    fontWeight: '700',
    letterSpacing: 0.3,
    textAlign: 'center',
  },
});
