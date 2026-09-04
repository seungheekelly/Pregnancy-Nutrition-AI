import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { VitalNutrientIcon } from '@/src/components/meals/VitalNutrientIcon';
import { MealsSectionHeading } from '@/src/components/meals/MealsSectionHeading';
import { DisplayNumber } from '@/src/components/ui/DisplayNumber';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, fonts, radius, spacing } from '@/src/constants/design';
import {
  estimateCaloriesKcal,
  type DayNutrientTotals,
} from '@/src/features/meals/nutrient-analysis';
import type { PersonalizedIntakeTargets } from '@/src/features/meals/personalized-targets';
import { formatMealSnackLoggedLabel } from '@/src/features/meals/day-log';
import {
  CIRCLE_MACRO_IDS,
  NUTRIENT_DEFINITIONS,
  VITAL_MICRO_IDS,
  type VitalMicroId,
} from '@/src/features/meals/nutrient-reference';
import { MACRO_NUTRIENT_COLORS, MACRO_NUTRIENT_RING_TRACK } from '@/src/features/meals/macro-nutrient-theme';
import {
  VITAL_NUTRIENT_BG,
  VITAL_NUTRIENT_BORDER,
  VITAL_NUTRIENT_COLORS,
} from '@/src/features/meals/vital-nutrient-theme';

interface NutrientsTodayCardProps {
  mealCount: number;
  snackCount: number;
  totals: DayNutrientTotals;
  targets: PersonalizedIntakeTargets;
  isToday?: boolean;
}

function formatIntakeNumber(value: number): string {
  const rounded = value < 10 ? Math.round(value * 10) / 10 : Math.round(value);
  return `${rounded}`;
}

const RING_SIZE = 64;
const RING_STROKE = 5;
const RING_CENTER = RING_SIZE / 2;

function MacroRing({
  label,
  amountG,
  targetG,
  color,
  trackColor,
}: {
  label: string;
  amountG: number;
  targetG: number;
  color: string;
  trackColor: string;
}) {
  const radiusPx = (RING_SIZE - RING_STROKE) / 2;
  const circumference = 2 * Math.PI * radiusPx;
  const progress = targetG > 0 ? Math.max(0, Math.min(1, amountG / targetG)) : 0;

  return (
    <View style={styles.macroItem}>
      <View style={styles.valueSlot}>
        <View style={styles.ringWrap}>
          <Svg
            width={RING_SIZE}
            height={RING_SIZE}
            viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
            style={styles.ringSvg}
            pointerEvents="none"
          >
            <Circle
              cx={RING_CENTER}
              cy={RING_CENTER}
              r={radiusPx}
              stroke={trackColor}
              strokeWidth={RING_STROKE}
              fill="none"
            />
            <Circle
              cx={RING_CENTER}
              cy={RING_CENTER}
              r={radiusPx}
              stroke={color}
              strokeWidth={RING_STROKE}
              fill="none"
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={circumference * (1 - progress)}
              strokeLinecap="round"
              rotation={-90}
              originX={RING_CENTER}
              originY={RING_CENTER}
            />
          </Svg>
          <Text style={styles.ringValue}>{`${Math.round(amountG)}g`}</Text>
        </View>
      </View>
      <ThemedText variant="caption" style={styles.macroLabel}>
        {label}
      </ThemedText>
    </View>
  );
}

function VitalMicroCell({
  id,
  had,
}: {
  id: VitalMicroId;
  had: number;
}) {
  const def = NUTRIENT_DEFINITIONS[id];
  const target = def.dailyTarget ?? 0;
  const progress = target > 0 ? Math.max(0, Math.min(1, had / target)) : 0;
  const nutrientColor = VITAL_NUTRIENT_COLORS[id];

  return (
    <View style={[styles.vitalCell, { borderColor: VITAL_NUTRIENT_BORDER[id] }]}>
      <View style={styles.vitalHeader}>
        <View style={styles.vitalTitleRow}>
          <View style={[styles.vitalIconWrap, { backgroundColor: VITAL_NUTRIENT_BG[id] }]}>
            <VitalNutrientIcon id={id} size={14} color={nutrientColor} />
          </View>
          <ThemedText variant="caption" style={[styles.vitalLabel, { color: nutrientColor }]} numberOfLines={1}>
            {def.label}
          </ThemedText>
        </View>
        <DisplayNumber
          value={`${formatIntakeNumber(had)}/${formatIntakeNumber(target)}`}
          variant="sm"
          muted
          style={styles.vitalRatio}
        />
      </View>
      <View style={[styles.progressTrack, { backgroundColor: VITAL_NUTRIENT_BG[id] }]}>
        <View style={[styles.progressFill, { width: `${progress * 100}%`, backgroundColor: nutrientColor }]} />
      </View>
    </View>
  );
}

