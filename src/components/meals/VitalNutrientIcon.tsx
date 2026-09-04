import Svg, { Circle, Path } from 'react-native-svg';
import { SymbolView } from 'expo-symbols';

import { colors } from '@/src/constants/design';
import type { VitalMicroId } from '@/src/features/meals/nutrient-reference';
import { VITAL_NUTRIENT_COLORS, VITAL_NUTRIENT_ICONS } from '@/src/features/meals/vital-nutrient-theme';

interface VitalNutrientIconProps {
  id: VitalMicroId;
  size?: number;
  color?: string;
}

function FishIcon({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityLabel="Fish">
      <Path
        d="M2.2 8.2
           C2.6 8 3.2 8.1 3.6 8.4
           L5.6 10.2
           C7.6 8.6 10.2 7.7 13.4 7.9
           C16 8.1 18 9.1 19.4 10.5
           C19.9 11 20.6 11.5 21.4 12
           C20.6 12.5 19.9 13 19.4 13.5
           C18 14.9 16 15.9 13.4 16.1
           C10.2 16.3 7.6 15.4 5.6 13.8
           L3.6 15.6
           C3.2 15.9 2.6 16 2.2 15.8
           C1.6 15.5 1.4 14.8 1.7 14.2
           L3.2 12
           L1.7 9.8
           C1.4 9.2 1.6 8.5 2.2 8.2
           Z"
        fill={color}
      />
      <Circle cx="17.6" cy="12" r={1.25} fill={colors.surface} />
    </Svg>
  );
}

/** Matches the web preview `fitness_center` dumbbell used for calcium. */
function DumbbellIcon({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityLabel="Calcium">
      <Path
        fill={color}
        d="M20.57 14.86 22 13.43 20.57 12 17 15.57 8.43 7 12 3.43 10.57 2 9.14 3.43 7.71 2 5.57 4.14 4.14 2.71 2.71 4.14l1.43 1.43L2 7.71l1.43 1.43L2 10.57 3.43 12 7 8.43 15.57 17 12 20.57 13.43 22l1.43-1.43L16.29 22l2.14-2.14 1.43 1.43 1.43-1.43-1.43-1.43L22 16.29z"
      />
    </Svg>
  );
}

export function VitalNutrientIcon({ id, size = 14, color }: VitalNutrientIconProps) {
  const tint = color ?? VITAL_NUTRIENT_COLORS[id];

  if (id === 'dha') {
    return <FishIcon color={tint} size={size} />;
  }

  if (id === 'calcium') {
    return <DumbbellIcon color={tint} size={size} />;
  }

  const icon = VITAL_NUTRIENT_ICONS[id];
  if (!icon) return null;

  return <SymbolView name={icon} size={size} tintColor={tint} />;
}
