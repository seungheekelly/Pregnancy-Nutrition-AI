import { ScrollView, StyleSheet, View, type ViewProps } from 'react-native';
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
  gradientVariant?: GradientVariant;
}

export function Screen({
  children,
  scroll = true,
  padded = true,
  tabBarInset = true,
  stackHeader = false,
  gradientVariant = 'screen',
  style,
  ...props
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const topPad = stackHeader ? spacing.sm : getScreenTopPadding(insets.top);
  const scrollBottomPad = tabBarInset
    ? getTabBarScrollPadding(insets.bottom)
    : insets.bottom + layout.bottomInsetExtra + spacing.md;

  if (scroll) {
    return (
      <View style={styles.container}>
        <GradientBackground variant={gradientVariant} />
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            padded && styles.padded,
            { paddingTop: topPad, paddingBottom: scrollBottomPad },
          ]}
          showsVerticalScrollIndicator={false}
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
      <GradientBackground variant={gradientVariant} />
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
