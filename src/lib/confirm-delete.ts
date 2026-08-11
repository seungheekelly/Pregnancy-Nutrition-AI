import { Alert, Platform } from 'react-native';

/** Ask before removing a list item on Review your profile. */
export function confirmDelete(onConfirm: () => void) {
  const title = 'Delete this?';
  const message = 'Do you want to delete this?';

  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    if (window.confirm(`${title}\n\n${message}`)) {
      onConfirm();
    }
    return;
  }

  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: onConfirm },
  ]);
}
