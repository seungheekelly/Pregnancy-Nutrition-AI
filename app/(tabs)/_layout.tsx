import { Tabs } from 'expo-router';
import { StyleSheet } from 'react-native';

import { TabBarOverlayProvider, TabBarSlot } from '@/src/components/navigation/TabBarOverlay';

export default function TabLayout() {
  return (
    <TabBarOverlayProvider>
      <Tabs
        tabBar={(props) => <TabBarSlot {...props} />}
        screenOptions={{
          headerShown: false,
          tabBarShowLabel: false,
          sceneStyle: { backgroundColor: 'transparent' },
          tabBarStyle: styles.hiddenTabBar,
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Home' }} />
        <Tabs.Screen name="recipes" options={{ title: 'Recipes' }} />
        <Tabs.Screen name="log" options={{ title: 'Log' }} />
        <Tabs.Screen name="ask" options={{ title: 'Ask' }} />
        <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
        <Tabs.Screen name="learn" options={{ href: null }} />
      </Tabs>
    </TabBarOverlayProvider>
  );
}

const styles = StyleSheet.create({
  hiddenTabBar: {
    display: 'none',
    height: 0,
    minHeight: 0,
    backgroundColor: 'transparent',
    borderTopWidth: 0,
    elevation: 0,
    shadowOpacity: 0,
  },
});
