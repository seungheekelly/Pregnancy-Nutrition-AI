import { useAppRouter } from '@/src/lib/app-router';
import { SymbolView } from 'expo-symbols';
import { useLayoutEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { SuggestionPhoto } from '@/src/components/home/SuggestionCard';
import { APP_MODAL_HOST_ID } from '@/src/components/layout/modal-host';
import { HeartIcon } from '@/src/components/meals/HeartIcon';
import { PlusIcon } from '@/src/components/meals/PlusIcon';
import { RecipeTags } from '@/src/components/meals/RecipeTags';
import { AppModal } from '@/src/components/ui/AppModal';
import { useOverlayPortal } from '@/src/components/ui/OverlayPortal';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, radius, shadows, spacing } from '@/src/constants/design';
import { getLocalDateKey } from '@/src/features/home/check-in-constants';
import { MEAL_SLOT_LABELS, MEAL_SLOT_OPTIONS } from '@/src/features/meals/day-log';
import { defaultSlotForRecipe, recipeSlots } from '@/src/features/meals/recipe-catalog';
import type { MealSlot, Recommendation } from '@/src/types';

const SLOT_MENU_WIDTH = 176;
const SLOT_MENU_ITEM_HEIGHT = 44;
const SLOT_MENU_REMOVE_HEIGHT = 40;
const SLOT_MENU_LABELS: Record<MealSlot, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snacks',
};

function slotMenuHeight(showRemove: boolean) {
  return MEAL_SLOT_OPTIONS.length * SLOT_MENU_ITEM_HEIGHT + (showRemove ? SLOT_MENU_REMOVE_HEIGHT : 0);
}

function hostFrame(): { x: number; y: number; width?: number; height?: number } {
  if (Platform.OS !== 'web' || typeof document === 'undefined') {
    return { x: 0, y: 0 };
  }
  const host = document.getElementById(APP_MODAL_HOST_ID);
  if (!host) return { x: 0, y: 0 };
  const rect = host.getBoundingClientRect();
  return { x: rect.left, y: rect.top, width: rect.width, height: rect.height };
}

function SlotMenuPopover({
  menuAnchor,
  selectedSlots,
  onSelect,
  onClose,
  onRemove,
}: {
  menuAnchor: { x: number; y: number; width: number; height: number };
  selectedSlots: MealSlot[];
  onSelect: (slot: MealSlot) => void;
  onClose: () => void;
  onRemove?: () => void;
}) {
  const setPortal = useOverlayPortal();
  const callbacksRef = useRef({ onSelect, onClose, onRemove });
  callbacksRef.current = { onSelect, onClose, onRemove };

  const layer = (
    <SlotMenuPopoverLayer
      menuAnchor={menuAnchor}
      selectedSlots={selectedSlots}
      onSelect={(slot) => callbacksRef.current.onSelect(slot)}
      onClose={() => callbacksRef.current.onClose()}
      onRemove={
        callbacksRef.current.onRemove
          ? () => callbacksRef.current.onRemove?.()
          : undefined
      }
    />
  );

  const selectedKey = selectedSlots.join(',');
  const showRemove = Boolean(onRemove);
  useLayoutEffect(() => {
    if (!setPortal) return;
    setPortal(
      <SlotMenuPopoverLayer
        menuAnchor={menuAnchor}
        selectedSlots={selectedSlots}
        onSelect={(slot) => callbacksRef.current.onSelect(slot)}
        onClose={() => callbacksRef.current.onClose()}
        onRemove={
          showRemove ? () => callbacksRef.current.onRemove?.() : undefined
        }
      />
    );
    return () => setPortal(null);
    // selectedSlots is represented by selectedKey so array identity does not retrigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- menuAnchor fields and selectedKey
  }, [
    setPortal,
    menuAnchor.x,
    menuAnchor.y,
    menuAnchor.width,
    menuAnchor.height,
    selectedKey,
    showRemove,
  ]);

  if (setPortal) return null;

  return (
    <AppModal visible transparent onRequestClose={onClose}>
      {layer}
    </AppModal>
  );
}

