import { Redirect } from 'expo-router';

/** Deprecated — all post-scan details live on Review your profile. */
export default function FillMissingScreen() {
  return <Redirect href="/(onboarding)/review-profile" />;
}