function amountFor(totals: DayNutrientTotals, id: 'protein' | 'fat' | 'carbs'): number {
  return totals[id]?.value ?? 0;
}

export function NutrientsTodayCard({
  mealCount,
  snackCount,
  totals,
  targets,
  isToday = true,
}: NutrientsTodayCardProps) {
  const calories = estimateCaloriesKcal(totals);
  const targetById = {
    protein: targets.proteinG,
    fat: targets.fatG,
    carbs: targets.carbsG,
  } as const;

  const vitalRows: VitalMicroId[][] = [
    [VITAL_MICRO_IDS[0], VITAL_MICRO_IDS[1]],
    [VITAL_MICRO_IDS[2], VITAL_MICRO_IDS[3]],
    [VITAL_MICRO_IDS[4], VITAL_MICRO_IDS[5]],
  ];

  return (
    <View style={styles.wrap}>
      <View style={styles.sectionHeader}>
        <MealsSectionHeading style={styles.sectionHeading}>
          {isToday ? 'Nutrients today' : 'Nutrients'}
        </MealsSectionHeading>
        <ThemedText variant="caption" muted style={styles.sectionMeta}>
          {formatMealSnackLoggedLabel(mealCount, snackCount)}
        </ThemedText>
      </View>

      <View style={styles.topRow}>
        <View style={styles.calorieCol}>
          <View style={styles.valueSlot}>
            <DisplayNumber value={calories.toLocaleString()} variant="hero" style={styles.calorieValue} />
          </View>
          <Text style={styles.calorieTarget} numberOfLines={1}>
            {`of ${targets.caloriesKcal.toLocaleString()}kcal`}
          </Text>
        </View>

        <View style={styles.rings}>
          {CIRCLE_MACRO_IDS.map((id) => (
            <MacroRing
              key={id}
              label={id === 'fat' ? 'Fat' : id === 'protein' ? 'Protein' : 'Carbs'}
              amountG={amountFor(totals, id)}
              targetG={targetById[id]}
              color={MACRO_NUTRIENT_COLORS[id]}
              trackColor={MACRO_NUTRIENT_RING_TRACK[id]}
            />
          ))}
        </View>
      </View>

      <View style={styles.vitalSection}>
        <ThemedText variant="bodySmall" style={styles.vitalTitle}>
          Vital micronutrients
        </ThemedText>
        <View style={styles.vitalGrid}>
          {vitalRows.map((row, rowIndex) => (
            <View key={`vital-row-${rowIndex}`} style={styles.vitalRow}>
              {row.map((id) => (
                <VitalMicroCell key={id} id={id} had={totals[id]?.value ?? 0} />
              ))}
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: -spacing.md,
    marginTop: -spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  sectionHeading: {
    flexShrink: 1,
  },
  sectionMeta: {
    flexShrink: 0,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  calorieCol: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    paddingRight: spacing.md,
  },
  valueSlot: {
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calorieValue: {
    textAlign: 'center',
    lineHeight: 36,
  },
  calorieTarget: {
    marginTop: 4,
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
    fontFamily: fonts.display,
    color: colors.textMuted,
  },
  rings: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flexGrow: 0,
    flexShrink: 0,
    gap: 12,
  },
  macroItem: {
    width: RING_SIZE,
    alignItems: 'center',
  },
  ringWrap: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringSvg: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: RING_SIZE,
    height: RING_SIZE,
  },
  ringValue: {
    fontFamily: fonts.display,
    fontSize: 15,
    lineHeight: 16,
    letterSpacing: -0.2,
    color: colors.text,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
    includeFontPadding: false,
  },
  macroLabel: {
    marginTop: 4,
    lineHeight: 16,
    textAlign: 'center',
    color: colors.text,
    fontFamily: fonts.display,
  },
  vitalSection: {
    gap: spacing.sm,
  },
  vitalTitle: {
    fontFamily: fonts.bodyBold,
    letterSpacing: -0.1,
  },
  vitalGrid: {
    gap: spacing.sm,
  },
  vitalRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  vitalCell: {
    flex: 1,
    gap: 6,
    padding: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    overflow: 'hidden',
    borderWidth: 1,
  },
  vitalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  vitalTitleRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minWidth: 0,
  },
  vitalIconWrap: {
    width: 22,
    height: 22,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vitalLabel: {
    flexShrink: 1,
    fontFamily: fonts.display,
  },
  progressTrack: {
    height: 5,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.full,
  },
  vitalRatio: {
    fontSize: 11,
    lineHeight: 14,
  },
});
