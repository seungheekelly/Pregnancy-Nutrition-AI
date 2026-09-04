import { Image, type ImageSource } from 'expo-image';
import { Platform, ScrollView, StyleSheet, View, type ViewProps } from 'react-native';
import { ScrollViewMarker } from 'react-native-screens/experimental';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GradientBackground } from '@/src/components/ui/GradientBackground';
import { gradients, layout, spacing } from '@/src/constants/design';
import { getScreenTopPadding, getTabBarScrollPadding } from '@/src/lib/layout-insets';

const HIDDEN_SCROLL_EDGES = {
  top: 'hidden',
  bottom: 'hidden',
  left: 'hidden',
  right: 'hidden',
} as const;

type GradientVariant = keyof typeof gradients;

interface ScreenProps extends ViewProps {
  scroll?: boolean;
  padded?: boolean;
  /** Extra bottom inset for floating tab bar */
  tabBarInset?: boolean;
  /** Use when a native stack header is shown above this screen */
  stackHeader?: boolean;
  /** Let content extend under the status bar (content handles top inset) */
  edgeToEdgeTop?: boolean;
  gradientVariant?: GradientVariant;
  /** Solid background color — skips gradient when set */
  backgroundColor?: string;
  /** Full-bleed image behind content — skips gradient when set */
  backgroundSource?: ImageSource;
  /** Show the vertical scroll indicator (hidden by default) */
  showScrollIndicator?: boolean;
}

export function Screen({
  children,
  scroll = true,
  padded = true,
  tabBarInset = true,
  stackHeader = false,
  edgeToEdgeTop = false,
  gradientVariant = 'screen',
  backgroundColor,
  backgroundSource,
  showScrollIndicator = false,
  style,
  ...props
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const topPad = edgeToEdgeTop
    ? 0
    : stackHeader
      ? spacing.sm
      : getScreenTopPadding(insets.top);
  const scrollBottomPad = (tabBarInset
    ? getTabBarScrollPadding(insets.bottom)
    : insets.bottom + layout.bottomInsetExtra + spacing.md) + (__DEV__ ? 56 : 0);

  const background = backgroundSource ? (
    <Image
      source={backgroundSource}
      style={styles.backgroundImage}
      contentFit="cover"
      accessibilityIgnoresInvertColors
    />
  ) : backgroundColor ? (
    <View style={[StyleSheet.absoluteFill, { backgroundColor }]} />
  ) : (
    <GradientBackground variant={gradientVariant} />
  );

  if (scroll) {
    const scrollView = (
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          padded && styles.padded,
          { flexGrow: 1, paddingTop: topPad, paddingBottom: scrollBottomPad },
        ]}
        contentInsetAdjustmentBehavior="never"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        alwaysBounceVertical
        showsVerticalScrollIndicator={showScrollIndicator}
        persistentScrollbar={showScrollIndicator}
        {...(Platform.OS === 'web' && showScrollIndicator
          ? ({ scrollbarWidth: 'thin', className: 'thin-scrollbar' } as object)
          : {})}
      >
        <View style={[styles.content, style]} {...props}>
          {children}
        </View>
      </ScrollView>
    );

    return (
      <View style={styles.container}>
        {background}
        {Platform.OS === 'web' ? (
          scrollView
        ) : (
          <ScrollViewMarker style={styles.scroll} scrollEdgeEffects={HIDDEN_SCROLL_EDGES}>
            {scrollView}
          </ScrollViewMarker>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {background}
      <View
        style={[styles.fill, padded && styles.padded, { paddingTop: topPad }, style]}
        {...props}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  scroll: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  content: {
    backgroundColor: 'transparent',
  },
  fill: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  padded: {
    paddingHorizontal: spacing.md,
  },
  backgroundImage: {
    ...StyleSheet.absoluteFill,
    pointerEvents: 'none',
  },
});
