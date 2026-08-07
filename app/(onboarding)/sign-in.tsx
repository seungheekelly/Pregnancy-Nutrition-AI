import { useState } from 'react';
import { router } from 'expo-router';
import { StyleSheet, TextInput, View } from 'react-native';

import { OnboardingHeader } from '@/src/components/onboarding/OnboardingHeader';
import { onboardingFieldStyles } from '@/src/components/onboarding/onboarding-styles';
import { Screen } from '@/src/components/layout/Screen';
import { Button } from '@/src/components/ui/Button';
import { RouteLink } from '@/src/components/ui/RouteLink';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, spacing } from '@/src/constants/design';
import { getAccountEmail, hasAccount, signIn } from '@/src/features/auth/service';
import { isOnboardingComplete } from '@/src/lib/storage/secure';

export default function SignInScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async () => {
    const trimmedEmail = email.trim();
    setError(null);

    if (!trimmedEmail || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setLoading(true);
    try {
      const accountExists = await hasAccount();
      if (!accountExists) {
        setError('No account found on this device. Create one to get started.');
        return;
      }

      const storedEmail = await getAccountEmail();
      const ok = await signIn(trimmedEmail, password);
      if (!ok) {
        setError('Incorrect email or password.');
        return;
      }

      void storedEmail;
      const complete = await isOnboardingComplete();
      if (complete) {
        router.replace('/(tabs)');
      } else {
        router.replace('/(onboarding)/medical-trust');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <View style={[onboardingFieldStyles.content, styles.content]}>
        <OnboardingHeader title={copy.onboarding.signInTitle} subtitle={copy.onboarding.signInSubtitle} />

        <View style={styles.form}>
          <TextInput
            style={onboardingFieldStyles.input}
            placeholder="Email"
            placeholderTextColor={colors.textLight}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
          />
          <TextInput
            style={onboardingFieldStyles.input}
            placeholder="Password"
            placeholderTextColor={colors.textLight}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="current-password"
          />
        </View>

        {error ? (
          <View style={onboardingFieldStyles.errorBox}>
            <ThemedText variant="bodySmall" style={onboardingFieldStyles.errorText}>
              {error}
            </ThemedText>
          </View>
        ) : null}

        <View style={onboardingFieldStyles.actions}>
          <Button
            title={loading ? 'Signing in…' : 'Sign in'}
            variant="cta"
            size="lg"
            style={onboardingFieldStyles.cta}
            onPress={handleSignIn}
            disabled={loading}
          />
          <RouteLink href="/(onboarding)/create-account" variant="ghost">
            Create an account
          </RouteLink>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.xxl,
  },
  form: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});
