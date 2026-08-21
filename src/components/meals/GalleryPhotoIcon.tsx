import Svg, { Circle, Path, Rect } from 'react-native-svg';

interface GalleryPhotoIconProps {
  size?: number;
  color?: string;
}

/** Rounded photo frame with sun + hill — matches camera gallery control reference. */
export function GalleryPhotoIcon({ size = 28, color = '#FFFFFF' }: GalleryPhotoIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityLabel="Choose photo">
      <Rect
        x={3.5}
        y={3.5}
        width={17}
        height={17}
        rx={3.5}
        ry={3.5}
        stroke={color}
        strokeWidth={2}
        fill="none"
      />
      <Circle cx={8.1} cy={8.1} r={1.85} fill={color} />
      <Path
        d="M 5.8 18.1 Q 11.2 13.2 20.2 12.4"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}
