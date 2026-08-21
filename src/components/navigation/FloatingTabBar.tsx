import type { BottomTabBarProps } from 'expo-router/build/react-navigation/bottom-tabs/types';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabBarIcon, type TabIconName } from '@/src/components/navigation/TabBarIcon';
import { colors, layout } from '@/src/constants/design';
import { useCameraNavStore } from '@/src/features/meals/camera-nav';

const TAB_ICONS: Record<string, TabIconName> = {
  index: 'home',
  meals: 'meals',
  log: 'log',
  ask: 'ask',
  profile: 'profile',
};

const TAB_LABELS: Record<string, string> = {
  index: 'Home',
  meals: 'Meals',
  log: 'Scan meal',
  ask: 'Ask',
  profile: 'Profile',
};

const BAR_HEIGHT = 52;
const SCAN_SIZE = 64;
const SIDE_INSET = 28;

export function FloatingTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const focusedRoute = state.routes[state.index];
  const visibleRoutes = state.routes.filter((route) => route.name !== 'learn');
  const setReturnTab = useCameraNavStore((s) => s.setReturnTab);

  if (focusedRoute?.name === 'log') {
    return null;
  }

  const bottomPad = Math.max(insets.bottom, 10);

  return (
    <View style={[styles.wrapper, { paddingBottom: bottomPad + layout.tabBarLift }]} pointerEvents="box-none">
      <View style={styles.bar}>
        {visibleRoutes.map((route) => {
          const routeIndex = state.routes.indexOf(route);
          const isFocused = state.index === routeIndex;
          const iconName = TAB_ICONS[route.name] ?? 'home';
          const isScan = route.name === 'log';

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              if (route.name === 'log') {
                setReturnTab(focusedRoute?.name);
              }
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              style={styles.tab}
              accessibilityRole="button"
              accessibilityLabel={TAB_LABELS[route.name] ?? route.name}
              accessibilityState={{ selected: isFocused }}
            >
              {isScan ? (
                <View style={styles.scanButton}>
                  <TabBarIcon name="log" color={colors.ctaText} size={28} />
                </View>
              ) : (
                <View style={[styles.iconSlot, iconName === 'ask' && styles.chatOffset]}>
                  <TabBarIcon
                    name={iconName}
                    color={isFocused ? colors.tabActive : colors.tabInactive}
                    focused={isFocused}
                    size={iconName === 'ask' ? 26 : 24}
                  />
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    paddingHorizontal: SIDE_INSET,
    backgroundColor: 'transparent',
  },
  bar: {
    height: BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.tabBar,
    borderRadius: BAR_HEIGHT / 2,
    overflow: 'visible',
    ...Platform.select({
      web: {
        boxShadow: '0 8px 28px rgba(89, 70, 61, 0.12)',
      },
      default: {
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 1,
        shadowRadius: 20,
        elevation: 16,
      },
    }),
  },
  tab: {
    flex: 1,
    height: BAR_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  iconSlot: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatOffset: {
    transform: [{ translateY: 2 }],
  },
  scanButton: {
    width: SCAN_SIZE,
    height: SCAN_SIZE,
    borderRadius: SCAN_SIZE / 2,
    backgroundColor: colors.tabScan,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      web: {
        boxShadow: '0 0 14px rgba(0, 0, 0, 0.2), 0 0 6px rgba(0, 0, 0, 0.1)',
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.22,
        shadowRadius: 10,
        elevation: 4,
      },
    }),
  },
});
