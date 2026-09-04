import { useState } from 'react';
import { router, useLocalSearchParams, usePathname } from 'expo-router';
import { StyleSheet, TextInput, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';

import { AccountRolePicker } from '@/src/components/onboarding/AccountRolePicker';
import { OnboardingHeader } from '@/src/components/onboarding/OnboardingHeader';
import { onboardingFieldStyles } from '@/src/components/onboarding/onboarding-styles';
import { Screen } from '@/src/components/layout/Screen';
import { Button } from '@/src/components/ui/Button';
import { RouteLink } from '@/src/components/ui/RouteLink';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, fonts, spacing } from '@/src/constants/design';
import { createAccount, type AccountRole } from '@/src/features/auth/service';
import { isCompanionPath } from '@/src/features/support-circle/route';
import { startFreshOnboardingSession } from '@/src/features/onboarding/session';
import { useOnboardingStore } from '@/src/features/onboarding/store';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import { useCompanionModeStore } from '@/src/features/support-circle/mode';
import { redeemCompanionInvite } from '@/src/features/support-circle/remote';
import { normalizeInviteCode } from '@/src/features/support-circle/service';

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseRole(value: string | undefined): AccountRole {
  return value === 'companion' ? 'companion' : 'mom';
}

export default function CreateAccountScreen() {
  const params = useLocalSearchParams<{ role?: string | string[]; invite?: string | string[] }>();
  const companionSite = isCompanionPath(usePathname());
  const setEmail = useOnboardingStore((s) => s.setEmail);
  const updateSettings = useBioTwinStore((s) => s.updateSettings);
  const [role, setRole] = useState<AccountRole>(
    companionSite ? 'companion' : parseRole(firstParam(params.role))
  );
  const [inviteCode, setInviteCode] = useState(normalizeInviteCode(firstParam(params.invite) ?? ''));
  const [email, setEmailLocal] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRoleChange = (next: AccountRole) => {
    setError(null);
    setRole(next);
  };

  const handleInviteChange = (value: string) => {
    setError(null);
    setInviteCode(value.replace(/\D/g, '').slice(0, 6));
  };

  const handlePasteCode = async () => {
    try {
      const text = await Clipboard.getStringAsync();
      const next = normalizeInviteCode(text);
      if (!/^\d{6}$/.test(next)) {
        setError('No 6-digit code found on the clipboard.');
        return;
      }
      setError(null);
      setInviteCode(next);
    } catch {
      setError('Could not paste. Type the 6-digit code instead.');
    }
  };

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
    if (role === 'companion' && !/^\d{6}$/.test(inviteCode)) {
      setError('Enter the 6-digit invitation code from your message.');
      return;
    }

    setSaving(true);
    try {
      if (role === 'companion') {
        const result = await redeemCompanionInvite(
          inviteCode,
          useBioTwinStore.getState().profile,
          async (members) => {
            await updateSettings({ supportCircle: members });
          }
        );
        if (!result.ok) {
          setError(result.message);
          return;
        }
        await createAccount(trimmedEmail, password, 'companion', inviteCode);
        await useCompanionModeStore.getState().hydrate('/companion');
        router.replace('/companion');
        return;
      }

      await startFreshOnboardingSession();
      await createAccount(trimmedEmail, password, 'mom');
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
        <OnboardingHeader
          title={copy.onboarding.createAccountTitle}
          subtitle={role === 'companion' ? copy.onboarding.createAccountCompanionSubtitle : undefined}
        />

        {companionSite ? null : <AccountRolePicker value={role} onChange={handleRoleChange} />}

        {role === 'companion' ? (
          <View style={styles.invite}>
            <ThemedText variant="bodySmall" muted>
              {copy.onboarding.createAccountInviteCode}
            </ThemedText>
            <TextInput
              value={inviteCode}
              onChangeText={handleInviteChange}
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
            <Button title="Paste code" variant="ghost" onPress={() => void handlePasteCode()} disabled={saving} />
          </View>
        ) : null}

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
            onPress={() => void handleContinue()}
            disabled={saving || (role === 'companion' && inviteCode.length !== 6)}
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
  invite: {
    gap: spacing.sm,
  },
  codeInput: {
    letterSpacing: 8,
    textAlign: 'center',
    fontSize: 24,
    lineHeight: 32,
    fontFamily: fonts.display,
  },
  signInLink: {
    paddingVertical: spacing.xs,
  },
});
