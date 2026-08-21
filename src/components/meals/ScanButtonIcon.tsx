import Svg, { Line, Path } from 'react-native-svg';

import { colors } from '@/src/constants/design';

interface ScanButtonIconProps {
  size?: number;
  color?: string;
}

/** Corner brackets + straight scan line — matches camera shutter reference. */
export function ScanButtonIcon({ size = 40, color = colors.cta }: ScanButtonIconProps) {
  const stroke = 2;

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityLabel="Scan">
      {/* Corner brackets — arms stop short of center scan line */}
      <Path
        d="M 10 5 H 6.3 Q 5 5.5 5 6.3 V 8.5"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Path
        d="M 14 5 H 17.7 Q 19 5.5 19 6.3 V 8.5"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Path
        d="M 10 19 H 6.3 Q 5 18.5 5 17.7 V 15.5"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Path
        d="M 14 19 H 17.7 Q 19 18.5 19 17.7 V 15.5"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      <Line
        x1={2.8}
        y1={12}
        x2={21.2}
        y2={12}
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
      />
    </Svg>
  );
}
