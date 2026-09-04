import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { layout } from '@/src/constants/design';
import { useCameraNavStore } from '@/src/features/meals/camera-nav';

const STATUS_FG = '#000000';
const STATUS_BORDER = 'rgba(0, 0, 0, 0.8)';

function formatStatusTime(date: Date): string {
  const hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

function CellularBars() {
  const heights = [4, 6, 8, 10];
  return (
    <View style={styles.cellular} aria-hidden>
      {heights.map((height) => (
        <View key={height} style={[styles.cellularBar, { height }]} />
      ))}
    </View>
  );
}

function BatteryIcon() {
  return (
    <View style={styles.battery} aria-hidden>
      <View style={styles.batteryBody}>
        <View style={styles.batteryFill} />
      </View>
      <View style={styles.batteryCap} />
    </View>
  );
}

function StatusIcon({ ios, android, web }: { ios: string; android: string; web: string }) {
  return (
    <SymbolView
      name={{ ios: ios as never, android: android as never, web: web as never }}
      size={16}
      tintColor={STATUS_FG}
      style={styles.icon}
    />
  );
}

/** iOS-style status bar for web preview — native devices use the OS status bar. */
export function StatusBarChrome() {
  const [timeLabel, setTimeLabel] = useState(() => formatStatusTime(new Date()));
  const libraryPickerOpen = useCameraNavStore((s) => s.libraryPickerOpen);

  useEffect(() => {
    if (Platform.OS !== 'web') return;

    const tick = () => setTimeLabel(formatStatusTime(new Date()));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  if (Platform.OS !== 'web' || libraryPickerOpen) return null;

  return (
    <View
      nativeID="preview-status-bar"
      style={styles.bar}
      pointerEvents="none"
      aria-hidden
    >
      <Text style={styles.time} pointerEvents="none">
        {timeLabel}
      </Text>
      <View style={styles.trailing} pointerEvents="none">
        <CellularBars />
        <StatusIcon ios="wifi" android="wifi" web="wifi" />
        <BatteryIcon />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: layout.statusBarHeight,
    zIndex: 8,
    pointerEvents: 'none',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 28,
    backgroundColor: 'transparent',
  },
  time: {
    fontSize: 15,
    fontWeight: '600',
    color: STATUS_FG,
    letterSpacing: -0.3,
    fontVariant: ['tabular-nums'],
  },
  trailing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cellular: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 1.5,
    height: 12,
    marginRight: 2,
  },
  cellularBar: {
    width: 3,
    borderRadius: 1,
    backgroundColor: STATUS_FG,
  },
  icon: {
    width: 18,
    height: 16,
  },
  battery: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 12,
    marginLeft: 1,
  },
  batteryBody: {
    width: 24,
    height: 11,
    borderWidth: 1.25,
    borderColor: STATUS_BORDER,
    borderRadius: 2.5,
    padding: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  batteryFill: {
    width: '94%',
    height: '100%',
    borderRadius: 1,
    backgroundColor: STATUS_FG,
  },
  batteryCap: {
    width: 1.5,
    height: 4,
    marginLeft: 1,
    borderTopRightRadius: 0.5,
    borderBottomRightRadius: 0.5,
    backgroundColor: STATUS_BORDER,
  },
});
