import { useState } from 'react';
import { Pressable, StyleSheet, View, type TextStyle, type ViewStyle } from 'react-native';

import { ThemedText } from '@/src/components/ui/ThemedText';
import { colors, radius, spacing } from '@/src/constants/design';

export type ProfileSectionTier = 'required' | 'safety-critical' | 'improves-accuracy' | 'nice-to-have';

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
    flexShrink: 1,
  },
  tierBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingLeft: spacing.sm,
    paddingRight: spacing.xs + 2,
    paddingVertical: 2,
    borderRadius: radius.full,
    flexShrink: 0,
    marginTop: 2,
  },
  tierRequired: {
    backgroundColor: colors.accentLight,
  },
  tierRequiredText: {
    color: colors.accentDark,
  },
  tierSafety: {
    backgroundColor: colors.errorSurface,
  },
  tierSafetyText: {
    color: colors.errorText,
  },
  tierAccuracy: {
    backgroundColor: colors.warmLight,
  },
  tierAccuracyText: {
    color: '#8B6914',
  },
  tierNice: {
    backgroundColor: colors.surfaceMuted,
  },
  tierNiceText: {
    color: colors.textLight,
  },
  infoHit: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCircle: {
    width: 14,
    height: 14,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    borderWidth: 1,
  },
  infoIcon: {
    fontSize: 9,
    lineHeight: 11,
    fontWeight: '700',
    fontStyle: 'italic',
    marginLeft: -1,
  },
  infoBubble: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.xl,
    borderCurve: 'continuous',
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoText: {
    color: colors.textMuted,
  },
});

const TIER_CONFIG: Record<
  ProfileSectionTier,
  {
    label: string;
    explanation: string;
    badgeStyle: ViewStyle;
    textStyle: TextStyle;
    infoCircleBorder: string;
  }
> = {
  required: {
    label: 'Required',
    explanation:
      'So we can calculate your exact week and adjust meals, tips, and suggestions around it automatically.',
    badgeStyle: styles.tierRequired,
    textStyle: styles.tierRequiredText,
    infoCircleBorder: colors.accentDark,
  },
  'safety-critical': {
    label: 'Safety-critical',
    explanation:
      'So we never suggest a food, nutrient, or amount that conflicts with an allergy, condition, or medication you have.',
    badgeStyle: styles.tierSafety,
    textStyle: styles.tierSafetyText,
    infoCircleBorder: colors.errorText,
  },
  'improves-accuracy': {
    label: 'Improves accuracy',
    explanation:
      'So portion sizes and meal ideas match your actual body, pregnancy, and eating habits, not a generic average.',
    badgeStyle: styles.tierAccuracy,
    textStyle: styles.tierAccuracyText,
    infoCircleBorder: '#8B6914',
  },
  'nice-to-have': {
    label: 'Nice to have',
    explanation: 'So we can sharpen our suggestions with a bit more of your real, day-to-day life.',
    badgeStyle: styles.tierNice,
    textStyle: styles.tierNiceText,
    infoCircleBorder: colors.textLight,
  },
};

interface SectionLabelProps {
  title: string;
  tier: ProfileSectionTier;
}

export function SectionLabel({ title, tier }: SectionLabelProps) {
  const [showInfo, setShowInfo] = useState(false);
  const config = TIER_CONFIG[tier];

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <ThemedText variant="subtitle" style={styles.title}>
          {title}
        </ThemedText>
        <View style={[styles.tierBadge, config.badgeStyle]}>
          <ThemedText variant="label" style={config.textStyle}>
            {config.label}
          </ThemedText>
          <Pressable
            onPress={() => setShowInfo((open) => !open)}
            style={styles.infoHit}
            accessibilityRole="button"
            accessibilityLabel={`Why we ask for ${title}`}
            hitSlop={6}
          >
            <View style={[styles.infoCircle, { borderColor: config.infoCircleBorder }]}>
              <ThemedText variant="caption" style={[styles.infoIcon, config.textStyle]}>
                i
              </ThemedText>
            </View>
          </Pressable>
        </View>
      </View>
      {showInfo ? (
        <View style={styles.infoBubble}>
          <ThemedText variant="bodySmall" style={styles.infoText}>
            {config.explanation}
          </ThemedText>
        </View>
      ) : null}
    </View>
  );
}
