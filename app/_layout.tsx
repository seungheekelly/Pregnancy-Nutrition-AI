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
import { AppConvexProvider } from '@/src/components/providers/AppConvexProvider';
import { getDatabase } from '@/src/lib/storage/database';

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
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FAF8F5' }} />
      </MobilePreviewFrame>
    );
  }

  return (
    <AppConvexProvider>
      <MobilePreviewFrame>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#FAF8F5' } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(onboarding)" options={{ contentStyle: { backgroundColor: 'transparent' } }} />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="settings" options={{ headerShown: true, title: 'Settings', headerBackTitle: 'Back' }} />
        <Stack.Screen name="grocery-list" options={{ headerShown: true, title: 'Grocery List' }} />
        <Stack.Screen name="chart-translate" options={{ headerShown: true, title: 'Translate My Chart' }} />
        <Stack.Screen name="partner-view" options={{ headerShown: true, title: 'Partner View' }} />
        <Stack.Screen name="clinician-export" options={{ headerShown: true, title: 'Prep for Appointment' }} />
        <Stack.Screen name="explain/[topic]" options={{ headerShown: true, title: 'Learn More' }} />
        <Stack.Screen name="recipe/[id]" options={{ headerShown: true, title: 'Recipe' }} />
        <Stack.Screen name="postpartum" options={{ headerShown: true, title: 'Postpartum' }} />
        <Stack.Screen name="style-guide" options={{ headerShown: true, title: 'Style Guide', headerBackTitle: 'Back' }} />
        </Stack>
      </MobilePreviewFrame>
    </AppConvexProvider>
  );
}
