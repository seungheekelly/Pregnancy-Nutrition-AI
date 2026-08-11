import { Platform } from 'react-native';

import { layout } from '@/src/constants/design';

/** Top padding for screen content below the status bar / safe area. */
export function getScreenTopPadding(safeAreaTop: number) {
  const webStatusBar = Platform.OS === 'web' ? layout.statusBarHeight : 0;
  return safeAreaTop + webStatusBar + layout.safeAreaExtra + layout.topInsetExtra;
}

/** Bottom padding for scroll content on tab screens with a floating nav bar */
export function getTabBarScrollPadding(bottomInset: number) {
  return bottomInset + layout.bottomInsetExtra + layout.tabBarLift + layout.floatingTabBarClearance;
}
