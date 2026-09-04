import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';
import { StyleSheet, View } from 'react-native';

const OverlayPortalContext = createContext<((node: ReactNode | null) => void) | null>(null);

/**
 * Renders overlay children as siblings of the host content.
 * Used so popovers can sit on top of a FullWindowOverlay / in-preview sheet
 * instead of opening a nested RN Modal (which appears behind the sheet).
 */
export function OverlayPortalHost({ children }: { children: ReactNode }) {
  const [portal, setPortalState] = useState<ReactNode>(null);
  const setPortal = useCallback((node: ReactNode | null) => {
    setPortalState(node);
  }, []);

  return (
    <OverlayPortalContext.Provider value={setPortal}>
      <View style={styles.fill} pointerEvents="box-none">
        {children}
        {portal ? (
          <View style={styles.portal} pointerEvents="box-none">
            {portal}
          </View>
        ) : null}
      </View>
    </OverlayPortalContext.Provider>
  );
}

export function useOverlayPortal() {
  return useContext(OverlayPortalContext);
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  portal: {
    ...StyleSheet.absoluteFill,
    zIndex: 40,
    elevation: 40,
  },
});
