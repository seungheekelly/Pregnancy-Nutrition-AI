import type { BioDigitalTwin } from '@/src/types';

import { publishAllSupportInvites } from '@/src/features/support-circle/remote';
import { isCompanionLocalOnly } from '@/src/features/support-circle/writes';

let timer: ReturnType<typeof setTimeout> | null = null;

/** Debounce republishing her shared snapshot after local profile writes. */
export function scheduleCompanionLiveSync(profile: BioDigitalTwin | null | undefined): void {
  if (!profile || isCompanionLocalOnly()) return;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    void publishAllSupportInvites(profile).catch((error) => {
      console.error('[support-circle] live sync failed:', error);
    });
  }, 400);
}
