import { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';

import { Screen } from '@/src/components/layout/Screen';
import { AddToPlanSheet } from '@/src/components/meals/AddToPlanSheet';
import { MealDetail } from '@/src/components/meals/MealDetail';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors } from '@/src/constants/design';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import { parseLocalDateKey } from '@/src/features/home/check-in-constants';
import {
  defaultSlotForRecipe,
  getHydratedRecipeById,
  getMealPlanItems,
  isMealSaved,
  isRecipe,
  plannedSlotsForRecipe,
  recipeSlots,
} from '@/src/features/meals/recipe-catalog';
import {
  getRecommendationById,
  getWhyHelpsForRecommendation,
} from '@/src/features/recommendations/service';

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default function RecipeScreen() {
  const { id, date: dateParam } = useLocalSearchParams<{
    id: string;
    date?: string | string[];
  }>();
  const profile = useBioTwinStore((s) => s.profile);
  const addMealPlanItem = useBioTwinStore((s) => s.addMealPlanItem);
  const saveMeal = useBioTwinStore((s) => s.saveMeal);
  const unsaveMeal = useBioTwinStore((s) => s.unsaveMeal);
  const [slotSheetOpen, setSlotSheetOpen] = useState(false);
  const planDate = parseLocalDateKey(firstParam(dateParam) ?? '') ?? new Date();

  const rec =
    getHydratedRecipeById(id ?? '') ?? getRecommendationById(id ?? '');
  const why = rec ? getWhyHelpsForRecommendation(rec) : null;
  const slots = rec ? recipeSlots(rec) : [];
  const planItems = profile ? getMealPlanItems(profile, planDate) : [];
  const plannedSlots = rec ? plannedSlotsForRecipe(planItems, rec.id) : [];
  const canPlan = rec ? isRecipe(rec) : false;
  const saved = rec ? isMealSaved(profile?.settings.savedMeals, rec.id) : false;

  const handleAddToPlan = () => {
    if (!rec) return;
    const remaining = slots.filter((slot) => !plannedSlots.includes(slot));
    if (remaining.length === 1) {
      void addMealPlanItem(rec.id, remaining[0], planDate);
      return;
    }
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
        onAddToPlan={handleAddToPlan}
        onToggleSave={() => {
          if (saved) {
            void unsaveMeal(rec.id);
            return;
          }
          void saveMeal(rec.id, defaultSlotForRecipe(rec));
        }}
      />

      <AddToPlanSheet
        visible={slotSheetOpen}
        recipe={rec}
        plannedSlots={plannedSlots}
        onSelect={(slot) => {
          void addMealPlanItem(rec.id, slot, planDate);
          setSlotSheetOpen(false);
        }}
        onClose={() => setSlotSheetOpen(false)}
      />
    </Screen>
  );
}
