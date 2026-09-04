import { StyleSheet } from 'react-native';

import { capsule, colors, fonts, panel, spacing } from '@/src/constants/design';

/** Shared styles for onboarding form fields — matches style guide inputs. */
export const onboardingFieldStyles = StyleSheet.create({
  input: {
    ...capsule,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    fontSize: 16,
    lineHeight: 24,
    color: colors.text,
    backgroundColor: colors.surface,
    fontFamily: fonts.body,
  },
  errorBox: {
    backgroundColor: colors.errorSurface,
    ...panel,
    padding: spacing.sm + 4,
    borderWidth: 1,
    borderColor: colors.errorBorder,
  },
  errorText: {
    color: colors.errorText,
  },
  linkText: {
    color: colors.accent,
    textDecorationLine: 'underline',
  },
  content: {
    gap: spacing.md,
    paddingTop: spacing.lg,
  },
  actions: {
    marginTop: 'auto',
    gap: spacing.sm,
    paddingBottom: spacing.lg,
    alignItems: 'center',
  },
  cta: {
    alignSelf: 'stretch',
  },
});
