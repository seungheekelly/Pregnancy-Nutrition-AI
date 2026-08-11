import { create } from 'zustand';
import type { BioDigitalTwin, BioDigitalTwinInput } from '@/src/features/bio-twin/types';
import * as bioTwinService from '@/src/features/bio-twin/service';
import type { AppSettings, CapacityLevel, CheckInSymptomTag, DailyFeeling, MealLog } from '@/src/types';
import { setOnboardingComplete } from '@/src/lib/storage/secure';

interface BioTwinState {
  profile: BioDigitalTwin | null;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
  initialize: () => Promise<void>;
  loadProfile: () => Promise<void>;
  saveProfile: (input: BioDigitalTwinInput) => Promise<void>;
  saveProfileProgress: (input: BioDigitalTwinInput) => Promise<void>;
  updateSettings: (settings: Partial<AppSettings>) => Promise<void>;
  setCapacityLevel: (level: CapacityLevel) => Promise<void>;
  submitDailyCheckIn: (feeling: DailyFeeling, symptoms?: CheckInSymptomTag[]) => Promise<void>;
  dismissHydrationReminder: (slotId: string) => Promise<void>;
  addMealLog: (log: Omit<MealLog, 'id'>) => Promise<void>;
  completeOnboarding: (input: BioDigitalTwinInput) => Promise<void>;
  clearSession: () => void;
}

export const useBioTwinStore = create<BioTwinState>((set, get) => ({
  profile: null,
  isLoading: false,
  isInitialized: false,
  error: null,

  initialize: async () => {
    if (get().isInitialized) return;
    set({ isLoading: true, error: null });
    try {
      const profile = await bioTwinService.getProfile();
      set({ profile, isInitialized: true, isLoading: false });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Failed to initialize', isLoading: false, isInitialized: true });
    }
  },

  loadProfile: async () => {
    set({ isLoading: true, error: null });
    try {
      const profile = await bioTwinService.getProfile();
      set({ profile, isLoading: false });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Failed to load profile', isLoading: false });
    }
  },

  saveProfile: async (input) => {
    set({ isLoading: true, error: null });
    try {
      const profile = await bioTwinService.saveProfile(input);
      set({ profile, isLoading: false });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Failed to save profile', isLoading: false });
    }
  },

  updateSettings: async (settings) => {
    const updated = await bioTwinService.updateProfileSettings(settings);
    if (updated) set({ profile: updated });
  },

  setCapacityLevel: async (level) => {
    const updated = await bioTwinService.updateCapacityLevel(level);
    if (updated) set({ profile: updated });
  },

  submitDailyCheckIn: async (feeling, symptoms = []) => {
    const updated = await bioTwinService.submitDailyCheckIn(feeling, symptoms);
    if (updated) set({ profile: updated });
  },

  dismissHydrationReminder: async (slotId) => {
    const updated = await bioTwinService.dismissHydrationReminder(slotId);
    if (updated) set({ profile: updated });
  },

  addMealLog: async (log) => {
    const updated = await bioTwinService.addMealLog(log);
    if (updated) set({ profile: updated });
  },

  completeOnboarding: async (input) => {
    const profile = await bioTwinService.saveProfile({
      ...input,
      settings: { ...input.settings, onboardingComplete: true },
    });
    await setOnboardingComplete(true);
    set({ profile });
  },

  saveProfileProgress: async (input) => {
    set({ isLoading: true, error: null });
    try {
      const profile = await bioTwinService.saveProfile({
        ...input,
        settings: { ...input.settings, onboardingComplete: true },
      });
      await setOnboardingComplete(true);
      set({ profile, isLoading: false });
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : 'Failed to save profile',
        isLoading: false,
      });
      throw e;
    }
  },

  clearSession: () => set({ profile: null, error: null }),
}));
