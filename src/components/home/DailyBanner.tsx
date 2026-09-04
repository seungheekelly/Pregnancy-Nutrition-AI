import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';

import { quoteClose, quoteOpen } from '@/src/assets/images';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, spacing } from '@/src/constants/design';
import type { DailyBannerContent } from '@/src/features/home/daily-banner';

interface DailyBannerProps {
  content: DailyBannerContent;
}

const QUOTE_HEIGHT = 15;
const QUOTE_WIDTH = Math.round(QUOTE_HEIGHT * (361 / 254));

export function DailyBanner({ content }: DailyBannerProps) {
  return (
    <View
      style={styles.message}
      accessibilityRole="text"
      accessibilityLabel={content.headline}
    >
      <View style={styles.row}>
      <Image
        source={quoteOpen}
        style={styles.open}
        contentFit="contain"
        tintColor={colors.text}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no"
      />
      <ThemedText variant="body" style={styles.headline}>
        {content.headline}
      </ThemedText>
      <Image
        source={quoteClose}
        style={styles.close}
        contentFit="contain"
        tintColor={colors.text}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no"
      />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  message: {
    alignSelf: 'stretch',
    width: '100%',
    marginTop: 1,
    paddingHorizontal: spacing.xs,
    paddingBottom: 6,
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: '100%',
    gap: 8,
  },
  headline: {
    flexShrink: 1,
    fontSize: 14.5,
    lineHeight: 21,
    letterSpacing: -0.2,
    textAlign: 'center',
    color: colors.text,
  },
  open: {
    width: QUOTE_WIDTH,
    height: QUOTE_HEIGHT,
    transform: [{ translateY: -7 }],
  },
  close: {
    width: QUOTE_WIDTH,
    height: QUOTE_HEIGHT,
    transform: [{ translateY: -3 }],
  },
});