function SlotMenuPopoverLayer({
  menuAnchor,
  selectedSlots,
  onSelect,
  onClose,
  onRemove,
}: {
  menuAnchor: { x: number; y: number; width: number; height: number };
  selectedSlots: MealSlot[];
  onSelect: (slot: MealSlot) => void;
  onClose: () => void;
  onRemove?: () => void;
}) {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const frame = hostFrame();
  const screenWidth = frame.width ?? windowWidth;
  const screenHeight = frame.height ?? windowHeight;
  const menuHeight = slotMenuHeight(Boolean(onRemove));
  const menuLeft = Math.max(
    spacing.sm,
    Math.min(
      menuAnchor.x + menuAnchor.width - SLOT_MENU_WIDTH,
      screenWidth - SLOT_MENU_WIDTH - spacing.sm
    )
  );
  const menuBelow = menuAnchor.y + menuAnchor.height + spacing.xs;
  const menuTop =
    menuBelow + menuHeight > screenHeight - spacing.sm
      ? Math.max(spacing.sm, menuAnchor.y - menuHeight - spacing.xs)
      : menuBelow;

  return (
    <View style={styles.menuLayer} pointerEvents="box-none">
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Dismiss" />
      <Pressable
        onPress={onClose}
        style={{
          position: 'absolute',
          top: menuAnchor.y,
          left: menuAnchor.x,
          width: menuAnchor.width,
          height: menuAnchor.height,
        }}
        accessibilityLabel="Dismiss"
      />
      <View style={[styles.slotMenu, { top: menuTop, left: menuLeft }]}>
        {MEAL_SLOT_OPTIONS.map((slot, index) => {
          const selected = selectedSlots.includes(slot);
          const last = index === MEAL_SLOT_OPTIONS.length - 1 && !onRemove;
          return (
            <Pressable
              key={slot}
              onPress={() => {
                onSelect(slot);
                onClose();
              }}
              style={({ pressed }) => [
                styles.slotMenuItem,
                last && styles.slotMenuItemLast,
                pressed && styles.actionPressed,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={SLOT_MENU_LABELS[slot]}
            >
              <View style={styles.slotCheck}>
                {selected ? (
                  <SymbolView
                    name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                    size={14}
                    weight="medium"
                    tintColor={colors.plus}
                  />
                ) : null}
              </View>
              <ThemedText variant="bodySmall">{SLOT_MENU_LABELS[slot]}</ThemedText>
            </Pressable>
          );
        })}
        {onRemove ? (
          <Pressable
            onPress={() => {
              onRemove();
              onClose();
            }}
            style={({ pressed }) => [styles.slotMenuRemove, pressed && styles.actionPressed]}
            accessibilityRole="button"
            accessibilityLabel={copy.curatedMeals.removeFromPlanLink}
          >
            <ThemedText variant="caption" style={styles.slotMenuRemoveText}>
              {copy.curatedMeals.removeFromPlanLink}
            </ThemedText>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

function useSlotMenuAnchor() {
  const triggerRef = useRef<View>(null);
  const skipOpenRef = useRef(false);
  const [menuAnchor, setMenuAnchor] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);

  const closeMenu = () => {
    skipOpenRef.current = true;
    setMenuAnchor(null);
    setTimeout(() => {
      skipOpenRef.current = false;
    }, 200);
  };

  const toggleMenu = () => {
    if (skipOpenRef.current) return;
    if (menuAnchor) {
      closeMenu();
      return;
    }
    triggerRef.current?.measureInWindow((x, y, width, height) => {
      if (width === 0 && height === 0) return;
      const frame = hostFrame();
      setMenuAnchor({
        x: x - frame.x,
        y: y - frame.y,
        width,
        height,
      });
    });
  };

  return { triggerRef, menuAnchor, toggleMenu, closeMenu };
}

function PlanSlotActions({
  currentSlot,
  onChangeSlot,
  onRemove,
}: {
  currentSlot: MealSlot;
  onChangeSlot: (slot: MealSlot) => void;
  onRemove?: () => void;
}) {
  const { triggerRef, menuAnchor, toggleMenu, closeMenu } = useSlotMenuAnchor();

  return (
    <View style={styles.actions}>
      <View ref={triggerRef} collapsable={false}>
        <Pressable
          onPress={toggleMenu}
          style={({ pressed }) => [styles.iconButton, pressed && styles.actionPressed]}
          accessibilityRole="button"
          accessibilityState={{ expanded: menuAnchor != null }}
          accessibilityLabel={copy.curatedMeals.changeSlot}
        >
          <SymbolView
            name={{ ios: 'pencil', android: 'edit', web: 'edit' }}
            size={16}
            tintColor={colors.plus}
          />
        </Pressable>
      </View>
      {onRemove ? (
        <Pressable
          onPress={onRemove}
          style={({ pressed }) => [styles.iconButton, pressed && styles.actionPressed]}
          accessibilityRole="button"
          accessibilityLabel={copy.curatedMeals.removeFromPlan}
        >
          <SymbolView
            name={{ ios: 'trash', android: 'delete_outline', web: 'delete_outline' }}
            size={16}
            tintColor={colors.textMuted}
          />
        </Pressable>
      ) : null}
      {menuAnchor ? (
        <SlotMenuPopover
          menuAnchor={menuAnchor}
          selectedSlots={[currentSlot]}
          onSelect={onChangeSlot}
          onClose={closeMenu}
          onRemove={onRemove}
        />
      ) : null}
    </View>
  );
}

function AddToPlanControl({
  planned,
  labeled,
  selectedSlots,
  onAdd,
  onRemove,
}: {
  planned: boolean;
  labeled: boolean;
  selectedSlots: MealSlot[];
  onAdd: (slot: MealSlot) => void;
  onRemove?: () => void;
}) {
  const { triggerRef, menuAnchor, toggleMenu, closeMenu } = useSlotMenuAnchor();
  const expanded = menuAnchor != null;

  return (
    <>
      <View ref={triggerRef} collapsable={false}>
        {labeled ? (
          <Pressable
            onPress={toggleMenu}
            style={({ pressed }) => [
              styles.pill,
              planned && styles.pillActive,
              pressed && styles.actionPressed,
            ]}
            accessibilityRole="button"
            accessibilityState={{ expanded }}
            accessibilityLabel={planned ? copy.curatedMeals.addedToPlan : copy.curatedMeals.addToPlan}
          >
            <ThemedText variant="caption" style={styles.pillText}>
              {planned ? copy.curatedMeals.addedToPlan : copy.curatedMeals.addToPlan}
            </ThemedText>
          </Pressable>
        ) : (
          <Pressable
            onPress={toggleMenu}
            style={({ pressed }) => [styles.iconButton, pressed && styles.actionPressed]}
            accessibilityRole="button"
            accessibilityState={{ expanded }}
            accessibilityLabel={copy.curatedMeals.addToPlan}
          >
            {planned ? (
              <SymbolView
                name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                size={16}
                weight="medium"
                tintColor={colors.plus}
              />
            ) : (
              <PlusIcon size={16} />
            )}
          </Pressable>
        )}
      </View>
      {menuAnchor ? (
        <SlotMenuPopover
          menuAnchor={menuAnchor}
          selectedSlots={selectedSlots}
          onSelect={onAdd}
          onClose={closeMenu}
          onRemove={onRemove}
        />
      ) : null}
    </>
  );
}

interface RecipePlanRowProps {
  recipe: Recommendation;
  planned?: boolean;
  plannedSlots?: MealSlot[];
  planDate?: Date;
  saved?: boolean;
  labeled?: boolean;
  currentSlot?: MealSlot;
  onAdd?: (slot: MealSlot) => void;
  onRemove?: () => void;
  onChangeSlot?: (slot: MealSlot) => void;
  onToggleSave?: () => void;
}

export function RecipePlanRow({
  recipe,
  planned = false,
  plannedSlots = [],
  planDate,
  saved = false,
  labeled = false,
  currentSlot,
  onAdd,
  onRemove,
  onChangeSlot,
  onToggleSave,
}: RecipePlanRowProps) {
  const { push } = useAppRouter();
  const slots = recipeSlots(recipe);
  const slotLabel = slots.map((slot: MealSlot) => MEAL_SLOT_LABELS[slot]).join(' · ');
  const menuSlots = plannedSlots.length > 0 ? plannedSlots : [defaultSlotForRecipe(recipe)];
  const menuRemove = plannedSlots.length > 0 ? onRemove : undefined;

  const goToRecipe = () =>
    push({
      pathname: '/recipe/[id]',
      params: planDate
        ? { id: recipe.id, date: getLocalDateKey(planDate) }
        : { id: recipe.id },
    });

  return (
    <View style={styles.row}>
      <View style={styles.main}>
        <Pressable
          onPress={goToRecipe}
          style={({ pressed }) => pressed && styles.pressed}
          accessibilityRole="button"
          accessibilityLabel={recipe.title}
        >
          <SuggestionPhoto recommendation={recipe} size={72} cornerRadius={radius.md} />
        </Pressable>
        <View style={styles.copy}>
          <Pressable onPress={goToRecipe} style={({ pressed }) => pressed && styles.pressed}>
            <ThemedText variant="body">{recipe.title}</ThemedText>
          </Pressable>
          {onAdd ? (
            <ThemedText variant="caption" muted numberOfLines={1}>
              {slotLabel}
              {recipe.prepTime ? ` · ${recipe.prepTime}` : ''}
            </ThemedText>
          ) : recipe.prepTime ? (
            <ThemedText variant="caption" muted numberOfLines={1}>
              {recipe.prepTime}
            </ThemedText>
          ) : null}
          <RecipeTags
            recipe={recipe}
            compact
            dense
            fallback={
              <ThemedText variant="bodySmall" muted numberOfLines={2}>
                {recipe.description}
              </ThemedText>
            }
          />
          {labeled && (onToggleSave || onAdd) ? (
            <View style={styles.pills}>
              {onToggleSave ? (
                <Pressable
                  onPress={onToggleSave}
                  style={({ pressed }) => [styles.pill, saved && styles.pillActive, pressed && styles.actionPressed]}
                  accessibilityRole="button"
                  accessibilityLabel={saved ? copy.curatedMeals.savedMeal : copy.curatedMeals.saveMeal}
                >
                  <HeartIcon filled={saved} size={12} />
                  <ThemedText variant="caption" style={styles.pillText}>
                    {saved ? copy.curatedMeals.savedMeal : copy.curatedMeals.saveMeal}
                  </ThemedText>
                </Pressable>
              ) : null}
              {onAdd ? (
                <AddToPlanControl
                  planned={planned}
                  labeled
                  selectedSlots={menuSlots}
                  onAdd={onAdd}
                  onRemove={menuRemove}
                />
              ) : null}
            </View>
          ) : null}
        </View>
      </View>
      {labeled ? null : onChangeSlot && currentSlot ? (
        <PlanSlotActions currentSlot={currentSlot} onChangeSlot={onChangeSlot} onRemove={onRemove} />
      ) : (
      <View style={styles.actions}>
        {onToggleSave ? (
          <Pressable
            onPress={onToggleSave}
            style={({ pressed }) => [styles.iconButton, pressed && styles.actionPressed]}
            accessibilityRole="button"
            accessibilityLabel={saved ? 'Unsave meal' : 'Save meal'}
          >
            <HeartIcon filled={saved} size={16} style={styles.heartIcon} />
          </Pressable>
        ) : null}
        {onAdd ? (
          <AddToPlanControl
            planned={planned}
            labeled={false}
            selectedSlots={menuSlots}
            onAdd={onAdd}
            onRemove={menuRemove}
          />
        ) : null}
        {onRemove && !onAdd ? (
          <Pressable
            onPress={onRemove}
            style={({ pressed }) => [styles.iconButton, pressed && styles.actionPressed]}
            accessibilityRole="button"
            accessibilityLabel={copy.curatedMeals.removeFromPlan}
          >
            <SymbolView
              name={{ ios: 'trash', android: 'delete_outline', web: 'delete_outline' }}
              size={16}
              tintColor={colors.textMuted}
            />
          </Pressable>
        ) : null}
      </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    backgroundColor: colors.surface,
  },
  main: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  pressed: {
    opacity: 0.92,
  },
  copy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  customMark: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    backgroundColor: colors.surfaceWarm,
    borderWidth: 1,
    borderColor: colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customMarkText: {
    color: colors.accent,
    fontSize: 22,
    lineHeight: 26,
    fontWeight: '500',
  },
  pills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    paddingTop: spacing.xs,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 5,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceWarm,
  },
  pillActive: {
    borderColor: colors.borderLight,
    backgroundColor: colors.accentLight,
  },
  pillText: {
    color: colors.accent,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  iconButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartIcon: {
    marginTop: 1,
  },
  actionPressed: {
    opacity: 0.8,
  },
  menuLayer: {
    ...StyleSheet.absoluteFill,
    zIndex: 20,
  },
  slotMenu: {
    position: 'absolute',
    width: SLOT_MENU_WIDTH,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    ...shadows.card,
  },
  slotMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: 10,
    paddingHorizontal: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  slotMenuItemLast: {
    borderBottomWidth: 0,
  },
  slotCheck: {
    width: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotMenuRemove: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: SLOT_MENU_REMOVE_HEIGHT,
    paddingHorizontal: spacing.sm,
  },
  slotMenuRemoveText: {
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
});

interface CustomPlanRowProps {
  title: string;
  currentSlot?: MealSlot;
  onRemove?: () => void;
  onAdd?: (slot: MealSlot) => void;
  onChangeSlot?: (slot: MealSlot) => void;
}

export function CustomPlanRow({ title, currentSlot, onRemove, onAdd, onChangeSlot }: CustomPlanRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.main}>
        <View style={styles.customMark}>
          <ThemedText variant="bodySmall" style={styles.customMarkText}>
            +
          </ThemedText>
        </View>
        <View style={styles.copy}>
          <ThemedText variant="body">{title}</ThemedText>
          <ThemedText variant="caption" muted>
            {copy.curatedMeals.customMealCaption}
          </ThemedText>
        </View>
      </View>
      {onChangeSlot && currentSlot ? (
        <PlanSlotActions currentSlot={currentSlot} onChangeSlot={onChangeSlot} onRemove={onRemove} />
      ) : onAdd ? (
        <View style={styles.actions}>
          <AddToPlanControl
            planned={false}
            labeled={false}
            selectedSlots={[currentSlot ?? 'breakfast']}
            onAdd={onAdd}
          />
        </View>
      ) : onRemove ? (
        <Pressable
          onPress={onRemove}
          style={({ pressed }) => [styles.iconButton, pressed && styles.actionPressed]}
          accessibilityRole="button"
          accessibilityLabel={copy.curatedMeals.removeFromPlan}
        >
          <SymbolView
            name={{ ios: 'trash', android: 'delete_outline', web: 'delete_outline' }}
            size={16}
            tintColor={colors.textMuted}
          />
        </Pressable>
      ) : null}
    </View>
  );
}
