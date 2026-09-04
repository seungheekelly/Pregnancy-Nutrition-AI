import type { ReactElement } from 'react';
import type { OpaqueColorValue } from 'react-native';
import Svg, { Defs, G, Mask, Path, Rect } from 'react-native-svg';

export type TabIconName = 'home' | 'meals' | 'log' | 'ask' | 'profile';

interface TabBarIconProps {
  name: TabIconName;
  color: string | OpaqueColorValue;
  focused?: boolean;
  size?: number;
}

const ICONS: Record<TabIconName, (color: string, size: number) => ReactElement> = {
  home: HomeIcon,
  meals: NotebookIcon,
  log: ScanMealIcon,
  ask: ChatIcon,
  profile: ProfileIcon,
};

export function TabBarIcon({ name, color, size = 24 }: TabBarIconProps) {
  return ICONS[name](String(color), size);
}

function HomeIcon(color: string, size: number) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityLabel="Home">
      <Path
        fill={color}
        fillRule="evenodd"
        clipRule="evenodd"
        d="M11.54 2.72a.9.9 0 0 1 1.12 0L21.4 11.4c.37.33.14 1-.4 1H20.2v7.7c0 .94-.76 1.7-1.7 1.7H5.5c-.94 0-1.7-.76-1.7-1.7v-7.7H3c-.54 0-.77-.67-.4-1L11.54 2.72ZM9.05 13.2h5.9a.85.85 0 1 1 0 1.7h-5.9a.85.85 0 1 1 0-1.7Z"
      />
    </Svg>
  );
}

function NotebookIcon(color: string, size: number) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityLabel="Meals">
      <Path
        fill={color}
        d="M3.5 6.1a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3ZM3.5 10.85a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3ZM3.5 15.6a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3Z"
      />
      <Path
        fill={color}
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6.2 2.7h12.15A2.3 2.3 0 0 1 20.65 5v14a2.3 2.3 0 0 1-2.3 2.3H6.2A2.3 2.3 0 0 1 3.9 19V5A2.3 2.3 0 0 1 6.2 2.7ZM8.9 8.15h8.1a.7.7 0 1 1 0 1.4H8.9a.7.7 0 1 1 0-1.4ZM8.9 11.3h8.1a.7.7 0 1 1 0 1.4H8.9a.7.7 0 1 1 0-1.4ZM8.9 14.45h5.45a.7.7 0 1 1 0 1.4H8.9a.7.7 0 1 1 0-1.4Z"
      />
    </Svg>
  );
}

function ChatIcon(color: string, size: number) {
  const bubble =
    'M4.95.15h9.2A2.4 2.4 0 0 1 16.45 2.55v4.6A2.4 2.4 0 0 1 14.05 9.55H6.05L3.25 11.35A.2.2 0 0 1 2.55 10.85V2.55A2.4 2.4 0 0 1 4.95.15Z';
  const edge = {
    strokeLinejoin: 'round' as const,
    strokeLinecap: 'round' as const,
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityLabel="Ask">
      <Defs>
        <Mask id="chatRightCut" x={0} y={0} width={24} height={24} maskUnits="userSpaceOnUse">
          <Rect x={0} y={0} width={24} height={24} fill="#FFFFFF" />
          <G transform="translate(1.15 1.1)">
            <Path fill="#000000" stroke="#000000" strokeWidth={2.2} {...edge} d={bubble} />
          </G>
        </Mask>
      </Defs>
      <G mask="url(#chatRightCut)">
        <G transform="translate(10.15 8.55) scale(0.76) translate(19 0) scale(-1 1)">
          <Path fill={color} stroke={color} strokeWidth={0.32} {...edge} d={bubble} />
        </G>
      </G>
      <G transform="translate(1.15 1.1)">
        <Path fill={color} stroke={color} strokeWidth={0.32} {...edge} d={bubble} />
      </G>
    </Svg>
  );
}

function ProfileIcon(color: string, size: number) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityLabel="Profile">
      <Path
        fill={color}
        d="M12 2.6a4.7 4.7 0 1 1 0 9.4 4.7 4.7 0 0 1 0-9.4ZM12 13.35c4.85 0 8.7 2.55 8.7 6.05 0 1.35-1.15 2.2-2.55 2.2H5.85c-1.4 0-2.55-.85-2.55-2.2 0-3.5 3.85-6.05 8.7-6.05Z"
      />
    </Svg>
  );
}

/** Viewfinder corners + camera — scan a meal. */
function ScanMealIcon(color: string, size: number) {
  const corner = {
    fill: 'none' as const,
    stroke: color,
    strokeWidth: 1.55,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityLabel="Scan meal">
      <Path d="M8.15 3.35H5.55A2.2 2.2 0 0 0 3.35 5.55v2.6" {...corner} />
      <Path d="M15.85 3.35h2.6A2.2 2.2 0 0 1 20.65 5.55v2.6" {...corner} />
      <Path d="M3.35 15.85v2.6A2.2 2.2 0 0 0 5.55 20.65h2.6" {...corner} />
      <Path d="M20.65 15.85v2.6A2.2 2.2 0 0 1 18.45 20.65h-2.6" {...corner} />
      <G transform="translate(0 -1)">
        <G transform="translate(12 12.1) scale(0.915) translate(-12 -12.1)">
          <Path
            fill={color}
            fillRule="evenodd"
            clipRule="evenodd"
            d="M10.15 8.05h3.7c.42 0 .78.26.92.64l.28 1.16h1.55c.97 0 1.75.78 1.75 1.75v4.55c0 .97-.78 1.75-1.75 1.75H7.4c-.97 0-1.75-.78-1.75-1.75v-4.55c0-.97.78-1.75 1.75-1.75h1.55l.28-1.16c.14-.38.5-.64.92-.64ZM12 12.05a2.15 2.15 0 1 1 0 4.3 2.15 2.15 0 1 1 0-4.3Z"
          />
        </G>
      </G>
    </Svg>
  );
}
