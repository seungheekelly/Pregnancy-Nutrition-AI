import { useEffect } from 'react';
import { AppState, View } from 'react-native';
import { Redirect, Stack, usePathname } from 'expo-router';

import { colors, palette } from '@/src/constants/design';
import { useCompanionModeStore } from '@/src/features/support-circle/mode';
import { stackScreenOptions } from '@/src/lib/navigation-options';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

export default function CompanionLayout() {
  const pathname = usePathname();
  const hydrate = useCompanionModeStore((s) => s.hydrate);
  const refreshLive = useCompanionModeStore((s) => s.refreshLive);
  const ready = useCompanionModeStore((s) => s.ready);
  const session = useCompanionModeStore((s) => s.session);
  const inviteCode = session?.inviteCode;
  const segment = pathname.split('/').filter(Boolean).pop();
  const isAuthRoute = segment === 'sign-in' || segment === 'create-account';

  useEffect(() => {
    void hydrate(pathname);
  }, [hydrate, pathname]);

  useEffect(() => {
    if (isAuthRoute || !inviteCode) return;

    const pull = () => {
      void refreshLive();
    };
    pull();
    const interval = setInterval(pull, 5000);
    const appSub = AppState.addEventListener('change', (state) => {
      if (state === 'active') pull();
    });
    const onVisible = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') pull();
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onVisible);
    }

    return () => {
      clearInterval(interval);
      appSub.remove();
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisible);
      }
    };
  }, [isAuthRoute, inviteCode, refreshLive]);

  if (!isAuthRoute && !ready) {
    return <View style={{ flex: 1, backgroundColor: palette.cream }} />;
  }

  if (!isAuthRoute && ready && !session) {
    return <Redirect href="/companion/sign-in" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.cream } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="create-account" />
      <Stack.Screen
        name="meal-plan"
        options={{
          ...stackScreenOptions('Meal planner', 'Back'),
          headerStyle: { backgroundColor: colors.surface },
          contentStyle: { backgroundColor: colors.surface },
        }}
      />
      <Stack.Screen
        name="recipes"
        options={{
          ...stackScreenOptions('Recipes', 'Back'),
          headerStyle: { backgroundColor: colors.surface },
          contentStyle: { backgroundColor: colors.surface },
        }}
      />
      <Stack.Screen
        name="recipe/[id]"
        options={{
          ...stackScreenOptions('Recipe', 'Back'),
          headerStyle: { backgroundColor: colors.surface },
          contentStyle: { backgroundColor: colors.surface },
        }}
      />
      <Stack.Screen
        name="recipe-theme/[theme]"
        options={{
          ...stackScreenOptions('Recipes', 'Back'),
          headerStyle: { backgroundColor: colors.surface },
          contentStyle: { backgroundColor: colors.surface },
        }}
      />
      <Stack.Screen name="hydration-guide" options={stackScreenOptions('Hydration Guide')} />
      <Stack.Screen name="meal-scan-result" options={{ headerShown: false, contentStyle: { backgroundColor: '#FFFFFF' } }} />
    </Stack>
  );
}
