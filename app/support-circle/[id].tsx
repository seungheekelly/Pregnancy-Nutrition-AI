import { useEffect, useState } from 'react';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Alert, StyleSheet, TextInput, View } from 'react-native';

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
import { publishSupportInvite, revokeSupportInvite } from '@/src/features/support-circle/remote';
import {
  copyCompanionInviteLink,
  getMemberDisplayName,
  getSupportCircleMembers,
  shareCompanionInvite,
} from '@/src/features/support-circle/service';
import type { SupportCircleAccessLevel, SupportCircleFeatureId, SupportCircleRelationship } from '@/src/types';

export default function SupportCircleMemberScreen() {
  const { id: idParam } = useLocalSearchParams<{ id: string }>();
  const id = Array.isArray(idParam) ? idParam[0] : idParam;
  const profile = useBioTwinStore((s) => s.profile);
  const updateSettings = useBioTwinStore((s) => s.updateSettings);
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState('');
  const [customRelationship, setCustomRelationship] = useState('');

  const members = getSupportCircleMembers(profile?.settings.supportCircle);
  const member = members.find((item) => item.id === id && item.status === 'accepted');

  useEffect(() => {
    const latest = getSupportCircleMembers(useBioTwinStore.getState().profile?.settings.supportCircle);
    const current = latest.find((item) => item.id === id);
    if (!current) return;
    setName(current.name);
    setCustomRelationship(current.customRelationship ?? '');
  }, [id]);

  if (!profile || !member) {
    return (
      <Screen stackHeader tabBarInset={false}>
        <ThemedText variant="body" muted>
          This person is no longer in your circle.
        </ThemedText>
      </Screen>
    );
  }

  const persist = async (patch: Partial<typeof member>) => {
    const latest = getSupportCircleMembers(useBioTwinStore.getState().profile?.settings.supportCircle);
    const current = latest.find((item) => item.id === member.id);
    if (!current) return;
    await updateSettings({
      supportCircle: latest.map((item) => (item.id === member.id ? { ...current, ...patch } : item)),
    });
    const next = { ...current, ...patch };
    try {
      await publishSupportInvite(profile, next);
    } catch (error) {
      console.error('[support-circle] update invite failed:', error);
    }
  };

  const handleShare = async () => {
    if (busy) return;
    setBusy(true);
    try {
      try {
        await publishSupportInvite(profile, member);
      } catch (error) {
        console.error('[support-circle] publish invite failed:', error);
        Alert.alert(
          'Could not share this code yet',
          'Check your connection and try again. The code itself has not changed.'
        );
        return;
      }
      await shareCompanionInvite(getProfileFirstName(profile), member);
    } catch {
      Alert.alert('Could not open share', 'Try copying the invite instead.');
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async () => {
    if (busy) return;
    setBusy(true);
    try {
      try {
        await publishSupportInvite(profile, member);
      } catch (error) {
        console.error('[support-circle] publish invite failed:', error);
        Alert.alert(
          'Could not share this code yet',
          'Check your connection and try again. The code itself has not changed.'
        );
        return;
      }
      await copyCompanionInviteLink(member, getProfileFirstName(profile));
      Alert.alert(
        'Invite copied',
        'It includes a download link and the 6-digit code. They paste that code after they download Mothered as a companion.'
      );
    } catch {
      Alert.alert('Could not copy', 'Try sending the invite with Share instead.');
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = () => {
    Alert.alert(
      `Remove ${getMemberDisplayName(member)}?`,
      'They will no longer have access to what you chose to share.',
      [
        { text: 'Keep them', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await revokeSupportInvite(profile.id, member.id);
            } catch (error) {
              console.error('[support-circle] revoke invite failed:', error);
            }
            await updateSettings({
              supportCircle: members.filter((item) => item.id !== member.id),
            });
            router.replace('/support-circle');
          },
        },
      ]
    );
  };

  return (
    <Screen stackHeader tabBarInset={false}>
      <Stack.Screen options={{ title: getMemberDisplayName(member) }} />

      <ThemedText variant="body" muted style={styles.intro}>
        Invite code {member.inviteCode}. They paste this 6-digit code after downloading Mothered
        as a companion. Choose what they can see, and whether they can make changes.
      </ThemedText>

      <Card style={styles.section}>
        <ThemedText variant="subtitle">Who they are</ThemedText>
        <TextInput
          value={name}
          onChangeText={(value) => {
            setName(value);
            void persist({ name: value });
          }}
          placeholder="Name (optional)"
          placeholderTextColor={colors.textLight}
          style={onboardingFieldStyles.input}
          autoCapitalize="words"
        />
        <RelationshipPicker
          value={member.relationship}
          customValue={customRelationship}
          onChange={(value: SupportCircleRelationship) =>
            void persist({
              relationship: value,
              customRelationship: value === 'other' ? customRelationship.trim() || undefined : undefined,
            })
          }
          onCustomChange={(value) => {
            setCustomRelationship(value);
            void persist({ customRelationship: value });
          }}
        />
      </Card>

      <Card style={styles.section}>
        <ThemedText variant="subtitle">Visible and editable features</ThemedText>
        <ThemedText variant="bodySmall" muted>
          Hidden stays private. Can view is read-only. Can edit lets them help with that part of
          the companion app.
        </ThemedText>
        <FeatureAccessList
          access={member.access}
          onChange={(featureId: SupportCircleFeatureId, level: SupportCircleAccessLevel) => {
            void persist({ access: { ...member.access, [featureId]: level } });
          }}
        />
      </Card>

      <View style={styles.actions}>
        <Button
          title="Preview companion view"
          variant="secondary"
          onPress={() =>
            router.push({ pathname: '/companion-preview', params: { memberId: member.id } })
          }
        />
        <Button title="Send invite again" onPress={handleShare} disabled={busy} />
        <Button title="Copy invite" variant="ghost" onPress={handleCopy} disabled={busy} />
        <Button title="Remove from circle" variant="ghost" onPress={handleRemove} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    marginBottom: spacing.lg,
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
