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
import { colors, fonts, spacing } from '@/src/constants/design';
import { hasAccount, signIn } from '@/src/features/auth/service';
import { useCompanionModeStore } from '@/src/features/support-circle/mode';
import { redeemCompanionInvite, restoreCompanionSession } from '@/src/features/support-circle/remote';
import { normalizeInviteCode } from '@/src/features/support-circle/service';
import { isOnboardingComplete } from '@/src/lib/storage/secure';

export default function SignInScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [needsInviteCode, setNeedsInviteCode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async () => {
    const trimmedEmail = email.trim();
    setError(null);

    if (!trimmedEmail || !password) {
      setError('Please enter your email and password.');
      return;
    }
    if (needsInviteCode && !/^\d{6}$/.test(inviteCode)) {
      setError('Enter the 6-digit invitation code from your message.');
      return;
    }

    setLoading(true);
    try {
      const accountExists = await hasAccount();
      const role = await signIn(trimmedEmail, password);
      if (!role) {
        setError(
          accountExists ? 'Incorrect email or password.' : 'No account found for that email. Create one to get started.'
        );
        return;
      }
      if (role === 'companion') {
        let session = await restoreCompanionSession();
        if (!session && /^\d{6}$/.test(inviteCode)) {
          const redeemed = await redeemCompanionInvite(inviteCode, null);
          if (!redeemed.ok) {
            setNeedsInviteCode(true);
            setError(redeemed.message);
            return;
          }
          session = redeemed.session;
        }
        if (session) {
          await useCompanionModeStore.getState().hydrate('/companion');
          router.replace('/companion');
          return;
        }
        setNeedsInviteCode(true);
        setError('Enter the 6-digit invite code from your message to open her dashboard.');
        return;
      }

      const complete = await isOnboardingComplete();
      await useCompanionModeStore.getState().hydrate('/');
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
          {needsInviteCode ? (
            <View style={styles.invite}>
              <ThemedText variant="bodySmall" muted>
                {copy.onboarding.createAccountInviteCode}
              </ThemedText>
              <TextInput
                value={inviteCode}
                onChangeText={(value) => setInviteCode(normalizeInviteCode(value).slice(0, 6))}
                placeholder="000000"
                placeholderTextColor={colors.textLight}
                keyboardType="number-pad"
                inputMode="numeric"
                maxLength={6}
                textContentType="oneTimeCode"
                autoComplete="one-time-code"
                style={[onboardingFieldStyles.input, styles.codeInput]}
                accessibilityLabel="Six-digit invitation code"
              />
            </View>
          ) : null}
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
  invite: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  codeInput: {
    letterSpacing: 8,
    textAlign: 'center',
    fontSize: 24,
    lineHeight: 32,
    fontFamily: fonts.display,
  },
});
