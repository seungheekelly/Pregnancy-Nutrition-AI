import { SymbolView } from 'expo-symbols';
import type { OpaqueColorValue } from 'react-native';

import { VitalNutrientIcon } from '@/src/components/meals/VitalNutrientIcon';
import { NUTRIENT_TAG_ICONS } from '@/src/features/meals/nutrient-tag-icons';
import type { NutrientId, VitalMicroId } from '@/src/features/meals/nutrient-reference';
import { VITAL_MICRO_IDS } from '@/src/features/meals/nutrient-reference';

interface NutrientTagIconProps {
  id: NutrientId;
  size?: number;
  color?: string | OpaqueColorValue;
}

function isVitalMicroId(id: string): id is VitalMicroId {
  return (VITAL_MICRO_IDS as readonly string[]).includes(id);
}

export function NutrientTagIcon({ id, size = 14, color }: NutrientTagIconProps) {
  if (isVitalMicroId(id)) {
    return <VitalNutrientIcon id={id} size={size} color={typeof color === 'string' ? color : undefined} />;
  }

  const icon = NUTRIENT_TAG_ICONS[id];
  if (!icon) return null;

  return (
    <SymbolView
      name={{
        ios: icon.ios as never,
        android: icon.android as never,
        web: icon.web as never,
      }}
      size={size}
      tintColor={color}
    />
  );
}
