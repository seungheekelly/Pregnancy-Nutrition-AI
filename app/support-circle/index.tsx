import { router, Stack } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { StateBadge } from '@/src/components/ui/StateBadge';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, spacing } from '@/src/constants/design';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import { publishAllSupportInvites, syncAcceptedSupportInvites } from '@/src/features/support-circle/remote';
import {
  describeMemberAccess,
  getAcceptedSupportCircleMembers,
  getMemberDisplayName,
  relationshipLabel,
} from '@/src/features/support-circle/service';

function SupportCircleHeader() {
  return (
    <Stack.Screen
      options={{
        title: 'Support Circle',
        headerLeft: () => (
          <Pressable
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
                return;
              }
              router.replace('/(tabs)/profile');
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

export default function SupportCircleScreen() {
  const profile = useBioTwinStore((s) => s.profile);
  const updateSettings = useBioTwinStore((s) => s.updateSettings);
  const members = getAcceptedSupportCircleMembers(profile?.settings.supportCircle);

  useEffect(() => {
    if (!profile) return;
    const profileId = profile.id;
    void (async () => {
      const latestProfile = useBioTwinStore.getState().profile;
      if (!latestProfile || latestProfile.id !== profileId) return;
      try {
        const merged = await syncAcceptedSupportInvites(latestProfile);
        if (merged) {
          await updateSettings({ supportCircle: merged });
        }
      } catch (error) {
        console.error('[support-circle] sync accepted invites failed:', error);
      }
      const current = useBioTwinStore.getState().profile;
      if (!current || current.id !== profileId) return;
      try {
        await publishAllSupportInvites(current);
      } catch (error) {
        console.error('[support-circle] refresh invite snapshots failed:', error);
      }
    })();
  }, [profile?.id, updateSettings]);

  if (!profile) {
    return (
      <Screen stackHeader tabBarInset={false}>
        <SupportCircleHeader />
        <ThemedText variant="body" muted>
          Complete onboarding to invite your support circle.
        </ThemedText>
      </Screen>
    );
  }

  return (
    <Screen stackHeader tabBarInset={false}>
      <SupportCircleHeader />
      <ThemedText variant="body" muted style={styles.intro}>
        Invite people who help you day to day. They appear here after they enter your 6-digit
        code and open Mothered as a companion. Raw health records stay on your phone.
      </ThemedText>

      {members.length === 0 ? (
        <Card variant="muted" style={styles.empty}>
          <ThemedText variant="subtitle">Your circle is empty</ThemedText>
          <ThemedText variant="bodySmall" muted>
            Send an invite, then wait for them to download Mothered and enter the 6-digit code.
            Until then, they stay off this list.
          </ThemedText>
        </Card>
      ) : (
        <View style={styles.list}>
          {members.map((member) => (
            <Card
              key={member.id}
              onPress={() =>
                router.push({ pathname: '/support-circle/[id]', params: { id: member.id } })
              }
              style={styles.member}
            >
              <View style={styles.memberHeader}>
                <ThemedText variant="body">{getMemberDisplayName(member)}</ThemedText>
                <StateBadge label="Joined" variant="muted" />
              </View>
              <ThemedText variant="bodySmall" muted>
                {relationshipLabel(member)}
              </ThemedText>
              <ThemedText variant="caption" muted>
                {describeMemberAccess(member)}
              </ThemedText>
            </Card>
          ))}
        </View>
      )}

      <View style={styles.actions}>
        <Button
          title="Invite someone"
          size="lg"
          onPress={() => router.push('/support-circle/invite')}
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
  intro: {
    marginBottom: spacing.lg,
  },
  empty: {
    gap: spacing.sm,
  },
  list: {
    gap: spacing.sm,
  },
  member: {
    gap: spacing.xs,
  },
  memberHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  actions: {
    marginTop: spacing.lg,
  },
});
