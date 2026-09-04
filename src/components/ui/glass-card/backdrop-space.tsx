import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

export type BackdropFrame = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type GlassBackdropSpace = {
  scrollTick: number;
  onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  frame: BackdropFrame | null;
  setFrame: (frame: BackdropFrame) => void;
};

const GlassBackdropSpaceContext = createContext<GlassBackdropSpace>({
  scrollTick: 0,
  onScroll: () => undefined,
  frame: null,
  setFrame: () => undefined,
});

export function GlassBackdropSpaceProvider({ children }: { children: ReactNode }) {
  const [scrollTick, setScrollTick] = useState(0);
  const [frame, setFrame] = useState<BackdropFrame | null>(null);
  const onScroll = useCallback(() => {
    setScrollTick((n) => n + 1);
  }, []);
  const value = useMemo<GlassBackdropSpace>(
    () => ({
      scrollTick,
      onScroll,
      frame,
      setFrame,
    }),
    [frame, onScroll, scrollTick]
  );

  return (
    <GlassBackdropSpaceContext.Provider value={value}>{children}</GlassBackdropSpaceContext.Provider>
  );
}

export function useGlassBackdropSpace() {
  return useContext(GlassBackdropSpaceContext);
}
