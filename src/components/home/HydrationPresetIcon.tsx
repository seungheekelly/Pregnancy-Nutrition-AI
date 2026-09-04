import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { radius } from '@/src/constants/design';
import type { HydrationLogSource } from '@/src/types';

/** Solid silhouettes on a 24x24 grid: droplet, tumbler, bottle. */
const PRESET_PATHS: Record<HydrationLogSource, string> = {
  sip: 'M12 2.2c4.1 4.9 6.3 8.3 6.3 11.4A6.3 6.3 0 0 1 12 20.2a6.3 6.3 0 0 1-6.3-6.6c0-3.1 2.2-6.5 6.3-11.4z',
  glass: 'M6.4 2.8h11.2l-1.2 16.2A2.4 2.4 0 0 1 14 21.4h-4a2.4 2.4 0 0 1-2.4-2.4L6.4 2.8z',
  bottle:
    'M10.2 1.8h3.6v2.4c0 .7.2 1.3.7 1.8l.9 1.1c.6.8 1 1.7 1 2.7v9.1a2.2 2.2 0 0 1-2.2 2.2H9.8a2.2 2.2 0 0 1-2.2-2.2V9.8c0-1 .4-1.9 1-2.7l.9-1.1c.5-.5.7-1.1.7-1.8V1.8z',
  custom: 'M12 2.2c4.1 4.9 6.3 8.3 6.3 11.4A6.3 6.3 0 0 1 12 20.2a6.3 6.3 0 0 1-6.3-6.6c0-3.1 2.2-6.5 6.3-11.4z',
};

export const HYDRATION_ICON_COLOR = '#3F93C4';

export const HYDRATION_ICON_CIRCLE = '#E8F5FD';

interface HydrationPresetIconProps {
  source: HydrationLogSource;
  size?: number;
  color?: string;
}

export function HydrationPresetIcon({ source, size = 22, color }: HydrationPresetIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={PRESET_PATHS[source]} fill={color ?? HYDRATION_ICON_COLOR} />
    </Svg>
  );
}

interface HydrationIconBadgeProps {
  source: HydrationLogSource;
  size?: number;
  iconSize?: number;
  backgroundColor?: string;
}

export function HydrationIconBadge({
  source,
  size = 38,
  iconSize = 20,
  backgroundColor,
}: HydrationIconBadgeProps) {
  return (
    <View style={[styles.badge, { width: size, height: size, backgroundColor: backgroundColor ?? HYDRATION_ICON_CIRCLE }]}>
      <HydrationPresetIcon source={source} size={iconSize} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: radius.md,
    borderCurve: 'continuous',
    backgroundColor: HYDRATION_ICON_CIRCLE,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
