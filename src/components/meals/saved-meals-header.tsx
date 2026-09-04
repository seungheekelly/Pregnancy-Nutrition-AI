import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { Pressable, StyleSheet } from 'react-native';

import { HeartIcon } from '@/src/components/meals/HeartIcon';
import { copy } from '@/src/constants/copy';
import { spacing } from '@/src/constants/design';

export function SavedMealsHeaderButton({
  filled,
  onPress,
  size = 18,
}: {
  filled: boolean;
  onPress: () => void;
  size?: number;
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      style={styles.headerHeart}
      accessibilityRole="button"
      accessibilityLabel={copy.curatedMeals.savedMeals}
    >
      <HeartIcon filled={filled} size={size} style={styles.headerHeartIcon} />
    </Pressable>
  );
}

export function savedMealsHeaderOptions({
  savedCount,
  onOpenSaved,
}: {
  savedCount: number;
  onOpenSaved?: () => void;
}): Pick<NativeStackNavigationOptions, 'headerRight' | 'unstable_headerRightItems'> {
  if (!onOpenSaved) {
    return {
      headerRight: undefined,
      unstable_headerRightItems: undefined,
    };
  }

  const renderButton = () => (
    <SavedMealsHeaderButton filled={savedCount > 0} onPress={onOpenSaved} />
  );

  return {
    headerRight: renderButton,
    unstable_headerRightItems: () => [
      {
        type: 'custom',
        hidesSharedBackground: true,
        element: renderButton(),
      },
    ],
  };
}

const styles = StyleSheet.create({
  headerHeart: {
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 1,
    padding: spacing.xs,
  },
  headerHeartIcon: {
    marginTop: 1,
  },
});
