import { appReplace } from '@/src/lib/app-router';
import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { BackChevronIcon } from '@/src/components/meals/BackChevronIcon';
import {
    isFlaggedIngredient,
    PregnancySafetyBanner,
} from '@/src/components/meals/PregnancySafetyBanner';
import { ScanSuccessIcon } from '@/src/components/meals/ScanSuccessIcon';
import { ScannedPhotoGradients } from '@/src/components/meals/ScannedPhotoGradients';
import { ServingAmountStepper } from '@/src/components/meals/ServingAmountStepper';
import { Button } from '@/src/components/ui/Button';
import { DisplayNumber } from '@/src/components/ui/DisplayNumber';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, fonts, layout, panel, radius, shadows, spacing, typography } from '@/src/constants/design';
import { MACRO_NUTRIENT_RING_ON_DARK, MACRO_NUTRIENT_RING_TRACK_ON_DARK } from '@/src/features/meals/macro-nutrient-theme';
import { useCameraNavStore } from '@/src/features/meals/camera-nav';
import {
    buildLabelLogInferredItems,
    scaleMealScanMacros,
} from '@/src/features/meals/label-serving';
import { NUTRIENT_DEFINITIONS } from '@/src/features/meals/nutrient-reference';
import { inferMealSlot } from '@/src/features/meals/day-log';
import { useMealScanDraft } from '@/src/features/meals/scan-draft';
import { compressUriForUpload } from '@/src/features/onboarding/image-utils';
import { useDashboardMealActions, useDashboardProfile } from '@/src/features/support-circle/mode';

/** Tighter top inset — back button sits closer to the status bar on this screen. */
function getScanResultTopPadding(safeAreaTop: number) {
  const webStatusBar = Platform.OS === 'web' ? layout.statusBarHeight : 0;
  return safeAreaTop + webStatusBar;
}

const THUMBNAIL_MAX_CHARS = 180_000;
const RING_SIZE = 64;
const RING_STROKE = 5;

/** Soft daily fat reference — overridden by personalized targets when available. */
const FAT_DAILY_REFERENCE_G = 70;

function MacroRing({
  label,
  value,
  progress,
  color,
  trackColor,
}: {
  label: string;
  value: number;
  progress: number;
  color: string;
  trackColor: string;
}) {
  const radiusPx = (RING_SIZE - RING_STROKE) / 2;
  const circumference = 2 * Math.PI * radiusPx;
  const clamped = Math.max(0, Math.min(1, progress));

  return (
    <View style={styles.macroItem}>
      <View style={[styles.ringWrap, { width: RING_SIZE, height: RING_SIZE }]}>
        <Svg width={RING_SIZE} height={RING_SIZE}>
          <Circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={radiusPx}
            stroke={trackColor}
            strokeWidth={RING_STROKE}
            fill="none"
          />
          <Circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={radiusPx}
            stroke={color}
            strokeWidth={RING_STROKE}
            fill="none"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={circumference * (1 - clamped)}
            strokeLinecap="round"
            transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
          />
        </Svg>
        <View style={styles.ringCenter}>
          <DisplayNumber
            value={Math.round(value)}
            suffix="g"
            variant="md"
            color="#FFFFFF"
            suffixUsesDisplayFont
          />
        </View>
      </View>
      <ThemedText variant="caption" style={styles.macroLabel}>
        {label}
      </ThemedText>
    </View>
  );
}

function macroProgress(amount: number, dailyTarget: number | null, fallbackTarget: number): number {
  const target = dailyTarget && dailyTarget > 0 ? dailyTarget : fallbackTarget;
  return Math.max(0, Math.min(1, amount / target));
}

function navigateToReturnTab(tab: 'index' | 'meals' | 'ask' | 'profile') {
  if (tab === 'index') {
    appReplace('/(tabs)');
    return;
  }
  if (tab === 'meals') {
    appReplace('/(tabs)/meals');
    return;
  }
  if (tab === 'ask') {
    appReplace('/(tabs)/ask');
    return;
  }
  appReplace('/(tabs)/profile');
}

