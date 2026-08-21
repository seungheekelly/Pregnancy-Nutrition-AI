import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { fonts, radius, spacing } from '@/src/constants/design';
import type { PregnancySafety } from '@/src/features/meals/pregnancy-food-safety';

const SAFE_GREEN = '#2E7D52';
const SAFE_GREEN_BG = 'rgba(46, 125, 82, 0.1)';
const UNSAFE_RED = '#B42318';
const UNSAFE_RED_BG = 'rgba(180, 35, 24, 0.08)';

function FlagIcon({ color }: { color: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 18 18" fill="none">
      <Path d="M3 2.5V15.5" stroke={color} strokeWidth={1.75} strokeLinecap="round" />
      <Path
        d="M3 3.5H12.5C13.1 3.5 13.5 3.9 13.5 4.5V9.5C13.5 10.1 13.1 10.5 12.5 10.5H6L3 12.5V3.5Z"
        fill={color}
        fillOpacity={0.18}
        stroke={color}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

interface PregnancySafetyBannerProps {
  safety: PregnancySafety;
}

export function PregnancySafetyBanner({ safety }: PregnancySafetyBannerProps) {
  const isSafe = safety.status === 'safe';
  const color = isSafe ? SAFE_GREEN : UNSAFE_RED;
  const backgroundColor = isSafe ? SAFE_GREEN_BG : UNSAFE_RED_BG;

  return (
    <View style={[styles.banner, { backgroundColor, borderColor: `${color}33` }]}>
      <View style={styles.headerRow}>
        <FlagIcon color={color} />
        <ThemedText variant="label" style={[styles.title, { color }]}>
          {isSafe ? copy.logging.pregnancySafeTitle : copy.logging.pregnancyUnsafeTitle}
        </ThemedText>
      </View>
      {!isSafe ? (
        <ThemedText variant="caption" style={styles.explanation}>
          {safety.explanation}
        </ThemedText>
      ) : null}
    </View>
  );
}

export function isFlaggedIngredient(item: string, safety: PregnancySafety): boolean {
  if (safety.status !== 'unsafe') return false;
  const lower = item.toLowerCase();
  return safety.flaggedItems.some(
    (flagged) =>
      flagged.toLowerCase() === lower ||
      lower.includes(flagged.toLowerCase()) ||
      flagged.toLowerCase().includes(lower)
  );
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.xs,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    fontFamily: fonts.bodyBold,
  },
  explanation: {
    paddingLeft: spacing.md + spacing.sm + 2,
  },
});
