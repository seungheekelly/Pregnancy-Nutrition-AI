import { GlassView } from 'expo-glass-effect';
import { BottomTabBarHeightCallbackContext } from 'expo-router/build/react-navigation/bottom-tabs';
import type { BottomTabBarProps } from 'expo-router/build/react-navigation/bottom-tabs/types';
import { useContext, useLayoutEffect } from 'react';
import { Image, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { cameraButton } from '@/src/assets/images';
import { TabBarIcon, type TabIconName } from '@/src/components/navigation/TabBarIcon';
import { GlassCard } from '@/src/components/ui/GlassCard';
import { layout } from '@/src/constants/design';
import { useCameraNavStore } from '@/src/features/meals/camera-nav';
import { useCompanionModeStore } from '@/src/features/support-circle/mode';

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
const SCAN_OVERHANG = (SCAN_SIZE - BAR_HEIGHT) / 2;
const NAV_GLASS_TINT = 'rgba(0, 0, 0, 0.10)';
const NAV_SCAN_TINT = 'rgba(0, 0, 0, 0.48)';
const NAV_ICON_COLOR = '#FFFFFF';
const NAV_ICON_ACTIVE = '#E94B69';
const NAV_DIM = 'rgba(0, 0, 0, 0.18)';

export function FloatingTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const setTabBarHeight = useContext(BottomTabBarHeightCallbackContext);
  const focusedRoute = state.routes[state.index];
  const visibleRoutes = state.routes.filter((route) => route.name !== 'learn');
  const setReturnTab = useCameraNavStore((s) => s.setReturnTab);
  const companionActive = useCompanionModeStore((s) => s.active);
  const mealsAccess = useCompanionModeStore((s) => s.session?.access.meals);

  useLayoutEffect(() => {
    setTabBarHeight?.(0);
  }, [setTabBarHeight]);

  if (focusedRoute?.name === 'log') {
    return null;
  }

  const bottomPad = Math.max(insets.bottom, 10);
  const barLift = bottomPad + layout.tabBarLift - (Platform.OS === 'web' ? 0 : SCAN_OVERHANG);

  return (
    <View
      style={[styles.wrapper, { paddingBottom: barLift }]}
      pointerEvents="box-none"
    >
      <View style={styles.barWrap}>
        {Platform.OS === 'web' ? (
          <>
            <View pointerEvents="none" style={styles.navDimCapsule} />
            <GlassCard
              cornerRadius={BAR_HEIGHT / 2}
              blurAmount={10}
              style={styles.barGlass}
              contentStyle={styles.barGlassInner}
            >
              <View style={styles.barGlassFill} />
            </GlassCard>
          </>
        ) : (
          <View collapsable={false} style={styles.navGlass} pointerEvents="none">
            <View style={styles.navDimCapsule} />
            <GlassView
              glassEffectStyle="clear"
              tintColor={NAV_GLASS_TINT}
              colorScheme="light"
              isInteractive
              style={styles.navCapsuleGlass}
            />
            <GlassView
              glassEffectStyle="clear"
              tintColor={NAV_SCAN_TINT}
              colorScheme="light"
              isInteractive
              style={styles.navScanGlass}
            />
          </View>
        )}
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
                  if (companionActive && mealsAccess !== 'edit') {
                    navigation.navigate(mealsAccess === 'hidden' ? 'index' : 'meals');
                    return;
                  }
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
                    {Platform.OS === 'web' ? (
                      <Image
                        source={cameraButton}
                        style={styles.scanButtonImage}
                        resizeMode="contain"
                        accessibilityIgnoresInvertColors
                      />
                    ) : null}
                    <View style={styles.scanIcon} pointerEvents="none">
                      <TabBarIcon name="log" color={NAV_ICON_COLOR} size={32} />
                    </View>
                  </View>
                ) : (
                  <View
                    style={[
                      styles.iconSlot,
                      iconName === 'ask' && styles.chatOffset,
                    ]}
                  >
                    <TabBarIcon
                      name={iconName}
                      color={isFocused ? NAV_ICON_ACTIVE : NAV_ICON_COLOR}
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
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
    width: '100%',
    paddingHorizontal: SIDE_INSET,
    backgroundColor: 'transparent',
    overflow: 'visible',
  },
  barWrap: {
    position: 'relative',
    overflow: 'visible',
    ...Platform.select({
      web: { height: BAR_HEIGHT },
      default: { height: SCAN_SIZE },
    }),
  },
  navGlass: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'visible',
  },
  navDimCapsule: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: Platform.OS === 'web' ? 0 : SCAN_OVERHANG,
    height: BAR_HEIGHT,
    borderRadius: BAR_HEIGHT / 2,
    backgroundColor: NAV_DIM,
  },
  navCapsuleGlass: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: SCAN_OVERHANG,
    width: '100%',
    height: BAR_HEIGHT,
    borderRadius: BAR_HEIGHT / 2,
    zIndex: 0,
  },
  navScanGlass: {
    position: 'absolute',
    left: '50%',
    marginLeft: -SCAN_SIZE / 2,
    top: 0,
    width: SCAN_SIZE,
    height: SCAN_SIZE,
    borderRadius: SCAN_SIZE / 2,
    zIndex: 1,
    overflow: 'hidden',
  },
  barGlass: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: BAR_HEIGHT,
    minHeight: BAR_HEIGHT,
    borderRadius: BAR_HEIGHT / 2,
  },
  barGlassInner: {
    padding: 0,
    height: BAR_HEIGHT,
    width: '100%',
  },
  barGlassFill: {
    width: '100%',
    height: BAR_HEIGHT,
  },
  bar: {
    height: BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'transparent',
    overflow: 'visible',
    ...Platform.select({
      web: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
      },
      default: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: SCAN_OVERHANG,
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanButtonImage: {
    position: 'absolute',
    width: SCAN_SIZE,
    height: SCAN_SIZE,
    zIndex: 0,
  },
  scanIcon: {
    position: 'absolute',
    width: SCAN_SIZE,
    height: SCAN_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
});
