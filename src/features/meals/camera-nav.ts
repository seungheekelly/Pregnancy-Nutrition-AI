import { create } from 'zustand';

type TabRouteName = 'index' | 'meals' | 'ask' | 'profile' | 'log' | 'learn';

interface CameraNavState {
  /** Tab the user was on before opening the camera. */
  returnTab: Exclude<TabRouteName, 'log' | 'learn'> | null;
  /** Most recently logged meal — used to focus the calendar. */
  lastLoggedMealId: string | null;
  /** Scan mode to restore when returning from retake. */
  scanMode: 'food' | 'label';
  setReturnTab: (tab: string | undefined) => void;
  consumeReturnTab: () => Exclude<TabRouteName, 'log' | 'learn'>;
  setLastLoggedMealId: (id: string | null) => void;
  setScanMode: (mode: 'food' | 'label') => void;
}

const FALLBACK_TAB: Exclude<TabRouteName, 'log' | 'learn'> = 'index';
const VALID_RETURN_TABS = new Set(['index', 'meals', 'ask', 'profile']);

export const useCameraNavStore = create<CameraNavState>((set, get) => ({
  returnTab: null,
  lastLoggedMealId: null,
  scanMode: 'food',
  setReturnTab: (tab) => {
    if (tab && VALID_RETURN_TABS.has(tab)) {
      set({ returnTab: tab as Exclude<TabRouteName, 'log' | 'learn'> });
    }
  },
  consumeReturnTab: () => {
    const tab = get().returnTab ?? FALLBACK_TAB;
    set({ returnTab: null });
    return tab;
  },
  setLastLoggedMealId: (id) => set({ lastLoggedMealId: id }),
  setScanMode: (mode) => set({ scanMode: mode }),
}));
