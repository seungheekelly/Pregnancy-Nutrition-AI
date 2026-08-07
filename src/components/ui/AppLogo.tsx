import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';

import { colors, fonts } from '@/src/constants/design';

interface AppLogoProps extends TextProps {
  size?: number;
  color?: string;
  style?: TextStyle;
}

export function AppLogo({ size = 32, color = colors.text, style, ...props }: AppLogoProps) {
  return (
    <Text
      style={[styles.logo, { fontSize: size, lineHeight: size * 1.2, color }, style]}
      {...props}
    >
      Mothered
    </Text>
  );
}

const styles = StyleSheet.create({
  logo: {
    fontFamily: fonts.logo,
  },
});
