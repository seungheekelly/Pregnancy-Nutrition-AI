import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';

interface OnboardingStepProps {
  step: number;
}

export function OnboardingStep({ step }: OnboardingStepProps) {
  return (
    <ThemedText variant="sectionLabel" muted>
      Step {step} of {copy.onboarding.totalSteps}
    </ThemedText>
  );
}
