import { SymbolView } from 'expo-symbols';
import type { OpaqueColorValue } from 'react-native';

import type { SymptomIconName } from '@/src/features/home/check-in-constants';

interface SymptomIconProps {
  icon: SymptomIconName;
  size?: number;
  color: string | OpaqueColorValue;
}

export function SymptomIcon({ icon, size = 20, color }: SymptomIconProps) {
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
