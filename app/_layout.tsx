import { Huninn_400Regular } from '@expo-google-fonts/huninn';
import {
    Lato_400Regular,
    Lato_700Bold,
} from '@expo-google-fonts/lato';
import { useFonts } from 'expo-font';
import { Stack, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { LogBox, Platform, Pressable, View } from 'react-native';
import 'react-native-reanimated';

import { tryDevReload } from '@/src/lib/dev-reload';
import { installWebPhotoEscape } from '@/src/lib/web-photo-escape';
import { ThemedText } from '@/src/components/ui/ThemedText';

import { MobilePreviewFrame } from '@/src/components/layout/MobilePreviewFrame';
import { StatusBarChrome } from '@/src/components/layout/StatusBarChrome';
import { AppConvexProvider } from '@/src/components/providers/AppConvexProvider';
import { colors, palette } from '@/src/constants/design';
import { bootstrapAccounts } from '@/src/features/auth/service';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import { useCompanionModeStore } from '@/src/features/support-circle/mode';
import { stackScreenOptions } from '@/src/lib/navigation-options';
import { getDatabase } from '@/src/lib/storage/database';

export function ErrorBoundary({
  error,
  retry,
}: {
  error: Error;
  retry: () => Promise<void>;
}) {
  useEffect(() => {
    tryDevReload(error);
  }, [error]);

  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 32, backgroundColor: palette.cream, gap: 16 }}>
      <ThemedText variant="title">Something went wrong</ThemedText>
      <ThemedText variant="body" muted>
        {error.message}
      </ThemedText>
      <Pressable onPress={() => void retry()} accessibilityRole="button">
        <ThemedText variant="body" style={{ color: colors.accent }}>
          Try again
        </ThemedText>
      </Pressable>
    </View>
  );
}

SplashScreen.preventAutoHideAsync();

if (__DEV__) {
  LogBox.ignoreLogs([
    'Require cycle:',
    '"shadow*" style props are deprecated',
    '"textShadow*" style props are deprecated',
    'props.pointerEvents is deprecated',
    '[expo-notifications] Listening to push token changes',
  ]);
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    AkayaKanadaka: require('../assets/fonts/AkayaKanadaka-Regular.ttf'),
    Lato_400Regular,
    Lato_700Bold,
    Huninn_400Regular,
  });
  const pathname = usePathname();
  const initialize = useBioTwinStore((s) => s.initialize);
  const hydrateCompanion = useCompanionModeStore((s) => s.hydrate);

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    return installWebPhotoEscape();
  }, []);

  useEffect(() => {
    async function init() {
      try {
        await getDatabase();
      } catch (e) {
        console.error('Database init failed:', e);
      }
      try {
        await bootstrapAccounts();
      } catch (e) {
        console.error('Account bootstrap failed:', e);
      }
      try {
        await initialize();
      } catch (e) {
        console.error('Profile init failed:', e);
      } finally {
        if (loaded) {
          await SplashScreen.hideAsync();
        }
      }
    }
    if (loaded) init();
  }, [loaded, initialize]);

  useEffect(() => {
    if (!loaded) return;
    void hydrateCompanion(pathname).catch((e) => {
      console.error('Companion session init failed:', e);
    });
  }, [loaded, pathname, hydrateCompanion]);

  if (!loaded) {
    return (
      <MobilePreviewFrame>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.cream }} />
      </MobilePreviewFrame>
    );
  }

  return (
    <AppConvexProvider>
      <MobilePreviewFrame>
        <View style={{ flex: 1 }}>
          <StatusBar style="dark" />
          <StatusBarChrome />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.cream } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(onboarding)" options={{ contentStyle: { backgroundColor: 'transparent' } }} />
        <Stack.Screen
          name="(tabs)"
          options={{
            contentStyle: { backgroundColor: 'transparent' },
            scrollEdgeEffects: {
              bottom: 'hidden',
              top: 'hidden',
              left: 'hidden',
              right: 'hidden',
            },
            unstable_nativeProps: {
              disableBottomInsetApplication: true,
            },
          }}
        />
        <Stack.Screen name="settings" options={stackScreenOptions('Settings')} />
        <Stack.Screen
          name="support-circle"
          options={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' } }}
        />
        <Stack.Screen name="companion" options={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' } }} />
        <Stack.Screen name="companion-preview" options={stackScreenOptions('Companion', 'Back')} />
        <Stack.Screen name="companion-join" options={{ headerShown: false }} />
        <Stack.Screen name="download" options={stackScreenOptions('Get Mothered', 'Back')} />
        <Stack.Screen name="grocery-list" options={stackScreenOptions('Grocery List', 'Back')} />
        <Stack.Screen name="chart-translate" options={stackScreenOptions('Translate My Chart', 'Back')} />
        <Stack.Screen name="partner-view" options={stackScreenOptions('Partner View', 'Back')} />
        <Stack.Screen name="clinician-export" options={stackScreenOptions('Prep for Appointment', 'Back')} />
        <Stack.Screen name="explain/[topic]" options={stackScreenOptions('Learn More', 'Back')} />
        <Stack.Screen
          name="recipe/[id]"
          options={{
            ...stackScreenOptions('Recipe', 'Back'),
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
          name="recipe-theme/[theme]"
          options={{
            ...stackScreenOptions('Recipes', 'Back'),
            headerStyle: { backgroundColor: colors.surface },
            contentStyle: { backgroundColor: colors.surface },
          }}
        />
        <Stack.Screen
          name="meal-plan"
          options={{
            ...stackScreenOptions('Meal planner', 'Back'),
            headerStyle: { backgroundColor: colors.surface },
            contentStyle: { backgroundColor: colors.surface },
          }}
        />
        <Stack.Screen name="postpartum" options={stackScreenOptions('Postpartum', 'Back')} />
        <Stack.Screen name="hydration-guide" options={stackScreenOptions('Hydration Guide')} />
        <Stack.Screen name="meal-scan-result" options={{ headerShown: false, contentStyle: { backgroundColor: '#FFFFFF' } }} />
        <Stack.Screen name="style-guide" options={stackScreenOptions('Style Guide')} />
        <Stack.Screen
          name="style-guide-glass"
          options={{ headerShown: false, contentStyle: { backgroundColor: '#FFFFFF' } }}
        />
        </Stack>
        </View>
      </MobilePreviewFrame>
    </AppConvexProvider>
  );
}