export default function MealScanResultScreen() {
  const insets = useSafeAreaInsets();
  const draft = useMealScanDraft((s) => s.draft);
  const clearDraft = useMealScanDraft((s) => s.clearDraft);
  const { addMealLog } = useDashboardMealActions();
  const profile = useDashboardProfile();
  const setLastLoggedMealId = useCameraNavStore((s) => s.setLastLoggedMealId);
  const setScanMode = useCameraNavStore((s) => s.setScanMode);
  const consumeReturnTab = useCameraNavStore((s) => s.consumeReturnTab);
  const topPad = getScanResultTopPadding(insets.top);
  const isLeavingRef = useRef(false);
  const [servingCount, setServingCount] = useState(1);

  useEffect(() => {
    setServingCount(1);
  }, [draft?.imageUri]);

  useEffect(() => {
    // Only bounce to camera when opened with no draft — not after Log / Retake clears it.
    if (!draft && !isLeavingRef.current) {
      appReplace('/(tabs)/log');
    }
  }, [draft]);

  if (!draft) {
    return <View style={styles.root} />;
  }

  const isLabelScan = draft.scanMode === 'label';
  const proteinTarget = NUTRIENT_DEFINITIONS.protein.dailyTarget;
  const carbsTarget = NUTRIENT_DEFINITIONS.carbs.dailyTarget;
  const displayMacros = isLabelScan
    ? scaleMealScanMacros(draft.macros, servingCount)
    : draft.macros;
  const servingsPerContainer = draft.labelServing?.servingsPerContainer ?? null;
  const servingSizeDescription = draft.labelServing?.servingSizeDescription ?? null;
  const canLog =
    draft.items.length > 0 ||
    draft.confidence >= 0.3 ||
    (isLabelScan && draft.title.trim().length > 0 && !/^could not read label$/i.test(draft.title));

  const handleLog = async () => {
    isLeavingRef.current = true;
    const loggedAt = new Date().toISOString();
    let imageUri = draft.imageUri;
    try {
      imageUri = await compressUriForUpload(draft.imageUri, THUMBNAIL_MAX_CHARS);
    } catch {
      // Keep original URI if compression fails.
    }

    const scaledMacros = isLabelScan
      ? scaleMealScanMacros(draft.macros, servingCount)
      : draft.macros;
    const inferredItems = isLabelScan
      ? buildLabelLogInferredItems(draft.title, servingCount)
      : draft.items.length > 0
        ? draft.items
        : [draft.title];

    const mealId = await addMealLog({
      source: 'photo',
      inferredItems,
      title: draft.title,
      loggedAt,
      mealSlot: inferMealSlot(loggedAt, profile?.mealLogs ?? []),
      imageUri,
      macros: scaledMacros,
      servingCount: isLabelScan ? servingCount : undefined,
    });
    if (mealId) setLastLoggedMealId(mealId);
    appReplace('/(tabs)/meals');
    clearDraft();
  };

  const handleBack = () => {
    isLeavingRef.current = true;
    clearDraft();
    navigateToReturnTab(consumeReturnTab());
  };

  const handleRetake = () => {
    isLeavingRef.current = true;
    setScanMode(draft.scanMode);
    appReplace('/(tabs)/log');
    clearDraft();
  };

  return (
    <View style={[styles.root, { paddingTop: topPad }]}>
      <View style={styles.headerRow}>
        <Pressable
          onPress={handleBack}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <BackChevronIcon size={30} color={colors.text} />
        </Pressable>
        <View style={styles.successIcon}>
          <ScanSuccessIcon size={38} color={colors.text} />
        </View>
        <View style={styles.headerSide} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: spacing.md },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ThemedText variant="title" style={styles.headline}>
          {isLabelScan ? copy.logging.labelDetectedTitle : copy.logging.detectingTitle}
        </ThemedText>

        <View style={styles.card}>
          <Image source={{ uri: draft.imageUri }} style={styles.photo} contentFit="cover" />
          <ScannedPhotoGradients />

          <View style={styles.cardTop}>
            <ThemedText variant="subtitle" style={styles.mealTitle}>
              {draft.title}
            </ThemedText>
          </View>

          <View style={styles.cardBottom}>
            <View style={styles.macros}>
              <MacroRing
                label="Protein"
                value={displayMacros.proteinG}
                progress={macroProgress(displayMacros.proteinG, proteinTarget, 71)}
                color={MACRO_NUTRIENT_RING_ON_DARK.protein}
                trackColor={MACRO_NUTRIENT_RING_TRACK_ON_DARK.protein}
              />
              <MacroRing
                label="Fat"
                value={displayMacros.fatsG}
                progress={macroProgress(displayMacros.fatsG, FAT_DAILY_REFERENCE_G, FAT_DAILY_REFERENCE_G)}
                color={MACRO_NUTRIENT_RING_ON_DARK.fat}
                trackColor={MACRO_NUTRIENT_RING_TRACK_ON_DARK.fat}
              />
              <MacroRing
                label="Carbs"
                value={displayMacros.carbsG}
                progress={macroProgress(displayMacros.carbsG, carbsTarget, 175)}
                color={MACRO_NUTRIENT_RING_ON_DARK.carbs}
                trackColor={MACRO_NUTRIENT_RING_TRACK_ON_DARK.carbs}
              />
            </View>
          </View>
        </View>

        <View style={styles.safetyBanner}>
          <PregnancySafetyBanner safety={draft.pregnancySafety} />
        </View>

        {isLabelScan ? (
          <>
            <View style={styles.servingRow}>
              <ServingAmountStepper
                label={copy.logging.labelServingSize}
                value={servingCount}
                onChange={setServingCount}
              />
            </View>
            <View style={styles.labelMeta}>
              <ThemedText variant="caption" muted style={styles.labelNote}>
                {copy.logging.labelPerServingNote}
              </ThemedText>
              {servingsPerContainer != null && servingsPerContainer > 1 ? (
                <ThemedText variant="caption" muted style={styles.labelNote}>
                  {copy.logging.labelMultiServingNote.replace('{count}', String(servingsPerContainer))}
                </ThemedText>
              ) : null}
              {servingSizeDescription ? (
                <ThemedText variant="caption" muted style={styles.labelNote}>
                  Serving size: {servingSizeDescription}
                </ThemedText>
              ) : null}
            </View>
          </>
        ) : null}

        {draft.items.length > 0 ? (
          <View style={styles.ingredients}>
            <ThemedText variant="caption" muted style={styles.ingredientsLabel}>
              {isLabelScan ? copy.logging.productFromLabel : copy.logging.ingredientsDetected}
            </ThemedText>
            <View style={styles.ingredientChips}>
              {draft.items.map((item) => {
                const flagged = isFlaggedIngredient(item, draft.pregnancySafety);
                return (
                  <View key={item} style={[styles.chip, flagged && styles.chipFlagged]}>
                    <ThemedText variant="caption" style={[styles.chipText, flagged && styles.chipTextFlagged]}>
                      {item}
                    </ThemedText>
                  </View>
                );
              })}
            </View>
          </View>
        ) : null}
      </ScrollView>

      <View style={[styles.actions, { paddingBottom: insets.bottom + spacing.lg }]}>
        <Button
          title={copy.logging.logMeal}
          onPress={handleLog}
          size="lg"
          style={styles.logButton}
          disabled={!canLog}
        />
        <Button title={copy.logging.retake} variant="secondary" onPress={handleRetake} size="lg" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  headerSide: {
    width: 44,
    height: 44,
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
  },
  successIcon: {
    flex: 1,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headline: {
    textAlign: 'center',
    paddingHorizontal: spacing.sm,
    marginBottom: spacing.md,
  },
  card: {
    ...panel,
    overflow: 'hidden',
    backgroundColor: colors.cta,
    ...shadows.card,
    minHeight: 300,
    maxHeight: 420,
  },
  photo: {
    ...StyleSheet.absoluteFill,
  },
  cardTop: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    right: spacing.md,
  },
  mealTitle: {
    color: '#FFFFFF',
    fontFamily: fonts.display,
    fontSize: typography.subtitle.fontSize,
    lineHeight: typography.subtitle.lineHeight,
    textShadowColor: 'rgba(20, 16, 14, 0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  cardBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: spacing.md,
  },
  macros: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xs,
  },
  macroItem: {
    alignItems: 'center',
    gap: spacing.xs,
    width: RING_SIZE,
  },
  ringWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCenter: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  macroLabel: {
    color: 'rgba(255,255,255,0.88)',
  },
  labelMeta: {
    marginTop: spacing.sm,
    gap: spacing.xs,
  },
  servingRow: {
    marginTop: spacing.sm,
  },
  labelNote: {
    lineHeight: 18,
  },
  ingredients: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  safetyBanner: {
    marginTop: spacing.sm,
  },
  chipFlagged: {
    backgroundColor: colors.errorSurface,
    borderColor: colors.errorBorder,
  },
  chipTextFlagged: {
    color: colors.errorText,
  },
  ingredientsLabel: {
    fontFamily: fonts.bodyBold,
  },
  ingredientChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    backgroundColor: colors.surfaceWarm,
    borderRadius: radius.full,
    borderCurve: 'continuous',
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.xs + 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipText: {
    color: colors.text,
  },
  actions: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  logButton: {
    width: '100%',
  },
});
