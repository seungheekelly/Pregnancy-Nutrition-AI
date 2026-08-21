import { create } from 'zustand';

import type { MealScanResult } from '@/src/features/meals/scan-detection';

interface MealScanDraftStore {
  draft: MealScanResult | null;
  setDraft: (draft: MealScanResult) => void;
  clearDraft: () => void;
}

export const useMealScanDraft = create<MealScanDraftStore>((set) => ({
  draft: null,
  setDraft: (draft) => set({ draft }),
  clearDraft: () => set({ draft: null }),
}));
