import Svg, { Path } from 'react-native-svg';

interface BackChevronIconProps {
  size?: number;
  color?: string;
}

/** Left chevron with a soft 90° point — camera back control. */
export function BackChevronIcon({ size = 30, color = '#FFFFFF' }: BackChevronIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityLabel="Go back">
      <Path
        d="M15 5 L8 12 L15 19"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}
