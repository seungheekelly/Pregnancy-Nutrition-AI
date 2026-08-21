import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { WeekFlowerIcon } from '@/src/components/home/WeekFlowerIcon';
import { DisplayNumber } from '@/src/components/ui/DisplayNumber';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, fonts, palette, radius, spacing } from '@/src/constants/design';
import { trimesterLabel } from '@/src/features/onboarding/pregnancy-dates';
import { getScreenTopPadding } from '@/src/lib/layout-insets';
import type { Trimester } from '@/src/types';

interface HomeHeroSectionProps {
  greeting: string;
  weekOfPregnancy: number;
  trimester: Trimester;
}

export function HomeHeroSection({ greeting, weekOfPregnancy, trimester }: HomeHeroSectionProps) {
  const { width: screenWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const topPad = getScreenTopPadding(insets.top);
  const circleSize = screenWidth * 1.04;

  return (
    <View style={[styles.hero, { paddingTop: topPad }]}>
      <View pointerEvents="none" style={styles.backdrop}>
        <View style={[styles.topFill, { height: topPad + spacing.lg }]} />
        <View
          style={[
            styles.arc,
            {
              width: circleSize,
              height: circleSize,
              borderRadius: circleSize / 2,
              marginLeft: -circleSize / 2,
            },
          ]}
        />
      </View>

      <View style={styles.content}>
        <ThemedText style={styles.greeting}>{greeting}</ThemedText>

        <View style={styles.phaseBlock}>
          <View style={styles.weekRow}>
            <View style={styles.flower}>
              <WeekFlowerIcon size={24} color={palette.sand} />
            </View>
            <View style={styles.weekBlock}>
              <ThemedText variant="labelCaps" style={styles.weekLabel}>
                Week
              </ThemedText>
              <DisplayNumber value={weekOfPregnancy} style={styles.weekNumber} />
            </View>
            <View style={styles.flower}>
              <WeekFlowerIcon size={24} color={palette.sand} />
            </View>
          </View>

          <View style={styles.trimesterTag}>
            <ThemedText variant="labelCaps" style={styles.trimesterTagText}>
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
    paddingBottom: spacing.lg,
    overflow: 'hidden',
    position: 'relative',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  topFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: palette.blush,
  },
  arc: {
    position: 'absolute',
    left: '50%',
    bottom: 0,
    backgroundColor: palette.blush,
  },
  content: {
    zIndex: 1,
    alignItems: 'center',
    gap: spacing.md,
    width: '100%',
  },
  greeting: {
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.3,
    fontFamily: fonts.body,
    fontWeight: '400',
    color: colors.text,
    textAlign: 'center',
  },
  phaseBlock: {
    alignItems: 'center',
    gap: spacing.xs,
    width: '100%',
  },
  weekRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxl,
  },
  weekBlock: {
    alignItems: 'center',
    gap: 0,
    minWidth: 96,
    paddingHorizontal: spacing.sm,
  },
  flower: {
    opacity: 0.95,
    alignSelf: 'center',
  },
  weekLabel: {
    fontSize: 15,
    lineHeight: 16,
    color: colors.textLight,
    letterSpacing: 1.4,
    textAlign: 'center',
  },
  weekNumber: {
    fontSize: 72,
    lineHeight: 72,
    letterSpacing: -3,
    marginTop: -2,
  },
  trimesterTag: {
    alignSelf: 'center',
    backgroundColor: colors.surface,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginTop: -2,
  },
  trimesterTagText: {
    color: palette.taupe,
    letterSpacing: 0.3,
    textAlign: 'center',
  },
});
