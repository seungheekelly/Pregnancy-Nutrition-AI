import { create } from 'zustand';
import type { BioDigitalTwin, BioDigitalTwinInput } from '@/src/features/bio-twin/types';
import * as bioTwinService from '@/src/features/bio-twin/service';
import type { AppSettings, CapacityLevel, CheckInSymptomEntry, DailyFeeling, HydrationLogSource, MealLog, MealSlot, SymptomLogDraft } from '@/src/types';
import { setOnboardingComplete } from '@/src/lib/storage/secure';
import { scheduleCompanionLiveSync } from '@/src/features/support-circle/live-sync';
import { isCompanionLocalOnly } from '@/src/features/support-circle/writes';

function commitProfile(
  set: (partial: Partial<BioTwinState>) => void,
  profile: BioDigitalTwin | null | undefined,
  extra?: Partial<BioTwinState>
) {
  if (!profile) return;
  set({ profile, ...extra });
  scheduleCompanionLiveSync(profile);
}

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
  submitDailyCheckIn: (feeling: DailyFeeling, symptoms?: CheckInSymptomEntry[]) => Promise<void>;
  logDailySymptom: (draft: SymptomLogDraft) => Promise<void>;
  deleteDailySymptom: (entryId: string) => Promise<void>;
  dismissHydrationReminder: (slotId: string) => Promise<void>;
  logHydrationIntake: (amountMl: number, source?: HydrationLogSource) => Promise<void>;
  deleteHydrationIntake: (entryId: string) => Promise<void>;
  addMealLog: (log: Omit<MealLog, 'id'>) => Promise<string | null>;
  addMealPlanItem: (recipeId: string, slot: MealSlot, date?: Date) => Promise<void>;
  addCustomMealPlanItem: (title: string, slot: MealSlot, date?: Date) => Promise<void>;
  removeMealPlanItem: (itemId: string) => Promise<void>;
  updateMealPlanItemSlot: (itemId: string, slot: MealSlot) => Promise<void>;
  saveMeal: (recipeId: string, defaultSlot: MealSlot) => Promise<void>;
  unsaveMeal: (recipeId: string) => Promise<void>;
  updateMealLogSlot: (mealId: string, mealSlot: MealSlot) => Promise<void>;
  updateMealLog: (
    mealId: string,
    patch: Partial<
      Pick<MealLog, 'mealSlot' | 'loggedAt' | 'inferredItems' | 'imageUri' | 'macros' | 'title' | 'fdcNutrients'>
    >
  ) => Promise<void>;
  deleteMealLog: (mealId: string) => Promise<void>;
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
      scheduleCompanionLiveSync(profile);
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Failed to initialize', isLoading: false, isInitialized: true });
    }
  },

  loadProfile: async () => {
    set({ isLoading: true, error: null });
    try {
      const profile = await bioTwinService.getProfile();
      set({ profile, isLoading: false });
      scheduleCompanionLiveSync(profile);
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Failed to load profile', isLoading: false });
    }
  },

  saveProfile: async (input) => {
    set({ isLoading: true, error: null });
    try {
      const profile = await bioTwinService.saveProfile(input);
      commitProfile(set, profile, { isLoading: false });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Failed to save profile', isLoading: false });
    }
  },

  updateSettings: async (settings) => {
    const updated = await bioTwinService.updateProfileSettings(settings);
    if (updated) commitProfile(set, updated);
  },

  setCapacityLevel: async (level) => {
    const updated = await bioTwinService.updateCapacityLevel(level);
    if (updated) commitProfile(set, updated);
  },

  submitDailyCheckIn: async (feeling, symptoms = []) => {
    const updated = await bioTwinService.submitDailyCheckIn(feeling, symptoms);
    if (updated) commitProfile(set, updated);
  },

  logDailySymptom: async (draft) => {
    const updated = await bioTwinService.logDailySymptom(draft);
    if (updated) commitProfile(set, updated);
  },

  deleteDailySymptom: async (entryId) => {
    const updated = await bioTwinService.deleteDailySymptom(entryId);
    if (updated) commitProfile(set, updated);
  },

  dismissHydrationReminder: async (slotId) => {
    const updated = await bioTwinService.dismissHydrationReminder(slotId);
    if (updated) commitProfile(set, updated);
  },

  logHydrationIntake: async (amountMl, source = 'custom') => {
    const updated = await bioTwinService.logHydrationIntake(amountMl, source);
    if (updated) commitProfile(set, updated);
  },

  deleteHydrationIntake: async (entryId) => {
    const updated = await bioTwinService.deleteHydrationIntake(entryId);
    if (updated) commitProfile(set, updated);
  },

  addMealLog: async (log) => {
    if (isCompanionLocalOnly()) return null;
    const updated = await bioTwinService.addMealLog(log);
    if (updated) {
      commitProfile(set, updated.profile);
      return updated.id;
    }
    return null;
  },

  addMealPlanItem: async (recipeId, slot, date) => {
    if (isCompanionLocalOnly()) return;
    const updated = await bioTwinService.addMealPlanItem(recipeId, slot, date);
    if (updated) commitProfile(set, updated);
  },

  addCustomMealPlanItem: async (title, slot, date) => {
    if (isCompanionLocalOnly()) return;
    const updated = await bioTwinService.addCustomMealPlanItem(title, slot, date);
    if (updated) commitProfile(set, updated);
  },

  removeMealPlanItem: async (itemId) => {
    if (isCompanionLocalOnly()) return;
    const updated = await bioTwinService.removeMealPlanItem(itemId);
    if (updated) commitProfile(set, updated);
  },

  updateMealPlanItemSlot: async (itemId, slot) => {
    if (isCompanionLocalOnly()) return;
    const updated = await bioTwinService.updateMealPlanItemSlotForProfile(itemId, slot);
    if (updated) commitProfile(set, updated);
  },

  saveMeal: async (recipeId, defaultSlot) => {
    if (isCompanionLocalOnly()) return;
    const updated = await bioTwinService.saveMeal(recipeId, defaultSlot);
    if (updated) commitProfile(set, updated);
  },

  unsaveMeal: async (recipeId) => {
    if (isCompanionLocalOnly()) return;
    const updated = await bioTwinService.unsaveMeal(recipeId);
    if (updated) commitProfile(set, updated);
  },

  updateMealLogSlot: async (mealId, mealSlot) => {
    if (isCompanionLocalOnly()) return;
    const updated = await bioTwinService.updateMealLogSlot(mealId, mealSlot);
    if (updated) commitProfile(set, updated);
  },

  updateMealLog: async (mealId, patch) => {
    if (isCompanionLocalOnly()) return;
    const updated = await bioTwinService.updateMealLog(mealId, patch);
    if (updated) commitProfile(set, updated);
  },

  deleteMealLog: async (mealId) => {
    if (isCompanionLocalOnly()) return;
    const updated = await bioTwinService.deleteMealLog(mealId);
    if (updated) commitProfile(set, updated);
  },

  completeOnboarding: async (input) => {
    const profile = await bioTwinService.saveProfile({
      ...input,
      settings: { ...input.settings, onboardingComplete: true },
    });
    await setOnboardingComplete(true);
    commitProfile(set, profile);
  },

  saveProfileProgress: async (input) => {
    set({ isLoading: true, error: null });
    try {
      const profile = await bioTwinService.saveProfile({
        ...input,
        settings: { ...input.settings, onboardingComplete: true },
      });
      await setOnboardingComplete(true);
      commitProfile(set, profile, { isLoading: false });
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
