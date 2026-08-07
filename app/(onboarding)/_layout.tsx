import { Stack } from 'expo-router';

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: 'transparent' },
      }}
    >
      <Stack.Screen name="welcome" options={{ contentStyle: { backgroundColor: 'transparent' } }} />
      <Stack.Screen name="medical-trust" />
      <Stack.Screen name="scan-documents" />
      <Stack.Screen name="create-account" />
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="fill-missing" />
      <Stack.Screen name="basic-info" />
      <Stack.Screen name="review-profile" />
      <Stack.Screen name="trimester" />
      <Stack.Screen name="prescriptions" />
      <Stack.Screen name="blood-work" />
      <Stack.Screen name="dietary-restrictions" />
      <Stack.Screen name="complete" />
    </Stack>
  );
}
