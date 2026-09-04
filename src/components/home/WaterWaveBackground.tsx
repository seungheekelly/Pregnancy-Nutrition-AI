import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
    Easing,
    cancelAnimation,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, Path, Stop, LinearGradient as SvgGradient } from 'react-native-svg';

export const hydrationPalette = {
  card: '#FAFDFF',
  sky: '#D9F5FE',
  skyCenter: '#F0FBFF',
  waveBack: '#B3DCF3',
  waveFront: '#B3DCF3',
  waveBottom: '#C5E6F7',
  /** 1px rim, slightly darker than `sky` — same weight as the meal planner outline. */
  outline: '#BBE4F5',
} as const;

/** rgba form of `sky`, so the edge tint fades out without passing through grey. */
const SKY_EDGE = ['rgba(217, 245, 254, 1)', 'rgba(217, 245, 254, 0)'] as const;
/** The tint is fully gone 30% in from each edge; everything inside stays `skyCenter`. */
const EDGE_INSET = 0.3;

const WAVE_BASE = 16;
const WAVE_SHIFT = 36;
const WAVE_OVERHANG = 48;
const MIN_WATER = 36;
/** Fill drawn below the crest, enough to reach the bottom of the card at any level. */
const WAVE_BODY_EXTRA = 48;

interface WaveSpec {
  amplitude: number;
  cycles: number;
  /** Radians per second the crest travels. */
  speed: number;
  initialPhase: number;
}

/** Back layer: slower, longer swell. Front: quicker, shorter ripples. Speeds are incommensurate so crests do not re-lock. */
const BACK_WAVE: WaveSpec = {
  amplitude: 12,
  cycles: 0.62,
  speed: 0.28,
  initialPhase: 0.35,
};
const FRONT_WAVE: WaveSpec = {
  amplitude: 7.5,
  cycles: 0.92,
  speed: 0.47,
  initialPhase: 0.35 + Math.PI * 0.73,
};

interface WaterWaveBackgroundProps {
  /** 0–1 visual water height. 0 sits at the bottom; 1 fills toward the top. */
  fillRatio: number;
  style?: StyleProp<ViewStyle>;
}

