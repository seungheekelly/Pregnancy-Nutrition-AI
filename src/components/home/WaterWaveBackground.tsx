import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Defs, G, LinearGradient as SvgGradient, Path, Stop } from 'react-native-svg';

export const hydrationPalette = {
  card: '#FAFDFF',
  sky: ['#E5F6FF', '#F2FAFF', '#FCFFFF'] as const,
  waveBack: '#B3DCF3',
  waveFront: '#B3DCF3',
  waveBottom: '#C5E6F7',
} as const;

const WAVE_BASE = 16;
const WAVE_FILL = 2000;
const WAVE_SHIFT = 36;
const WAVE_OVERHANG = 48;

/** Back layer: slower, longer swell. Front: quicker, shorter ripples. Speeds are incommensurate so crests do not re-lock. */
const BACK_WAVE = {
  amplitude: 12,
  cycles: 0.62,
  speed: 0.28,
  initialPhase: 0.35,
} as const;
const FRONT_WAVE = {
  amplitude: 7.5,
  cycles: 0.92,
  speed: 0.47,
  initialPhase: 0.35 + Math.PI * 0.73,
} as const;

interface WaterWaveBackgroundProps {
  /** 0–1 visual water height. 0 sits at the bottom; 1 fills toward the top. */
  fillRatio: number;
  style?: StyleProp<ViewStyle>;
}

export function WaterWaveBackground({ fillRatio, style }: WaterWaveBackgroundProps) {
  const fill = useSharedValue(fillRatio);
  const containerHeight = useSharedValue(0);
  const instanceId = useId().replace(/:/g, '');
  const backGradientId = `wave-back-${instanceId}`;
  const frontGradientId = `wave-front-${instanceId}`;
  const [width, setWidth] = useState(0);
  const [waterHeight, setWaterHeight] = useState(0);
  const [phases, setPhases] = useState({
    back: BACK_WAVE.initialPhase,
    front: FRONT_WAVE.initialPhase,
  });
  const phasesRef = useRef(phases);

  useEffect(() => {
    fill.value = withTiming(fillRatio, { duration: 640, easing: Easing.out(Easing.cubic) });
  }, [fill, fillRatio]);

  useEffect(() => {
    let frame = 0;
    let last = 0;
    let lastDraw = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (last === 0) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      phasesRef.current = {
        back: phasesRef.current.back + dt * BACK_WAVE.speed,
        front: phasesRef.current.front + dt * FRONT_WAVE.speed,
      };
      if (now - lastDraw < 32) return;
      lastDraw = now;
      setPhases(phasesRef.current);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);

  const waterStyle = useAnimatedStyle(() => ({
    height: Math.max(36, fill.value * containerHeight.value),
  }));

  const onLayout = (event: LayoutChangeEvent) => {
    const nextWidth = event.nativeEvent.layout.width;
    containerHeight.value = event.nativeEvent.layout.height;
    setWidth((current) => (current === nextWidth ? current : nextWidth));
  };

  const pathWidth = width + WAVE_OVERHANG * 2;
  const backPath = useMemo(
    () =>
      width > 0
        ? buildWavePath(pathWidth, {
            amplitude: BACK_WAVE.amplitude,
            cycles: BACK_WAVE.cycles,
            phase: phases.back,
          })
        : '',
    [pathWidth, phases.back, width]
  );
  const frontPath = useMemo(
    () =>
      width > 0
        ? buildWavePath(pathWidth, {
            amplitude: FRONT_WAVE.amplitude,
            cycles: FRONT_WAVE.cycles,
            phase: phases.front,
          })
        : '',
    [pathWidth, phases.front, width]
  );

  return (
    <View pointerEvents="none" onLayout={onLayout} style={[styles.wrap, style]}>
      <LinearGradient
        colors={[...hydrationPalette.sky]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Animated.View
        onLayout={(event) => setWaterHeight(event.nativeEvent.layout.height)}
        style={[styles.water, waterStyle]}
      >
        {width > 0 ? (
          <Svg width={width} height={WAVE_FILL}>
            <Defs>
              <SvgGradient
                id={backGradientId}
                x1="0"
                y1="0"
                x2="0"
                y2={String(Math.max(waterHeight, 36))}
                gradientUnits="userSpaceOnUse"
              >
                <Stop offset="0" stopColor={hydrationPalette.waveBack} />
                <Stop offset="1" stopColor={hydrationPalette.waveBottom} />
              </SvgGradient>
              <SvgGradient
                id={frontGradientId}
                x1="0"
                y1="0"
                x2="0"
                y2={String(Math.max(waterHeight, 36))}
                gradientUnits="userSpaceOnUse"
              >
                <Stop offset="0" stopColor={hydrationPalette.waveFront} />
                <Stop offset="1" stopColor={hydrationPalette.waveBottom} />
              </SvgGradient>
            </Defs>
            <G transform={`translate(${-WAVE_OVERHANG - WAVE_SHIFT}, 0)`}>
              <Path d={backPath} fill={`url(#${backGradientId})`} opacity={0.6} />
            </G>
            <G transform={`translate(${-WAVE_OVERHANG + WAVE_SHIFT}, 0)`}>
              <Path d={frontPath} fill={`url(#${frontGradientId})`} opacity={0.6} />
            </G>
          </Svg>
        ) : null}
      </Animated.View>
    </View>
  );
}

function buildWavePath(
  width: number,
  opts: { amplitude: number; cycles: number; phase: number }
): string {
  const steps = 80;
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * width;
    const y = WAVE_BASE + Math.sin((i / steps) * Math.PI * 2 * opts.cycles + opts.phase) * opts.amplitude;
    d += i === 0 ? `M${x} ${y}` : `L${x} ${y}`;
  }
  d += `L${width} ${WAVE_FILL} L0 ${WAVE_FILL} Z`;
  return d;
}

const styles = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    backgroundColor: hydrationPalette.card,
  },
  water: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
});
