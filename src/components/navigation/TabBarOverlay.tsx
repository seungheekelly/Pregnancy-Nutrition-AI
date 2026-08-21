import type { BottomTabBarProps } from 'expo-router/build/react-navigation/bottom-tabs/types';
import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { FloatingTabBar } from '@/src/components/navigation/FloatingTabBar';

const TabBarPropsContext = createContext<((props: BottomTabBarProps) => void) | null>(null);

/** Captures tab bar props from the navigator slot without rendering the default bar container. */
export function TabBarSlot(props: BottomTabBarProps) {
  const setProps = useContext(TabBarPropsContext);
  const propsRef = useRef(props);
  propsRef.current = props;

  useLayoutEffect(() => {
    setProps?.(propsRef.current);
  }, [props.state.index, setProps]);

  return null;
}

export function TabBarOverlayProvider({ children }: { children: ReactNode }) {
  const [tabBarProps, setTabBarProps] = useState<BottomTabBarProps | null>(null);

  return (
    <TabBarPropsContext.Provider value={setTabBarProps}>
      <View style={styles.root}>
        {children}
        {tabBarProps ? (
          <View style={styles.overlay} pointerEvents="box-none">
            <FloatingTabBar {...tabBarProps} />
          </View>
        ) : null}
      </View>
    </TabBarPropsContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    alignItems: 'stretch',
    backgroundColor: 'transparent',
    zIndex: 10,
  },
});
