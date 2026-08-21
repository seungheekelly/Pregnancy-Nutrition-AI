import { Platform } from 'react-native';
import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';

import { colors, fonts, layout, palette } from '@/src/constants/design';

/** Shared stack header styling — matches body typography (Lato). */
export function stackScreenOptions(title: string, backTitle = 'Back'): NativeStackNavigationOptions {
  const webStatusInset = Platform.OS === 'web' ? layout.statusBarHeight + layout.safeAreaExtra : undefined;

  return {
    headerShown: true,
    title,
    headerBackTitle: backTitle,
    headerStyle: {
      backgroundColor: palette.cream,
    },
    headerTitleStyle: {
      fontFamily: fonts.bodyBold,
      fontWeight: '700',
      fontSize: 17,
      color: colors.text,
    },
    headerTintColor: colors.text,
    ...(webStatusInset != null ? { headerStatusBarHeight: webStatusInset } : {}),
  };
}
