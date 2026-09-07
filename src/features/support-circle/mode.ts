import { create } from 'zustand';

import { getAccountRole } from '@/src/features/auth/service';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import {
  addCustomItemToMealPlans,
  addItemToMealPlans,
  addSavedMeal,
  removeItemFromMealPlans,
  removeSavedMeal,
  updateMealPlanItemSlot,
} from '@/src/features/meals/recipe-catalog';
import { persistMealLogImageForStorage } from '@/src/features/onboarding/image-utils';
import { fetchCompanionSession, restoreCompanionSession } from '@/src/features/support-circle/remote';
import { isCompanionPath } from '@/src/features/support-circle/route';
import {
  getCompanionSession,
  setCompanionSession,
  type CompanionSession,
} from '@/src/features/support-circle/session';
import {
  applyCompanionOverlay,
  emptyCompanionOverlay,
  profileFromCompanionSnapshot,
  type CompanionOverlay,
} from '@/src/features/support-circle/snapshot';
import { setCompanionLocalOnly } from '@/src/features/support-circle/writes';
import type { BioDigitalTwin, MealLog, MealPlanItem, MealSlot, SupportCircleFeatureId } from '@/src/types';

interface CompanionModeState {
  ready: boolean;
  active: boolean;
  session: CompanionSession | null;
  overlay: CompanionOverlay;
  profile: BioDigitalTwin | null;
  hydrate: (pathname?: string | null) => Promise<void>;
  refreshLive: () => Promise<void>;
  addMealPlanItem: (recipeId: string, slot: MealSlot, date?: Date) => Promise<void>;
  addCustomMealPlanItem: (title: string, slot: MealSlot, date?: Date) => Promise<void>;
  removeMealPlanItem: (itemId: string) => Promise<void>;
  updateMealPlanItemSlot: (itemId: string, slot: MealSlot) => Promise<void>;
  saveMeal: (recipeId: string, defaultSlot: MealSlot) => Promise<void>;
  unsaveMeal: (recipeId: string) => Promise<void>;
  addMealLog: (log: Omit<MealLog, 'id'>) => Promise<string | null>;
  updateMealLog: (
    mealId: string,
    patch: Partial<
      Pick<MealLog, 'mealSlot' | 'loggedAt' | 'inferredItems' | 'imageUri' | 'macros' | 'title' | 'fdcNutrients'>
    >
  ) => Promise<void>;
  deleteMealLog: (mealId: string) => Promise<void>;
}

