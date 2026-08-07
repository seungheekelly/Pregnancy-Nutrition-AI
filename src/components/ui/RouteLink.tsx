import { Link, type Href } from 'expo-router';
import { Platform, Pressable, StyleSheet, type TextStyle, type ViewStyle } from 'react-native';

import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors } from '@/src/constants/design';

interface RouteLinkProps {
  href: Href;
  children: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
  variant?: 'text' | 'ghost';
}

export function RouteLink({ href, children, style, textStyle, variant = 'text' }: RouteLinkProps) {
  return (
    <Link href={href} asChild>
      <Pressable
        style={({ pressed }) => [
          styles.base,
          variant === 'ghost' && styles.ghost,
          pressed && styles.pressed,
          style,
        ]}
        accessibilityRole="link"
      >
        <ThemedText
          variant="bodySmall"
          style={[variant === 'ghost' ? styles.ghostText : styles.linkText, textStyle]}
          pointerEvents="none"
        >
          {children}
        </ThemedText>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  base: {
    ...(Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null),
  },
  ghost: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  linkText: {
    textDecorationLine: 'underline',
  },
  ghostText: {
    color: colors.accent,
  },
});
