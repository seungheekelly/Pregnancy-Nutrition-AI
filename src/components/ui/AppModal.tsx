import { Modal } from 'react-native';

import type { AppModalProps } from '@/src/components/layout/modal-host';

export type { AppModalProps };

/** Native window modal. Web uses `AppModal.web` so sheets stay inside the phone preview frame. */
export function AppModal({
  visible,
  transparent = true,
  animationType = 'none',
  onRequestClose,
  children,
}: AppModalProps) {
  return (
    <Modal
      visible={visible}
      transparent={transparent}
      animationType={animationType}
      presentationStyle="overFullScreen"
      onRequestClose={onRequestClose}
    >
      {children}
    </Modal>
  );
}
