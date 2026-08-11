import Svg, { Path } from 'react-native-svg';

import { colors, palette } from '@/src/constants/design';

interface GlassIconProps {
  size?: number;
  filled?: boolean;
  color?: string;
  waterColor?: string;
}

export function GlassIcon({
  size = 32,
  filled = false,
  color = colors.text,
  waterColor = palette.sand,
}: GlassIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      {filled ? (
        <Path
          d="M 10 12 L 12 26 Q 12 28 16 28 Q 20 28 20 26 L 22 12 Z"
          fill={waterColor}
          opacity={0.55}
        />
      ) : null}
      <Path
        d="M 9 10 L 11 26 Q 11 28.5 16 28.5 Q 21 28.5 21 26 L 23 10 Z"
        stroke={color}
        strokeWidth={1.8}
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <Path
        d="M 8.5 10 L 23.5 10"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}
