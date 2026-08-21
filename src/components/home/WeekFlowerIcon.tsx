import { Platform } from 'react-native';
import Svg, { Circle, Ellipse, G } from 'react-native-svg';

import { palette } from '@/src/constants/design';

interface WeekFlowerIconProps {
  size?: number;
  color?: string;
}

/** Solid eight-petaled flower accent for the week display. */
export function WeekFlowerIcon({ size = 24, color = palette.blush }: WeekFlowerIconProps) {
  const petals = [0, 45, 90, 135, 180, 225, 270, 315];

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      {...(Platform.OS === 'web'
        ? { 'aria-hidden': true }
        : { accessibilityElementsHidden: true, importantForAccessibility: 'no' })}
    >
      <Circle cx="24" cy="24" r="8" fill={color} />
      {petals.map((deg) => (
        <G key={deg} transform={`rotate(${deg}, 24, 24)`}>
          <Ellipse cx="24" cy="11" rx="6" ry="10" fill={color} />
        </G>
      ))}
    </Svg>
  );
}
