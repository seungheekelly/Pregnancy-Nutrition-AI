import { useEffect, useState } from 'react';
import { router, Stack } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Alert, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { FeatureAccessList } from '@/src/components/support-circle/FeatureAccessList';
import { RelationshipPicker } from '@/src/components/support-circle/RelationshipPicker';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { onboardingFieldStyles } from '@/src/components/onboarding/onboarding-styles';
import { colors, spacing } from '@/src/constants/design';
import { getProfileFirstName } from '@/src/features/home/greeting';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import { DEFAULT_FEATURE_ACCESS } from '@/src/features/support-circle/constants';
import { publishAllSupportInvites, publishSupportInvite } from '@/src/features/support-circle/remote';
import {
  copyCompanionInviteLink,
  findReusableSupportInvite,
  isSixDigitInviteCode,
  shareCompanionInvite,
  upsertSupportCircleInvite,
} from '@/src/features/support-circle/service';
import type { SupportCircleAccessLevel, SupportCircleFeatureAccess, SupportCircleFeatureId, SupportCircleRelationship } from '@/src/types';

function InviteHeader() {
  return (
    <Stack.Screen
      options={{
        title: 'Invite a companion',
        headerLeft: () => (
          <Pressable
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
                return;
              }
              router.replace('/support-circle');
            }}
            hitSlop={8}
            style={styles.headerBack}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <SymbolView
              name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
              size={20}
              tintColor={colors.text}
            />
          </Pressable>
        ),
      }}
    />
  );
}

export default function SupportCircleInviteScreen() {
  const profile = useBioTwinStore((s) => s.profile);
  const updateSettings = useBioTwinStore((s) => s.updateSettings);
  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState<SupportCircleRelationship>('partner');
  const [customRelationship, setCustomRelationship] = useState('');
  const [access, setAccess] = useState<SupportCircleFeatureAccess>(DEFAULT_FEATURE_ACCESS);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const latest = useBioTwinStore.getState().profile;
    if (!latest) return;
    void publishAllSupportInvites(latest).catch((error) => {
      console.error('[support-circle] publish existing invites failed:', error);
    });
  }, []);

  useEffect(() => {
    if (!profile) return;
    const existing = findReusableSupportInvite(profile.settings.supportCircle, {
      name,
      relationship,
      customRelationship,
    });
    setAccess(existing ? existing.access : DEFAULT_FEATURE_ACCESS);
  }, [customRelationship, name, profile, relationship]);

  if (!profile) {
    return (
      <Screen stackHeader tabBarInset={false}>
        <InviteHeader />
        <ThemedText variant="body" muted>
          Complete onboarding to send an invite.
        </ThemedText>
      </Screen>
    );
  }

  const assigned = findReusableSupportInvite(profile.settings.supportCircle, {
    name,
    relationship,
    customRelationship,
  });

  const saveMember = async () => {
    const latestProfile = useBioTwinStore.getState().profile ?? profile;
    const result = upsertSupportCircleInvite(latestProfile.settings.supportCircle, {
      name,
      relationship,
      customRelationship,
      access,
    });
    await updateSettings({ supportCircle: result.members });
    const publishedProfile = useBioTwinStore.getState().profile ?? latestProfile;
    try {
      await publishSupportInvite(publishedProfile, result.member);
    } catch (error) {
      console.error('[support-circle] publish invite failed:', error);
      throw error;
    }
    return result.member;
  };

  const handleShare = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const member = await saveMember();
      try {
        await shareCompanionInvite(getProfileFirstName(profile), member);
      } catch {
        Alert.alert(
          'Could not open share',
          `Your invite is ready. The 6-digit code is ${member.inviteCode}. Copy it into a message if you like.`
        );
        router.replace('/support-circle');
        return;
      }
      Alert.alert(
        'Invite sent',
        `They’ll appear in your support circle after they enter code ${member.inviteCode} and open Mothered as a companion.`
      );
      router.replace('/support-circle');
    } catch {
      Alert.alert(
        'Could not share this code yet',
        'The invite is saved on this phone, but it is not ready for another device. Check your connection and tap Send invite again — the same code will be reused.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const member = await saveMember();
      await copyCompanionInviteLink(member, getProfileFirstName(profile));
      Alert.alert(
        'Invite copied',
        `It includes a download link and code ${member.inviteCode}. They’ll appear in your support circle after they join as a companion.`
      );
      router.replace('/support-circle');
    } catch {
      Alert.alert(
        'Could not share this code yet',
        'The invite is saved on this phone, but it is not ready for another device. Check your connection and tap Copy invite again — the same code will be reused.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen stackHeader tabBarInset={false}>
      <InviteHeader />

      <Card style={[styles.section, styles.firstSection]}>
        <ThemedText variant="subtitle">Who are they?</ThemedText>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Name (optional)"
          placeholderTextColor={colors.textLight}
          style={onboardingFieldStyles.input}
          autoCapitalize="words"
        />
        <ThemedText variant="bodySmall" muted>
          Relationship
        </ThemedText>
        <RelationshipPicker
          value={relationship}
          customValue={customRelationship}
          onChange={setRelationship}
          onCustomChange={setCustomRelationship}
        />
        {assigned && isSixDigitInviteCode(assigned.inviteCode) ? (
          <ThemedText variant="bodySmall" muted>
            Invite code {assigned.inviteCode}. Sending again keeps this same code.
          </ThemedText>
        ) : null}
      </Card>

      <Card style={styles.section}>
        <ThemedText variant="subtitle">What they can see and change</ThemedText>
        <ThemedText variant="bodySmall" muted>
          Hidden means they will not see it. You can change this anytime.
        </ThemedText>
        <FeatureAccessList
          access={access}
          onChange={(featureId: SupportCircleFeatureId, level: SupportCircleAccessLevel) => {
            setAccess((current) => ({ ...current, [featureId]: level }));
          }}
        />
      </Card>

      <View style={styles.actions}>
        <Button title="Send invite" size="lg" onPress={handleShare} disabled={busy} />
        <Button
          title="Copy invite"
          variant="secondary"
          onPress={handleCopy}
          disabled={busy}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerBack: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  firstSection: {
    marginTop: spacing.sm,
  },
  section: {
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  actions: {
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
});
