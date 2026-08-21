import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { SymbolView } from 'expo-symbols';

import { colors } from '@/src/constants/design';
import { mealSlotIcon } from '@/src/features/meals/meal-slot-icons';
import type { MealSlot } from '@/src/types';

interface MealSlotIconProps {
  slot: MealSlot;
  size?: number;
  color?: string;
}

const SUN_CENTER = 12;
const SUN_RAY_DISTANCE = 7.4;
const SUN_CENTER_RADIUS = 3.2;
const SUN_RAY_RADIUS = 1.1;

function SunIcon({ size, color }: { size: number; color: string }) {
  const rays = Array.from({ length: 8 }, (_, index) => {
    const angle = (index * Math.PI) / 4 - Math.PI / 2;
    return {
      cx: SUN_CENTER + SUN_RAY_DISTANCE * Math.cos(angle),
      cy: SUN_CENTER + SUN_RAY_DISTANCE * Math.sin(angle),
    };
  });

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityLabel="Sun">
      <Circle
        cx={SUN_CENTER}
        cy={SUN_CENTER}
        r={SUN_CENTER_RADIUS}
        fill="none"
        stroke={color}
        strokeWidth={1.75}
      />
      {rays.map((ray, index) => (
        <Circle key={`sun-ray-${index}`} cx={ray.cx} cy={ray.cy} r={SUN_RAY_RADIUS} fill={color} />
      ))}
    </Svg>
  );
}

function BowlIcon({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityLabel="Bowl">
      <Path
        d="M4 10.25h16"
        fill="none"
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
      />
      <Path
        d="M4.75 10.5c0 4.5 3 7.75 7.25 7.75s7.25-3.25 7.25-7.75"
        fill="none"
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const COMPACT_SYMBOL_SCALE = 0.88;

export function MealSlotIcon({ slot, size = 18, color = colors.text }: MealSlotIconProps) {
  const symbolSize = Math.round(size * COMPACT_SYMBOL_SCALE);

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      {slot === 'breakfast' ? (
        <SunIcon size={size} color={color} />
      ) : slot === 'lunch' ? (
        <BowlIcon size={size} color={color} />
      ) : (
        <SymbolView name={mealSlotIcon(slot)} size={symbolSize} tintColor={color} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