function companionMealId(): string {
  return `companion-${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function profileFromSession(
  session: CompanionSession | null,
  overlay: CompanionOverlay
): BioDigitalTwin | null {
  if (!session) return null;
  return applyCompanionOverlay(profileFromCompanionSnapshot(session.snapshot), overlay);
}

export const useCompanionModeStore = create<CompanionModeState>((set, get) => {
  function commitOverlay(overlay: CompanionOverlay) {
    const session = get().session;
    const profile = profileFromSession(session, overlay);
    set({ overlay, profile });
    if (!session) return;
    void setCompanionSession({ ...session, overlay });
  }

  async function pullRemote(session: CompanionSession) {
    const fetched = await fetchCompanionSession(session.inviteCode);
    if (!fetched || !get().active) return;
    const overlay = get().overlay;
    const nextSnapshot = {
      ...fetched.snapshot,
      weekOfPregnancy: fetched.snapshot.weekOfPregnancy ?? session.snapshot.weekOfPregnancy,
      trimester: fetched.snapshot.trimester ?? session.snapshot.trimester,
    };
    const nextAccess = fetched.access ?? session.access;
    if (
      JSON.stringify(nextSnapshot) === JSON.stringify(session.snapshot) &&
      JSON.stringify(nextAccess) === JSON.stringify(session.access)
    ) {
      return;
    }
    const updated: CompanionSession = {
      ...session,
      snapshot: nextSnapshot,
      access: nextAccess,
      overlay,
    };
    await setCompanionSession(updated);
    if (!get().active) return;
    set({
      session: updated,
      overlay,
      profile: profileFromSession(updated, overlay),
    });
  }

  return {
    ready: false,
    active: false,
    session: null,
    overlay: emptyCompanionOverlay(),
    profile: null,

    hydrate: async (pathname) => {
      const onCompanionRoute = isCompanionPath(pathname) || isCompanionPath();
      setCompanionLocalOnly(onCompanionRoute);
      if (!onCompanionRoute) {
        set({
          ready: true,
          active: false,
          session: null,
          overlay: emptyCompanionOverlay(),
          profile: null,
        });
        return;
      }

      const existingLive = get().active ? get().session : null;
      if (existingLive) {
        await pullRemote(existingLive);
        return;
      }

      set({ active: true, profile: get().profile });

      const role = await getAccountRole();
      const existing = await getCompanionSession();
      const session = existing ?? (role === 'companion' ? await restoreCompanionSession() : null);
      const overlay = session?.overlay ?? get().overlay ?? emptyCompanionOverlay();
      const companionProfile = profileFromSession(session, overlay);

      set({
        ready: true,
        active: true,
        session,
        overlay,
        profile: companionProfile,
      });

      if (!session) return;
      await pullRemote(session);
    },

    refreshLive: async () => {
      const { active, session } = get();
      if (!active || !session) return;
      await pullRemote(session);
    },

    addMealPlanItem: async (recipeId, slot, date) => {
      const overlay = get().overlay;
      commitOverlay({
        ...overlay,
        mealPlans: addItemToMealPlans(overlay.mealPlans, recipeId, slot, date),
      });
    },

    addCustomMealPlanItem: async (title, slot, date) => {
      const overlay = get().overlay;
      commitOverlay({
        ...overlay,
        mealPlans: addCustomItemToMealPlans(overlay.mealPlans, title, slot, date),
      });
    },

    removeMealPlanItem: async (itemId) => {
      const overlay = get().overlay;
      const inOverlay = Object.values(overlay.mealPlans).some((items) =>
        items.some((item) => item.id === itemId)
      );
      commitOverlay({
        ...overlay,
        mealPlans: inOverlay ? removeItemFromMealPlans(overlay.mealPlans, itemId) : overlay.mealPlans,
        removedPlanItemIds: inOverlay
          ? overlay.removedPlanItemIds
          : [...overlay.removedPlanItemIds, itemId],
      });
    },

    updateMealPlanItemSlot: async (itemId, slot) => {
      const overlay = get().overlay;
      const inOverlay = Object.values(overlay.mealPlans).some((items) =>
        items.some((item) => item.id === itemId)
      );
      if (inOverlay) {
        commitOverlay({
          ...overlay,
          mealPlans: updateMealPlanItemSlot(overlay.mealPlans, itemId, slot),
        });
        return;
      }
      const profile = get().profile;
      let source: MealPlanItem | undefined;
      let dateKey: string | undefined;
      for (const [key, items] of Object.entries(profile?.settings.mealPlans ?? {})) {
        const item = items.find((entry) => entry.id === itemId);
        if (item) {
          source = item;
          dateKey = key;
          break;
        }
      }
      if (!source || !dateKey) return;
      commitOverlay({
        ...overlay,
        removedPlanItemIds: overlay.removedPlanItemIds.includes(itemId)
          ? overlay.removedPlanItemIds
          : [...overlay.removedPlanItemIds, itemId],
        mealPlans: {
          ...overlay.mealPlans,
          [dateKey]: [...(overlay.mealPlans[dateKey] ?? []), { ...source, slot }],
        },
      });
    },

    saveMeal: async (recipeId, defaultSlot) => {
      const overlay = get().overlay;
      commitOverlay({
        ...overlay,
        savedMeals: addSavedMeal(overlay.savedMeals, recipeId, defaultSlot),
      });
    },

    unsaveMeal: async (recipeId) => {
      const overlay = get().overlay;
      commitOverlay({
        ...overlay,
        savedMeals: removeSavedMeal(overlay.savedMeals, recipeId),
      });
    },

    addMealLog: async (log) => {
      const id = companionMealId();
      const imageUri = await persistMealLogImageForStorage(log.imageUri, id);
      const overlay = get().overlay;
      commitOverlay({
        ...overlay,
        mealLogs: [...overlay.mealLogs, { ...log, id, imageUri }],
      });
      return id;
    },

    updateMealLog: async (mealId, patch) => {
      const overlay = get().overlay;
      const inOverlay = overlay.mealLogs.some((meal) => meal.id === mealId);
      if (!inOverlay) return;
      commitOverlay({
        ...overlay,
        mealLogs: overlay.mealLogs.map((meal) => (meal.id === mealId ? { ...meal, ...patch } : meal)),
      });
    },

    deleteMealLog: async (mealId) => {
      const overlay = get().overlay;
      const inOverlay = overlay.mealLogs.some((meal) => meal.id === mealId);
      commitOverlay({
        ...overlay,
        mealLogs: inOverlay ? overlay.mealLogs.filter((meal) => meal.id !== mealId) : overlay.mealLogs,
        removedMealLogIds: inOverlay
          ? overlay.removedMealLogIds
          : [...overlay.removedMealLogIds, mealId],
      });
    },
  };
});

/** Local mom profile, or the shared companion snapshot. Companion login never reads her on-device record. */
export function useDashboardProfile(): BioDigitalTwin | null {
  const local = useBioTwinStore((s) => s.profile);
  const active = useCompanionModeStore((s) => s.active);
  const companionProfile = useCompanionModeStore((s) => s.profile);
  if (active) return companionProfile;
  return local;
}

export function useCompanionAccess() {
  const ready = useCompanionModeStore((s) => s.ready);
  const active = useCompanionModeStore((s) => s.active);
  const session = useCompanionModeStore((s) => s.session);
  const access = session?.access;

  return {
    ready,
    active,
    firstName: session?.snapshot.firstName?.trim() || 'there',
    companionName: session?.snapshot.companionName?.trim() || '',
    canView: (featureId: SupportCircleFeatureId) =>
      !active || (access?.[featureId] ?? 'hidden') !== 'hidden',
    canEdit: (featureId: SupportCircleFeatureId) => !active || access?.[featureId] === 'edit',
  };
}

/** Meal writes go to the companion overlay on /companion, never Amanda's SQLite. */
export function useDashboardMealActions() {
  const active = useCompanionModeStore((s) => s.active);
  const companion = useCompanionModeStore();
  const addMealPlanItem = useBioTwinStore((s) => s.addMealPlanItem);
  const addCustomMealPlanItem = useBioTwinStore((s) => s.addCustomMealPlanItem);
  const removeMealPlanItem = useBioTwinStore((s) => s.removeMealPlanItem);
  const updateMealPlanItemSlotAction = useBioTwinStore((s) => s.updateMealPlanItemSlot);
  const saveMeal = useBioTwinStore((s) => s.saveMeal);
  const unsaveMeal = useBioTwinStore((s) => s.unsaveMeal);
  const addMealLog = useBioTwinStore((s) => s.addMealLog);
  const updateMealLog = useBioTwinStore((s) => s.updateMealLog);
  const deleteMealLog = useBioTwinStore((s) => s.deleteMealLog);

  if (active) {
    return {
      addMealPlanItem: companion.addMealPlanItem,
      addCustomMealPlanItem: companion.addCustomMealPlanItem,
      removeMealPlanItem: companion.removeMealPlanItem,
      updateMealPlanItemSlot: companion.updateMealPlanItemSlot,
      saveMeal: companion.saveMeal,
      unsaveMeal: companion.unsaveMeal,
      addMealLog: companion.addMealLog,
      updateMealLog: companion.updateMealLog,
      deleteMealLog: companion.deleteMealLog,
    };
  }

  return {
    addMealPlanItem,
    addCustomMealPlanItem,
    removeMealPlanItem,
    updateMealPlanItemSlot: updateMealPlanItemSlotAction,
    saveMeal,
    unsaveMeal,
    addMealLog,
    updateMealLog,
    deleteMealLog,
  };
}
