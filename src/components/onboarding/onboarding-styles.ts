import { StyleSheet } from 'react-native';

import { colors, fonts, radius, spacing } from '@/src/constants/design';

/** Shared styles for onboarding form fields — matches style guide inputs. */
export const onboardingFieldStyles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: spacing.sm + 4,
    fontSize: 16,
    lineHeight: 24,
    color: colors.text,
    backgroundColor: colors.surface,
    fontFamily: fonts.body,
  },
  errorBox: {
    backgroundColor: colors.errorSurface,
    borderRadius: radius.sm,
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
    flex: 1,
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
