import { Canvas, Fill, Shader, Skia } from '@shopify/react-native-skia';
import { useMemo, useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { SUNRISE_SKSL, TIDE_SKSL } from '@/src/components/ui/glass-card/shaders';
import { glassPalette } from '@/src/constants/design-glass';

type WashKind = 'sunrise' | 'tide';

function makeEffect(source: string | undefined) {
  if (!source) return null;
  try {
    return Skia.RuntimeEffect.Make(source);
  } catch (error) {
    console.warn('[SkiaWash] shader failed', error);
    return null;
  }
}

export function SkiaWash({
  kind = 'sunrise',
  style,
}: {
  kind?: WashKind;
  style?: StyleProp<ViewStyle>;
}) {
  const [layout, setLayout] = useState({ width: 0, height: 0 });
  const effect = useMemo(
    () => makeEffect(kind === 'tide' ? TIDE_SKSL : SUNRISE_SKSL),
    [kind]
  );
  const ready = layout.width > 1 && layout.height > 1 && effect;

  return (
    <View
      pointerEvents="none"
      style={[
        styles.root,
        { backgroundColor: kind === 'tide' ? glassPalette.deep : glassPalette.sky },
        style,
      ]}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        setLayout({ width, height });
      }}
    >
      {ready ? (
        <Canvas style={StyleSheet.absoluteFill}>
          <Fill>
            <Shader source={effect} uniforms={{ size: [layout.width, layout.height] }} />
          </Fill>
        </Canvas>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    overflow: 'hidden',
  },
});
