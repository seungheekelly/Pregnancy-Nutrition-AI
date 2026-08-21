import Svg, { Line } from 'react-native-svg';

import { colors } from '@/src/constants/design';

interface PlusIconProps {
  size?: number;
  color?: string;
}

export function PlusIcon({ size = 16, color = colors.plus }: PlusIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityLabel="Add">
      <Line
        x1="12"
        y1="5"
        x2="12"
        y2="19"
        stroke={color}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      <Line
        x1="5"
        y1="12"
        x2="19"
        y2="12"
        stroke={color}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
    </Svg>
  );
}
