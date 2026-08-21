import { Huninn_400Regular } from '@expo-google-fonts/huninn';
import {
    Lato_400Regular,
    Lato_700Bold,
} from '@expo-google-fonts/lato';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import 'react-native-reanimated';

import { MobilePreviewFrame } from '@/src/components/layout/MobilePreviewFrame';
import { StatusBarChrome } from '@/src/components/layout/StatusBarChrome';
import { AppConvexProvider } from '@/src/components/providers/AppConvexProvider';
import { colors, palette } from '@/src/constants/design';
import { useBioTwinStore } from '@/src/features/bio-twin/store';
import { stackScreenOptions } from '@/src/lib/navigation-options';
import { getDatabase } from '@/src/lib/storage/database';

export { ErrorBoundary } from 'expo-router';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    AkayaKanadaka: require('../assets/fonts/AkayaKanadaka-Regular.ttf'),
    Lato_400Regular,
    Lato_700Bold,
    Huninn_400Regular,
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
        <Stack.Screen name="(tabs)" options={{ contentStyle: { backgroundColor: colors.surface } }} />
        <Stack.Screen name="settings" options={stackScreenOptions('Settings')} />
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
          options={{ headerShown: false, contentStyle: { backgroundColor: '#FFF7F1' } }}
        />
        </Stack>
        </View>
      </MobilePreviewFrame>
    </AppConvexProvider>
  );
}
