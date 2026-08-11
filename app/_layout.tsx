import { useEffect } from 'react';
import { View } from 'react-native';
import { KoHo_400Regular } from '@expo-google-fonts/koho';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useBioTwinStore } from '@/src/features/bio-twin/store';
import { MobilePreviewFrame } from '@/src/components/layout/MobilePreviewFrame';
import { StatusBarChrome } from '@/src/components/layout/StatusBarChrome';
import { AppConvexProvider } from '@/src/components/providers/AppConvexProvider';
import { palette } from '@/src/constants/design';
import { getDatabase } from '@/src/lib/storage/database';
import { stackScreenOptions } from '@/src/lib/navigation-options';

export { ErrorBoundary } from 'expo-router';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    AkayaKanadaka: require('../assets/fonts/AkayaKanadaka-Regular.ttf'),
    KoHo_400Regular,
  });
  const initialize = useBioTwinStore((s) => s.initialize);

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    async function init() {
      try {
        await getDatabase();
      } catch (e) {
        console.error('Database init failed:', e);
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
        <Stack.Screen name="(tabs)" options={{ contentStyle: { backgroundColor: 'transparent' } }} />
        <Stack.Screen name="settings" options={stackScreenOptions('Settings')} />
        <Stack.Screen name="grocery-list" options={stackScreenOptions('Grocery List', 'Back')} />
        <Stack.Screen name="chart-translate" options={stackScreenOptions('Translate My Chart', 'Back')} />
        <Stack.Screen name="partner-view" options={stackScreenOptions('Partner View', 'Back')} />
        <Stack.Screen name="clinician-export" options={stackScreenOptions('Prep for Appointment', 'Back')} />
        <Stack.Screen name="explain/[topic]" options={stackScreenOptions('Learn More', 'Back')} />
        <Stack.Screen name="recipe/[id]" options={stackScreenOptions('Recipe', 'Back')} />
        <Stack.Screen name="postpartum" options={stackScreenOptions('Postpartum', 'Back')} />
        <Stack.Screen name="hydration-guide" options={stackScreenOptions('Hydration Guide')} />
        <Stack.Screen name="style-guide" options={stackScreenOptions('Style Guide')} />
        </Stack>
        </View>
      </MobilePreviewFrame>
    </AppConvexProvider>
  );
}
