import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';

import { Screen } from '@/src/components/layout/Screen';
import { AddToPlanSheet } from '@/src/components/meals/AddToPlanSheet';
import { MealDetail } from '@/src/components/meals/MealDetail';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors } from '@/src/constants/design';
import { parseLocalDateKey } from '@/src/features/home/check-in-constants';
import {
    defaultSlotForRecipe,
    getHydratedRecipeById,
    getMealPlanItems,
    isMealSaved,
    isRecipe,
    plannedSlotsForRecipe,
} from '@/src/features/meals/recipe-catalog';
import {
    getRecommendationById,
    getWhyHelpsForRecommendation,
} from '@/src/features/recommendations/service';
import {
    useCompanionAccess,
    useDashboardMealActions,
    useDashboardProfile,
} from '@/src/features/support-circle/mode';

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default function RecipeScreen() {
  const { id, date: dateParam } = useLocalSearchParams<{
    id: string;
    date?: string | string[];
  }>();
  const profile = useDashboardProfile();
  const { canEdit, canView } = useCompanionAccess();
  const planEditable = canEdit('mealPlan');
  const canSave = canView('mealPlan');
  const { addMealPlanItem, removeMealPlanItem, saveMeal, unsaveMeal } = useDashboardMealActions();
  const [slotSheetOpen, setSlotSheetOpen] = useState(false);
  const [sheetDate, setSheetDate] = useState(() => new Date());
  const planDate = parseLocalDateKey(firstParam(dateParam) ?? '') ?? new Date();

  const rec =
    getHydratedRecipeById(id ?? '') ?? getRecommendationById(id ?? '');
  const why = rec ? getWhyHelpsForRecommendation(rec) : null;
  const planItems = profile ? getMealPlanItems(profile, planDate) : [];
  const plannedSlots = rec ? plannedSlotsForRecipe(planItems, rec.id) : [];
  const sheetPlanItems = profile ? getMealPlanItems(profile, sheetDate) : [];
  const sheetPlannedSlots = useMemo(
    () => (rec ? plannedSlotsForRecipe(sheetPlanItems, rec.id) : []),
    [rec, sheetPlanItems]
  );
  const canPlan = rec ? isRecipe(rec) : false;
  const saved = rec ? isMealSaved(profile?.settings.savedMeals, rec.id) : false;

  const handleAddToPlan = () => {
    if (!rec) return;
    setSheetDate(planDate);
    setSlotSheetOpen(true);
  };

  if (!rec) {
    return (
      <Screen stackHeader backgroundColor={colors.surface}>
        <ThemedText variant="body" muted>
          Recipe not found.
        </ThemedText>
      </Screen>
    );
  }

  return (
    <Screen padded={false} stackHeader tabBarInset={false} backgroundColor={colors.surface}>
      <MealDetail
        rec={rec}
        why={why}
        canPlan={canPlan}
        plannedSlots={plannedSlots}
        saved={saved}
        onAddToPlan={planEditable ? handleAddToPlan : undefined}
        onToggleSave={
          canSave
            ? () => {
                if (saved) {
                  void unsaveMeal(rec.id);
                  return;
                }
                void saveMeal(rec.id, defaultSlotForRecipe(rec));
              }
            : undefined
        }
      />

      <AddToPlanSheet
        visible={slotSheetOpen}
        recipe={rec}
        plannedSlots={sheetPlannedSlots}
        planDate={sheetDate}
        onPlanDateChange={setSheetDate}
        onSelect={(slot) => {
          void addMealPlanItem(rec.id, slot, sheetDate);
          setSlotSheetOpen(false);
        }}
        onRemove={
          sheetPlannedSlots.length > 0
            ? () => {
                sheetPlanItems
                  .filter((item) => item.recipeId === rec.id)
                  .forEach((item) => void removeMealPlanItem(item.id));
                setSlotSheetOpen(false);
              }
            : undefined
        }
        onClose={() => setSlotSheetOpen(false)}
      />
    </Screen>
  );
}
