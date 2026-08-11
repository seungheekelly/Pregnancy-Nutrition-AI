import type { BottomTabBarProps } from 'expo-router/build/react-navigation/bottom-tabs/types';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabBarIcon, type TabIconName } from '@/src/components/navigation/TabBarIcon';
import { colors, layout, palette, radius, shadows } from '@/src/constants/design';

const TAB_ICONS: Record<string, TabIconName> = {
  index: 'home',
  recipes: 'recipes',
  log: 'log',
  ask: 'ask',
  profile: 'profile',
};

export function FloatingTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const visibleRoutes = state.routes.filter((route) => route.name !== 'learn');

  return (
    <View
      style={[styles.wrapper, { paddingBottom: insets.bottom + layout.bottomInsetExtra + layout.tabBarLift }]}
      pointerEvents="box-none"
    >
      <View style={styles.bar}>
        {visibleRoutes.map((route) => {
          const routeIndex = state.routes.indexOf(route);
          const isFocused = state.index === routeIndex;
          const iconName = TAB_ICONS[route.name] ?? 'home';

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              style={styles.tab}
              accessibilityRole="button"
              accessibilityState={{ selected: isFocused }}
            >
              {isFocused ? (
                <View style={styles.activePill}>
                  <TabBarIcon name={iconName} color={colors.cta} focused />
                </View>
              ) : (
                <View style={styles.inactiveIcon}>
                  <TabBarIcon name={iconName} color={palette.cream} focused={false} />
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
    alignItems: 'center',
    paddingHorizontal: 24,
    backgroundColor: 'transparent',
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.cta,
    borderRadius: radius.xxl,
    paddingHorizontal: 10,
    paddingVertical: 8,
    minWidth: 280,
    maxWidth: 360,
    width: '100%',
    ...shadows.float,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  activePill: {
    backgroundColor: palette.cream,
    borderRadius: radius.full,
    paddingHorizontal: 18,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inactiveIcon: {
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
