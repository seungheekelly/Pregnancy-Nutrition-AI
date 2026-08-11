import { router } from 'expo-router';
import { ImageBackground, Platform, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { landingBackground } from '@/src/assets/images';
import { AppLogo } from '@/src/components/ui/AppLogo';
import { Button } from '@/src/components/ui/Button';
import { RouteLink } from '@/src/components/ui/RouteLink';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, fonts, layout, radius, spacing } from '@/src/constants/design';
import { getScreenTopPadding } from '@/src/lib/layout-insets';

const backgroundSource: ImageSourcePropType =
  Platform.OS === 'web' ? { uri: '/landing-background.jpg?v=4' } : landingBackground;

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();

  return (
    <ImageBackground
      source={backgroundSource}
      style={styles.background}
      imageStyle={styles.backgroundImage}
      resizeMode="cover"
      accessibilityIgnoresInvertColors
    >
      <View
        style={[
          styles.content,
          {
            paddingTop: getScreenTopPadding(insets.top) + spacing.xl + spacing.lg + spacing.md,
            paddingBottom: insets.bottom + layout.bottomInsetExtra + 35,
          },
        ]}
      >
        <View style={styles.textBlock}>
          <ThemedText variant="hero" style={styles.welcomeLabel}>
            Welcome to
          </ThemedText>
          <AppLogo size={68} numberOfLines={1} style={styles.logo} />
          <ThemedText variant="body" style={styles.subtitle}>
            {copy.onboarding.welcomeSubtitle}
          </ThemedText>
        </View>

        <View style={styles.actions}>
          <Button
            title={copy.onboarding.welcomeCta}
            size="md"
            onPress={() => router.push('/(onboarding)/create-account')}
            style={styles.cta}
            titleStyle={styles.ctaText}
          />
          <RouteLink href="/(onboarding)/sign-in" style={styles.signIn} textStyle={styles.signInText}>
            {copy.onboarding.welcomeSignIn}
          </RouteLink>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: colors.background,
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    justifyContent: 'space-between',
    backgroundColor: 'transparent',
  },
  textBlock: {
    gap: 0,
    alignSelf: 'flex-start',
  },
  welcomeLabel: {
    color: colors.text,
    fontFamily: fonts.body,
    fontWeight: '400',
    letterSpacing: -0.5,
    fontSize: 24,
    lineHeight: 30,
    marginBottom: 0,
  },
  logo: {
    marginTop: -4,
    marginBottom: -2,
    flexShrink: 0,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '400',
    color: colors.text,
    maxWidth: 205,
  },
  actions: {
    gap: spacing.xs,
    alignItems: 'center',
  },
  cta: {
    alignSelf: 'stretch',
    borderRadius: radius.full,
    backgroundColor: colors.cta,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.lg,
  },
  ctaText: {
    color: colors.ctaText,
    fontFamily: fonts.body,
    fontWeight: '400',
    fontSize: 15,
  },
  signIn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  signInText: {
    color: colors.text,
    fontFamily: fonts.body,
    fontWeight: '400',
    fontSize: 13,
    textDecorationLine: 'underline',
  },
});
