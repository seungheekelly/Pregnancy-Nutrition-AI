import { Redirect, Stack } from 'expo-router';

import { palette } from '@/src/constants/design';
import { useCompanionAccess } from '@/src/features/support-circle/mode';
import { stackScreenOptions } from '@/src/lib/navigation-options';

export default function SupportCircleLayout() {
  const { active, ready } = useCompanionAccess();

  if (ready && active) {
    return <Redirect href="/(tabs)/profile" />;
  }

  return (
    <Stack screenOptions={{ contentStyle: { backgroundColor: palette.cream } }}>
      <Stack.Screen name="index" options={stackScreenOptions('Support Circle', 'Profile')} />
      <Stack.Screen name="invite" options={stackScreenOptions('Invite a companion', 'Back')} />
      <Stack.Screen name="[id]" options={stackScreenOptions('Their access', 'Back')} />
    </Stack>
  );
}
