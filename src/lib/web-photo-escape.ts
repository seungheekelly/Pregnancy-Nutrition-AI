import { Platform } from 'react-native';

import { useCameraNavStore } from '@/src/features/meals/camera-nav';

const ESCAPE_ID = 'mothered-photo-picker-escape';

type PopoverButton = HTMLButtonElement & {
  showPopover?: () => void;
  hidePopover?: () => void;
};

export function dismissWebPhotoPicker() {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;

  document.querySelectorAll('input[type="file"]').forEach((node) => node.remove());
  document.querySelectorAll('dialog[open]').forEach((node) => {
    try {
      (node as HTMLDialogElement).close();
    } catch {
      node.remove();
    }
  });

  useCameraNavStore.getState().setLibraryPickerOpen(false);
}

function placeEscapeButton(button: HTMLButtonElement) {
  const phone = document.getElementById('preview-phone');
  const rect = phone?.getBoundingClientRect();
  button.style.top = `${Math.max(12, (rect?.top ?? 0) + 16)}px`;
  button.style.left = `${Math.max(12, (rect?.left ?? 0) + 16)}px`;
}

function pickerIsActive() {
  if (typeof document === 'undefined') return false;
  return (
    useCameraNavStore.getState().libraryPickerOpen ||
    Boolean(document.querySelector('input[type="file"]'))
  );
}

export function installWebPhotoEscape() {
  if (Platform.OS !== 'web' || typeof document === 'undefined') {
    return () => undefined;
  }

  dismissWebPhotoPicker();

  let forceVisible = true;
  let button = document.getElementById(ESCAPE_ID) as PopoverButton | null;
  if (!button) {
    button = document.createElement('button') as PopoverButton;
    button.id = ESCAPE_ID;
    button.type = 'button';
    button.textContent = '×';
    button.setAttribute('aria-label', 'Close photos');
    button.setAttribute('popover', 'manual');
    Object.assign(button.style, {
      position: 'fixed',
      zIndex: '2147483647',
      width: '44px',
      height: '44px',
      borderRadius: '22px',
      border: 'none',
      background: '#ffffff',
      color: '#111111',
      fontSize: '22px',
      fontWeight: '600',
      lineHeight: '44px',
      textAlign: 'center',
      cursor: 'pointer',
      boxShadow: '0 8px 24px rgba(0,0,0,0.28)',
      padding: '0',
    });
    document.body.appendChild(button);
  }

  const syncVisibility = () => {
    if (!button) return;
    button.style.display = forceVisible || pickerIsActive() ? 'flex' : 'none';
    button.style.alignItems = 'center';
    button.style.justifyContent = 'center';
    placeEscapeButton(button);
  };

  const onClose = (event: Event) => {
    event.preventDefault();
    event.stopPropagation();
    dismissWebPhotoPicker();
    forceVisible = false;
    syncVisibility();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      dismissWebPhotoPicker();
      forceVisible = false;
      syncVisibility();
    }
  };

  button.addEventListener('click', onClose);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', syncVisibility);
  try {
    button.showPopover?.();
  } catch {
    // Fixed positioning still works without Popover.
  }
  syncVisibility();

  const poll = window.setInterval(syncVisibility, 400);

  return () => {
    window.clearInterval(poll);
    button?.removeEventListener('click', onClose);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('resize', syncVisibility);
    try {
      button?.hidePopover?.();
    } catch {
      // ignore
    }
    button?.remove();
  };
}
