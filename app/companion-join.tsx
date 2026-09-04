import { Redirect, useLocalSearchParams } from 'expo-router';

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Deep links still work; companions now create an account from Start your journey. */
export default function CompanionJoinScreen() {
  const params = useLocalSearchParams<{ invite?: string | string[] }>();
  const invite = firstParam(params.invite);
  return (
    <Redirect
      href={{
        pathname: '/companion/create-account',
        params: invite ? { role: 'companion', invite } : { role: 'companion' },
      }}
    />
  );
}
