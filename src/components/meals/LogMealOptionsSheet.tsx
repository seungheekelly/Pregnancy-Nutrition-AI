import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { SymbolView } from 'expo-symbols';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Platform } from 'react-native';

import { AppModal } from '@/src/components/ui/AppModal';
import { ThemedText } from '@/src/components/ui/ThemedText';
import { copy } from '@/src/constants/copy';
import { colors, layout, radius, shadows, spacing } from '@/src/constants/design';

interface LogMealOptionsSheetProps {
  visible: boolean;
  onScan: () => void;
  onManual: () => void;
  onClose: () => void;
}

export function LogMealOptionsSheet({ visible, onScan, onManual, onClose }: LogMealOptionsSheetProps) {
  const insets = useSafeAreaInsets();
  const statusBarOffset = Platform.OS === 'web' ? layout.statusBarHeight : insets.top;

  return (
    <AppModal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Dismiss" />
        <Animated.View
          entering={SlideInDown.springify().damping(18).stiffness(180)}
          exiting={SlideOutDown.duration(220)}
          style={[
            styles.sheet,
            {
              marginTop: statusBarOffset + 10,
              paddingBottom: Math.max(insets.bottom, spacing.md) + layout.bottomInsetExtra + layout.floatingTabBarClearance,
            },
          ]}
        >
          <View style={styles.handle} />
          <ThemedText variant="title" style={styles.title}>
            {copy.logging.logMealChooserTitle}
          </ThemedText>
          <ThemedText variant="bodySmall" muted style={styles.hint}>
            {copy.logging.logMealChooserHint}
          </ThemedText>

          <View style={styles.options}>
            <Pressable
              onPress={onScan}
              style={({ pressed }) => [styles.option, pressed && styles.optionPressed]}
              accessibilityRole="button"
              accessibilityLabel={copy.logging.scanFoodOption}
            >
              <View style={[styles.optionIcon, styles.optionIconScan]}>
                <SymbolView
                  name={{ ios: 'camera.fill', android: 'photo_camera', web: 'photo_camera' }}
                  size={22}
                  tintColor={colors.accent}
                />
              </View>
              <View style={styles.optionCopy}>
                <ThemedText variant="body" style={styles.optionTitle}>
                  {copy.logging.scanFoodOption}
                </ThemedText>
                <ThemedText variant="caption" muted>
                  {copy.logging.scanFoodOptionHint}
                </ThemedText>
              </View>
              <SymbolView
                name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                size={16}
                tintColor={colors.textLight}
              />
            </Pressable>

            <Pressable
              onPress={onManual}
              style={({ pressed }) => [styles.option, pressed && styles.optionPressed]}
              accessibilityRole="button"
              accessibilityLabel={copy.logging.logManuallyOption}
            >
              <View style={[styles.optionIcon, styles.optionIconManual]}>
                <SymbolView
                  name={{ ios: 'square.and.pencil', android: 'edit', web: 'edit' }}
                  size={22}
                  tintColor={colors.accent}
                />
              </View>
              <View style={styles.optionCopy}>
                <ThemedText variant="body" style={styles.optionTitle}>
                  {copy.logging.logManuallyOption}
                </ThemedText>
                <ThemedText variant="caption" muted>
                  {copy.logging.logManuallyOptionHint}
                </ThemedText>
              </View>
              <SymbolView
                name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                size={16}
                tintColor={colors.textLight}
              />
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </AppModal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(89, 70, 61, 0.28)',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.sm,
    ...shadows.float,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.border,
    marginBottom: spacing.sm,
  },
  title: {
    letterSpacing: -0.3,
  },
  hint: {
    lineHeight: 20,
    marginBottom: spacing.xs,
  },
  options: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  optionPressed: {
    opacity: 0.9,
  },
  optionIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionIconScan: {
    backgroundColor: colors.surfaceBlush,
  },
  optionIconManual: {
    backgroundColor: colors.warmLight,
  },
  optionCopy: {
    flex: 1,
    gap: 2,
  },
  optionTitle: {
    fontWeight: '600',
  },
});
