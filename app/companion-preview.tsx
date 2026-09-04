import { useEffect, useState } from 'react';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/src/components/layout/Screen';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Disclaimer } from '@/src/components/ui/Disclaimer';
import { StateBadge } from '@/src/components/ui/StateBadge';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { spacing } from '@/src/constants/design';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import { SUPPORT_CIRCLE_FEATURES } from '@/src/features/support-circle/constants';
import { refreshCompanionSnapshot } from '@/src/features/support-circle/remote';
import {
  clearCompanionSession,
  getCompanionSession,
  setCompanionSession,
  type CompanionSession,
} from '@/src/features/support-circle/session';
import { buildCompanionSnapshot, type CompanionSnapshot } from '@/src/features/support-circle/snapshot';
import {
  findMemberByInviteCode,
  getSupportCircleMembers,
  isFeatureEditable,
  isFeatureVisible,
} from '@/src/features/support-circle/service';
import type { SupportCircleFeatureId } from '@/src/types';

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function accessBadge(snapshot: CompanionSnapshot, featureId: SupportCircleFeatureId): string {
  return isFeatureEditable({ access: snapshot.access }, featureId) ? 'Can edit' : 'View only';
}

function CompanionBody({
  snapshot,
  isPreview,
  onLeave,
}: {
  snapshot: CompanionSnapshot;
  isPreview: boolean;
  onLeave?: () => void;
}) {
  const member = { access: snapshot.access };
  const visibleCount = SUPPORT_CIRCLE_FEATURES.filter((feature) =>
    isFeatureVisible(member, feature.id)
  ).length;

  return (
    <Screen stackHeader tabBarInset={false}>
      <ThemedText variant="bodySmall" muted>
        {isPreview ? 'Companion preview' : 'Companion view'} · {snapshot.relationshipLabel}
      </ThemedText>
      <ThemedText variant="hero" style={styles.title}>
        {snapshot.firstName}&apos;s circle
      </ThemedText>
      <ThemedText variant="body" muted style={styles.intro}>
        What {snapshot.companionName} can see. This is support, not a dashboard to monitor her.
      </ThemedText>

      {visibleCount === 0 ? (
        <Card variant="muted" style={styles.section}>
          <ThemedText variant="subtitle">Nothing is shared yet</ThemedText>
          <ThemedText variant="bodySmall" muted>
            Turn on view or edit for a feature to include it in their companion view.
          </ThemedText>
        </Card>
      ) : null}

      {isFeatureVisible(member, 'symptoms') ? (
        <Card style={styles.section}>
          <View style={styles.cardHeader}>
            <ThemedText variant="subtitle">Symptoms</ThemedText>
            <StateBadge label={accessBadge(snapshot, 'symptoms')} variant="muted" />
          </View>
          {snapshot.symptoms.length === 0 ? (
            <ThemedText variant="bodySmall" muted>
              No symptoms logged today.
            </ThemedText>
          ) : (
            snapshot.symptoms.map((entry) => (
              <ThemedText key={entry.id} variant="bodySmall">
                · {entry.label} · {entry.severity}
              </ThemedText>
            ))
          )}
        </Card>
      ) : null}

      {isFeatureVisible(member, 'meals') ? (
        <Card style={styles.section}>
          <View style={styles.cardHeader}>
            <ThemedText variant="subtitle">Meals today</ThemedText>
            <StateBadge label={accessBadge(snapshot, 'meals')} variant="muted" />
          </View>
          {snapshot.meals.length === 0 ? (
            <ThemedText variant="bodySmall" muted>
              Nothing logged yet today.
            </ThemedText>
          ) : (
            snapshot.meals.map((meal) => (
              <ThemedText key={meal.id} variant="bodySmall">
                · {meal.slotLabel}: {meal.title}
              </ThemedText>
            ))
          )}
        </Card>
      ) : null}

      {isFeatureVisible(member, 'mealPlan') ? (
        <Card style={styles.section}>
          <View style={styles.cardHeader}>
            <ThemedText variant="subtitle">Meal plan</ThemedText>
            <StateBadge label={accessBadge(snapshot, 'mealPlan')} variant="muted" />
          </View>
          {snapshot.planItems.length === 0 ? (
            <ThemedText variant="bodySmall" muted>
              Nothing planned for today.
            </ThemedText>
          ) : (
            snapshot.planItems.map((item) => (
              <ThemedText key={item.id} variant="bodySmall">
                · {item.slotLabel}: {item.title}
              </ThemedText>
            ))
          )}
        </Card>
      ) : null}

      {isFeatureVisible(member, 'hydration') ? (
        <Card style={styles.section}>
          <View style={styles.cardHeader}>
            <ThemedText variant="subtitle">Hydration</ThemedText>
            <StateBadge label={accessBadge(snapshot, 'hydration')} variant="muted" />
          </View>
          <ThemedText variant="body">{snapshot.hydrationLabel}</ThemedText>
        </Card>
      ) : null}

      <Disclaimer text="This view is for support only, not medical monitoring. Raw prescriptions and lab results stay on her device." />

      {onLeave ? (
        <View style={styles.leave}>
          <Button title="Leave companion view" variant="ghost" onPress={onLeave} />
        </View>
      ) : null}
    </Screen>
  );
}

export default function CompanionScreen() {
  const params = useLocalSearchParams<{ memberId?: string | string[]; invite?: string | string[] }>();
  const memberId = firstParam(params.memberId);
  const inviteCode = firstParam(params.invite);
  const profile = useBioTwinStore((s) => s.profile);
  const members = getSupportCircleMembers(profile?.settings.supportCircle);
  const previewMember = members.find((item) => item.id === memberId);
  const localMember = previewMember ?? findMemberByInviteCode(members, inviteCode);

  const [session, setSession] = useState<CompanionSession | null>(null);
  const [sessionReady, setSessionReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const stored = await getCompanionSession();
      if (cancelled) return;
      setSession(stored);
      setSessionReady(true);
      if (!stored) return;
      const latest = await refreshCompanionSnapshot(stored.inviteCode);
      if (!latest || cancelled) return;
      const next = { ...stored, snapshot: latest, access: latest.access };
      setSession(next);
      await setCompanionSession(next);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!sessionReady) {
    return (
      <Screen stackHeader tabBarInset={false}>
        <ThemedText variant="body" muted>
          Opening companion view…
        </ThemedText>
      </Screen>
    );
  }

  if (inviteCode && !memberId && !localMember && !session) {
    return <Redirect href={{ pathname: '/companion/create-account', params: { invite: inviteCode } }} />;
  }

  if (profile && localMember) {
    return (
      <CompanionBody
        snapshot={buildCompanionSnapshot(profile, localMember)}
        isPreview={Boolean(memberId)}
      />
    );
  }

  if (session) {
    return (
      <CompanionBody
        snapshot={session.snapshot}
        isPreview={false}
        onLeave={() => {
          void (async () => {
            await clearCompanionSession();
            router.replace('/');
          })();
        }}
      />
    );
  }

  return (
    <Screen stackHeader tabBarInset={false}>
      <ThemedText variant="hero" style={styles.title}>
        Companion
      </ThemedText>
      <ThemedText variant="body" muted style={styles.intro}>
        Enter the 6-digit code from your invite to join her support circle.
      </ThemedText>
      <View style={styles.leave}>
        <Button title="Enter invite code" onPress={() => router.replace('/companion-join')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  intro: {
    marginBottom: spacing.lg,
  },
  section: {
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  leave: {
    marginTop: spacing.lg,
  },
});
