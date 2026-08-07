import { useState } from 'react';
import { router } from 'expo-router';
import { StyleSheet, TextInput, View } from 'react-native';

import { OnboardingHeader } from '@/src/components/onboarding/OnboardingHeader';
import { OnboardingStep } from '@/src/components/onboarding/OnboardingStep';
import { onboardingFieldStyles } from '@/src/components/onboarding/onboarding-styles';
import { Screen } from '@/src/components/layout/Screen';
import { Button } from '@/src/components/ui/Button';
import { RouteLink } from '@/src/components/ui/RouteLink';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, spacing } from '@/src/constants/design';
import { createAccount } from '@/src/features/auth/service';
import { startFreshOnboardingSession } from '@/src/features/onboarding/session';
import { useOnboardingStore } from '@/src/features/onboarding/store';

export default function CreateAccountScreen() {
  const setEmail = useOnboardingStore((s) => s.setEmail);
  const [email, setEmailLocal] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleContinue = async () => {
    const trimmedEmail = email.trim();
    setError(null);

    if (!trimmedEmail || !password) {
      setError('Please enter an email and password.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSaving(true);
    try {
      await startFreshOnboardingSession();
      await createAccount(trimmedEmail, password);
      setEmail(trimmedEmail);
      router.replace('/(onboarding)/medical-trust');
    } catch {
      setError('Something went wrong saving your account. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <View style={onboardingFieldStyles.content}>
        <OnboardingStep step={1} />
        <OnboardingHeader
          title={copy.onboarding.createAccountTitle}
          subtitle={copy.onboarding.createAccountSubtitle}
        />

        <View style={styles.form}>
          <TextInput
            style={onboardingFieldStyles.input}
            placeholder="Email"
            placeholderTextColor={colors.textLight}
            value={email}
            onChangeText={setEmailLocal}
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
            autoComplete="new-password"
          />
          <TextInput
            style={onboardingFieldStyles.input}
            placeholder="Confirm password"
            placeholderTextColor={colors.textLight}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            autoComplete="new-password"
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
            title={saving ? 'Saving…' : 'Continue'}
            variant="cta"
            size="lg"
            style={onboardingFieldStyles.cta}
            onPress={handleContinue}
            disabled={saving}
          />
          <RouteLink href="/(onboarding)/sign-in" style={styles.signInLink} textStyle={onboardingFieldStyles.linkText}>
            Already have an account?
          </RouteLink>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  signInLink: {
    paddingVertical: spacing.xs,
  },
});
