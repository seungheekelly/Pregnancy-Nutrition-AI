import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { landingBackground } from '@/src/assets/images';
import { AppLogo } from '@/src/components/ui/AppLogo';
import { Button } from '@/src/components/ui/Button';
import { RouteLink } from '@/src/components/ui/RouteLink';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, layout, spacing, typography } from '@/src/constants/design';
import { getScreenTopPadding } from '@/src/lib/layout-insets';

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.background}>
      <Image
        source={landingBackground}
        style={styles.landingImage}
        contentFit="cover"
        contentPosition={{ left: 0, bottom: 0 }}
        recyclingKey="landing-background-cover"
        accessibilityIgnoresInvertColors
      />
      <View
        style={[
          styles.content,
          {
            paddingTop: getScreenTopPadding(insets.top) + spacing.sm,
            paddingBottom: insets.bottom + layout.bottomInsetExtra + 25 + (__DEV__ ? 56 : 0),
          },
        ]}
      >
        <View style={styles.textBlock}>
          <AppLogo size={80} numberOfLines={1} color={colors.text} style={styles.logo} />
          <ThemedText variant="body" style={styles.subtitle} numberOfLines={1}>
            {copy.onboarding.welcomeSubtitle}
          </ThemedText>
        </View>

        <View style={styles.actions}>
          <Button
            title={copy.onboarding.welcomeCta}
            onPress={() => router.push('/(onboarding)/create-account')}
            style={styles.cta}
          />
          <RouteLink href="/(onboarding)/sign-in" style={styles.signIn}>
            {copy.onboarding.welcomeSignIn}
          </RouteLink>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    overflow: 'hidden',
    backgroundColor: colors.background,
  },
  landingImage: {
    ...StyleSheet.absoluteFill,
    pointerEvents: 'none',
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    justifyContent: 'space-between',
    backgroundColor: 'transparent',
  },
  textBlock: {
    gap: 0,
    alignSelf: 'center',
    alignItems: 'center',
  },
  logo: {
    marginBottom: -2,
    flexShrink: 0,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.text,
    textAlign: 'center',
    marginTop: -2,
  },
  actions: {
    gap: spacing.xs,
    alignItems: 'center',
  },
  cta: {
    alignSelf: 'stretch',
  },
  signIn: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
});