export function WaterWaveBackground({ fillRatio, style }: WaterWaveBackgroundProps) {
  const instanceId = useId().replace(/:/g, '');
  const backGradientId = `wave-back-${instanceId}`;
  const frontGradientId = `wave-front-${instanceId}`;
  const [size, setSize] = useState({ width: 0, height: 0 });
  const fill = useSharedValue(fillRatio);
  const settled = useRef(false);

  const bodyHeight = size.height + WAVE_BODY_EXTRA;
  const back = useWaveLayer(size.width, bodyHeight, BACK_WAVE);
  const front = useWaveLayer(size.width, bodyHeight, FRONT_WAVE);

  useEffect(() => {
    // The first value is already correct, so only later changes are worth animating.
    if (!settled.current) {
      settled.current = true;
      fill.value = fillRatio;
      return;
    }
    fill.value = withTiming(fillRatio, { duration: 640, easing: Easing.out(Easing.cubic) });
  }, [fill, fillRatio]);

  /** Translating the surface keeps this off the layout pass, unlike animating height. */
  const waterStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: size.height - Math.max(MIN_WATER, fill.value * size.height) }],
  }));

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize((current) => (current.width === width && current.height === height ? current : { width, height }));
  };

  const gradientSpan = String(Math.max(size.height, MIN_WATER));
  const ready = size.width > 0 && size.height > 0;

  return (
    <View pointerEvents="none" onLayout={onLayout} style={[styles.wrap, style]}>
      <LinearGradient
        colors={SKY_EDGE}
        start={{ x: 0, y: 0.5 }}
        end={{ x: EDGE_INSET, y: 0.5 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={SKY_EDGE}
        start={{ x: 1, y: 0.5 }}
        end={{ x: 1 - EDGE_INSET, y: 0.5 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={SKY_EDGE}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: EDGE_INSET }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={SKY_EDGE}
        start={{ x: 0.5, y: 1 }}
        end={{ x: 0.5, y: 1 - EDGE_INSET }}
        style={StyleSheet.absoluteFill}
      />
      <Animated.View style={[styles.water, waterStyle]}>
        {ready ? (
          <>
            <Animated.View
              style={[styles.layer, { left: -WAVE_OVERHANG - WAVE_SHIFT }, back.style]}
            >
              <Svg width={back.drawWidth} height={bodyHeight}>
                <Defs>
                  <SvgGradient
                    id={backGradientId}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2={gradientSpan}
                    gradientUnits="userSpaceOnUse"
                  >
                    <Stop offset="0" stopColor={hydrationPalette.waveBack} />
                    <Stop offset="1" stopColor={hydrationPalette.waveBottom} />
                  </SvgGradient>
                </Defs>
                <Path d={back.path} fill={`url(#${backGradientId})`} opacity={0.6} />
              </Svg>
            </Animated.View>
            <Animated.View
              style={[styles.layer, { left: -WAVE_OVERHANG + WAVE_SHIFT }, front.style]}
            >
              <Svg width={front.drawWidth} height={bodyHeight}>
                <Defs>
                  <SvgGradient
                    id={frontGradientId}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2={gradientSpan}
                    gradientUnits="userSpaceOnUse"
                  >
                    <Stop offset="0" stopColor={hydrationPalette.waveFront} />
                    <Stop offset="1" stopColor={hydrationPalette.waveBottom} />
                  </SvgGradient>
                </Defs>
                <Path d={front.path} fill={`url(#${frontGradientId})`} opacity={0.5} />
              </Svg>
            </Animated.View>
          </>
        ) : null}
      </Animated.View>
    </View>
  );
}

/**
 * Advancing a sine's phase is the same as sliding it sideways, so the path is
 * drawn once with an extra period of overhang and looped with a transform.
 * That keeps the motion entirely on the UI thread — no per-frame redraws.
 */
function useWaveLayer(width: number, bodyHeight: number, wave: WaveSpec) {
  const pathWidth = width + WAVE_OVERHANG * 2;
  const period = pathWidth / wave.cycles;
  const drawWidth = pathWidth + period;
  const shift = useSharedValue(0);

  const path = useMemo(
    () =>
      width > 0
        ? buildWavePath(drawWidth, bodyHeight, {
            amplitude: wave.amplitude,
            cycles: drawWidth / period,
            phase: wave.initialPhase,
          })
        : '',
    [bodyHeight, drawWidth, period, wave.amplitude, wave.initialPhase, width]
  );

  useEffect(() => {
    if (width <= 0) return;
    shift.value = 0;
    shift.value = withRepeat(
      withTiming(-period, {
        duration: ((Math.PI * 2) / wave.speed) * 1000,
        easing: Easing.linear,
      }),
      -1,
      false
    );
    return () => cancelAnimation(shift);
  }, [period, shift, wave.speed, width]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: shift.value }],
  }));

  return { path, drawWidth, style };
}

function buildWavePath(
  width: number,
  bodyHeight: number,
  opts: { amplitude: number; cycles: number; phase: number }
): string {
  const steps = Math.max(48, Math.round(width / 4));
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * width;
    const y = WAVE_BASE + Math.sin((i / steps) * Math.PI * 2 * opts.cycles + opts.phase) * opts.amplitude;
    d += i === 0 ? `M${x} ${y}` : `L${x} ${y}`;
  }
  d += `L${width} ${bodyHeight} L0 ${bodyHeight} Z`;
  return d;
}

const styles = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    backgroundColor: hydrationPalette.skyCenter,
  },
  water: {
    ...StyleSheet.absoluteFill,
  },
  layer: {
    position: 'absolute',
    top: 0,
  },
});
