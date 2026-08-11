import Svg, { Circle, Line, Path } from 'react-native-svg';

import { colors } from '@/src/constants/design';
import type { DailyFeeling } from '@/src/types';

interface FeelingFaceIconProps {
  feeling: DailyFeeling;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

const VIEWBOX = 48;

export function FeelingFaceIcon({
  feeling,
  size = 44,
  color = colors.text,
  strokeWidth = 2.2,
}: FeelingFaceIconProps) {
  const dotR = 1.8;
  const eyeY = 20;
  const leftEyeX = 17;
  const rightEyeX = 31;

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}>
      <Circle
        cx={24}
        cy={24}
        r={20}
        stroke={color}
        strokeWidth={strokeWidth}
        fill="none"
      />

      {feeling === 'good' ? (
        <>
          <Path
            d="M 14 20 Q 17.5 16.5 21 20"
            stroke={color}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
          />
          <Path
            d="M 27 20 Q 30.5 16.5 34 20"
            stroke={color}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
          />
          <Path
            d="M 15 28 Q 24 36 33 28"
            stroke={color}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <Circle cx={leftEyeX} cy={eyeY} r={dotR} fill={color} />
          <Circle cx={rightEyeX} cy={eyeY} r={dotR} fill={color} />
          {feeling === 'rough' ? (
            <Path
              d="M 15 31 Q 24 24 33 31"
              stroke={color}
              strokeWidth={strokeWidth}
              fill="none"
              strokeLinecap="round"
            />
          ) : feeling === 'off' ? (
            <Line
              x1={16}
              y1={30}
              x2={32}
              y2={30}
              stroke={color}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
            />
          ) : (
            <Path
              d="M 15 27 Q 24 34 33 27"
              stroke={color}
              strokeWidth={strokeWidth}
              fill="none"
              strokeLinecap="round"
            />
          )}
        </>
      )}
    </Svg>
  );
}
