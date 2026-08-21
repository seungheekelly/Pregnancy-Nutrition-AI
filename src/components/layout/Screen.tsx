import { Platform, ScrollView, StyleSheet, View, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GradientBackground } from '@/src/components/ui/GradientBackground';
import { gradients, layout, spacing } from '@/src/constants/design';
import { getScreenTopPadding, getTabBarScrollPadding } from '@/src/lib/layout-insets';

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
  const scrollBottomPad = tabBarInset
    ? getTabBarScrollPadding(insets.bottom)
    : insets.bottom + layout.bottomInsetExtra + spacing.md;

  const background = backgroundColor ? (
    <View style={[StyleSheet.absoluteFill, { backgroundColor }]} />
  ) : (
    <GradientBackground variant={gradientVariant} />
  );

  if (scroll) {
    return (
      <View style={styles.container}>
        {background}
        <ScrollView
          style={[
            styles.scroll,
            showScrollIndicator && Platform.OS === 'web'
              ? ({ scrollbarWidth: 'thin' } as object)
              : null,
          ]}
          contentContainerStyle={[
            padded && styles.padded,
            { paddingTop: topPad, paddingBottom: scrollBottomPad },
          ]}
          showsVerticalScrollIndicator={showScrollIndicator}
          persistentScrollbar={showScrollIndicator}
          {...(Platform.OS === 'web' && showScrollIndicator
            ? { className: 'thin-scrollbar' }
            : {})}
        >
          <View style={[styles.content, style]} {...props}>
            {children}
          </View>
        </ScrollView>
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
});
