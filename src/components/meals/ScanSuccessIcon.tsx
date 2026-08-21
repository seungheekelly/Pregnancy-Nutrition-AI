import Svg, { Circle, Path } from 'react-native-svg';

import { colors } from '@/src/constants/design';

/** Viewfinder corners + circled check — crisp success mark for meal detected. */
export function ScanSuccessIcon({
  size = 38,
  color = colors.text,
}: {
  size?: number;
  color?: string;
}) {
  // Thin, even stroke for a high-fidelity line icon
  const stroke = Math.max(1.1, size * 0.036);

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Viewfinder corners — tight radius, square joins */}
      <Path
        d="M7.5 3.25H5.75c-1.1 0-2 0.9-2 2V7.5"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      <Path
        d="M16.5 3.25h1.75c1.1 0 2 0.9 2 2V7.5"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      <Path
        d="M3.75 16.5v1.75c0 1.1 0.9 2 2 2H7.5"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      <Path
        d="M20.25 16.5v1.75c0 1.1-0.9 2-2 2H16.5"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />

      {/* Center circle */}
      <Circle
        cx="12"
        cy="12"
        r="5.35"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="butt"
      />

      {/* Checkmark — precise angles, square ends */}
      <Path
        d="M9.35 12.05l1.7 1.7 3.7-3.85"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
    </Svg>
  );
}
