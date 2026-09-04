import { Link, usePathname, type Href } from 'expo-router';
import { Platform, Pressable, StyleSheet, type TextStyle, type ViewStyle } from 'react-native';

import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors } from '@/src/constants/design';
import { resolveHref } from '@/src/features/support-circle/route';

interface RouteLinkProps {
  href: Href;
  children: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
  variant?: 'text' | 'ghost';
}

export function RouteLink({ href, children, style, textStyle, variant = 'text' }: RouteLinkProps) {
  const pathname = usePathname();
  const resolved = (
    typeof href === 'string' ? resolveHref(pathname, href) : href
  ) as Href;

  return (
    <Link href={resolved} asChild>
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
