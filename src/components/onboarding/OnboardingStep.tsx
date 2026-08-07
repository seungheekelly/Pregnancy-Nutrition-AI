import { StyleSheet } from 'react-native';

import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';

interface OnboardingStepProps {
  step: number;
}

export function OnboardingStep({ step }: OnboardingStepProps) {
  return (
    <ThemedText variant="caption" muted style={styles.step}>
      Step {step} of {copy.onboarding.totalSteps}
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  step: {
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    fontWeight: '500',
  },
});
