import { useAppRouter } from '@/src/lib/app-router';
import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { mealPlannerArt } from '@/src/assets/images';

import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { spacing } from '@/src/constants/design';
import { useCompanionAccess } from '@/src/features/support-circle/mode';

const EDGE = '#E6D9FE';
const CENTER = '#F4EEFE';

function MealPlannerWash() {
  const [layout, setLayout] = useState({ width: 0, height: 0 });
  const { width, height } = layout;
  const ready = width > 1 && height > 1;

  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, styles.wash]}
      onLayout={(event) => {
        const next = event.nativeEvent.layout;
        setLayout({ width: next.width, height: next.height });
      }}
    >
      {ready ? (
        <Svg width={width} height={height}>
          <Defs>
            <RadialGradient
              id="mealPlannerWash"
              cx={width / 2}
              cy={height / 2}
              rx={width / 2}
              ry={height / 2}
              fx={width / 2}
              fy={height / 2}
              gradientUnits="userSpaceOnUse"
            >
              <Stop offset="0" stopColor={CENTER} />
              <Stop offset="0.4" stopColor={CENTER} />
              <Stop offset="1" stopColor={EDGE} />
            </RadialGradient>
          </Defs>
          <Rect width={width} height={height} fill="url(#mealPlannerWash)" />
        </Svg>
      ) : null}
    </View>
  );
}

export function MealPlannerCard() {
  const { active, canView } = useCompanionAccess();
  const blurb = active
    ? copy.curatedMeals.cardHeadlineCompanion
    : copy.curatedMeals.cardHeadline;
  const { push } = useAppRouter();

  if (!canView('mealPlan')) return null;

  return (
    <Card
      variant="muted"
      style={styles.card}
      onPress={() => push('/meal-plan')}
      accessibilityRole="button"
      accessibilityLabel={`${copy.curatedMeals.plannerTitle}. ${blurb}`}
    >
      <MealPlannerWash />
      <Image
        source={mealPlannerArt}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        contentPosition="bottom right"
        pointerEvents="none"
      />
      <View style={styles.content}>
        <View style={styles.copy}>
          <ThemedText variant="subtitle">{copy.curatedMeals.plannerTitle}</ThemedText>
          <View style={styles.blurbRow}>
            <ThemedText variant="caption">{blurb} </ThemedText>
            <ThemedText variant="caption" style={styles.arrow}>
              →
            </ThemedText>
          </View>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 0,
    overflow: 'hidden',
    backgroundColor: EDGE,
  },
  wash: {
    overflow: 'hidden',
  },
  content: {
    paddingLeft: spacing.md + 3,
    paddingRight: spacing.md,
    paddingBottom: spacing.md,
    paddingTop: spacing.md - 5,
    gap: spacing.sm,
    minHeight: 168,
    justifyContent: 'flex-start',
  },
  copy: {
    gap: 2,
  },
  blurbRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  arrow: {
    fontSize: 14,
    lineHeight: 16,
    transform: [{ translateY: 3 }],
  },
});
