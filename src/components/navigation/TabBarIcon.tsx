import { SymbolView } from 'expo-symbols';
import type { OpaqueColorValue } from 'react-native';

export type TabIconName = 'home' | 'recipes' | 'log' | 'ask' | 'profile';

const ICONS: Record<
  TabIconName,
  { ios: string; android: string; web: string }
> = {
  home: { ios: 'house.fill', android: 'home', web: 'home' },
  recipes: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  log: { ios: 'camera.fill', android: 'photo_camera', web: 'photo_camera' },
  ask: { ios: 'bubble.left.and.bubble.right.fill', android: 'chat', web: 'chat' },
  profile: { ios: 'person.fill', android: 'person', web: 'person' },
};

interface TabBarIconProps {
  name: TabIconName;
  color: string | OpaqueColorValue;
  focused: boolean;
}

export function TabBarIcon({ name, color }: TabBarIconProps) {
  const icon = ICONS[name];
  return (
    <SymbolView
      name={{
        ios: icon.ios as never,
        android: icon.android as never,
        web: icon.web as never,
      }}
      size={22}
      tintColor={color}
    />
  );
}
