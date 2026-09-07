import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { Screen } from '@/src/components/layout/Screen';
import { SettingsGroup, SettingsRow } from '@/src/components/profile/SettingsList';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, panel, spacing } from '@/src/constants/design';
import { signOut } from '@/src/features/auth/service';
import { scheduleHydrationReminders } from '@/src/features/hydration/service';
import { getProfileDisplayName, getProfileInitials } from '@/src/features/home/greeting';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import { withCurrentPregnancyTiming } from '@/src/features/bio-twin/pregnancy-timing';
import { useOnboardingStore } from '@/src/features/onboarding/store';
import { useCompanionAccess, useDashboardProfile } from '@/src/features/support-circle/mode';
import { getAcceptedSupportCircleMembers } from '@/src/features/support-circle/service';

async function handleSignOut() {
  try {
    await signOut();
  } catch (error) {
    console.error('[auth] signOut failed:', error);
  }
  router.replace('/(onboarding)/welcome');
}

function SignOutRow() {
  return (
    <View style={styles.signOutGroup}>
      <SettingsGroup>
        <SettingsRow
          label="Sign out"
          destructive
          icon={{
            ios: 'rectangle.portrait.and.arrow.right',
            android: 'logout',
            web: 'logout',
          }}
          onPress={() => void handleSignOut()}
          isLast
        />
      </SettingsGroup>
    </View>
  );
}

export default function ProfileTabScreen() {
  const { active } = useCompanionAccess();
  const profile = useDashboardProfile();
  const localProfile = useBioTwinStore((s) => s.profile);
  const updateSettings = useBioTwinStore((s) => s.updateSettings);
  const loadFromBioTwinProfile = useOnboardingStore((s) => s.loadFromBioTwinProfile);

  if (!profile) {
    return (
      <Screen>
        <ThemedText variant="hero" style={styles.title}>
          Profile
        </ThemedText>
        <ThemedText variant="body" muted>
          {active
            ? 'Could not load her profile. Sign in again with your companion invite code.'
            : 'Complete onboarding to view your profile.'}
        </ThemedText>
        <SignOutRow />
      </Screen>
    );
  }

  const effectiveProfile = withCurrentPregnancyTiming(profile);
  const displayName = getProfileDisplayName(effectiveProfile);
  const initials = getProfileInitials(effectiveProfile);
  const supportCircle = getAcceptedSupportCircleMembers(profile.settings.supportCircle);
  const supportValue =
    supportCircle.length === 0
      ? 'None'
      : supportCircle.length === 1
        ? '1 person'
        : `${supportCircle.length} people`;

  const openEditProfile = () => {
    if (!localProfile) return;
    loadFromBioTwinProfile(localProfile);
    router.push('/(onboarding)/review-profile');
  };

  if (active) {
    return (
      <Screen>
        <ThemedText variant="hero" style={styles.title}>
          Profile
        </ThemedText>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <ThemedText variant="title" style={styles.avatarText}>
              {initials}
            </ThemedText>
          </View>
          <View style={styles.profileCopy}>
            <ThemedText variant="body" style={styles.profileName}>
              {displayName}
            </ThemedText>
            <ThemedText variant="bodySmall" muted>
              Companion view
            </ThemedText>
            <ThemedText variant="caption" muted>
              Week {effectiveProfile.weekOfPregnancy} · Trimester {effectiveProfile.trimester}
            </ThemedText>
          </View>
        </View>

        <SignOutRow />
      </Screen>
    );
  }

  return (
    <Screen>
      <ThemedText variant="hero" style={styles.title}>
        Profile
      </ThemedText>

      <Pressable
        onPress={openEditProfile}
        style={({ pressed }) => [styles.profileCard, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Edit profile"
      >
        <View style={styles.avatar}>
          <ThemedText variant="title" style={styles.avatarText}>
            {initials}
          </ThemedText>
        </View>
        <View style={styles.profileCopy}>
          <ThemedText variant="body" style={styles.profileName}>
            {displayName}
          </ThemedText>
          <ThemedText variant="bodySmall" muted>
            Edit profile
          </ThemedText>
          <ThemedText variant="caption" muted>
            Week {effectiveProfile.weekOfPregnancy} · Trimester {effectiveProfile.trimester}
          </ThemedText>
        </View>
        <SymbolView
          name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
          size={14}
          tintColor={colors.textLight}
        />
      </Pressable>

      <SettingsGroup>
        <SettingsRow
          label="Hydration reminders"
          switchValue={profile.settings.hydrationReminderEnabled}
          onSwitchChange={async (value) => {
            await updateSettings({ hydrationReminderEnabled: value });
            await scheduleHydrationReminders(value);
          }}
        />
        <SettingsRow
          label="Support circle"
          value={supportValue}
          showChevron
          onPress={() => router.push('/support-circle')}
          isLast
        />
      </SettingsGroup>

      <SignOutRow />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 26,
    lineHeight: 32,
    marginBottom: spacing.lg,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    ...panel,
    borderWidth: 1,
    borderColor: colors.borderLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    marginBottom: spacing.lg,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.accentDark,
  },
  profileCopy: {
    flex: 1,
    gap: 2,
  },
  profileName: {
    fontSize: 16,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.88,
  },
  signOutGroup: {
    marginTop: spacing.lg,
  },
});
