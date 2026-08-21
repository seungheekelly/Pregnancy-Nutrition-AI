import type { ModalProps } from 'react-native';

/** DOM / nativeID for the in-preview modal layer. RN Modal portals to the window and escapes the phone frame. */
export const APP_MODAL_HOST_ID = 'app-modal-host';

export type AppModalProps = Pick<
  ModalProps,
  'visible' | 'transparent' | 'animationType' | 'onRequestClose' | 'children'
>;
