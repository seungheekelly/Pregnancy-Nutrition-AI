export {
  DAILY_HYDRATION_TARGET_ML,
  HYDRATION_LOG_LABELS,
  HYDRATION_LOG_PRESETS,
  formatHydrationLogTime,
  formatHydrationMl,
  getHydrationFillRatio,
  getHydrationWaveFill,
  getTodayHydrationLogs,
  getTodayHydrationMl,
} from '@/src/features/hydration/intake';
export {
  getActiveHydrationReminder,
  getDismissedHydrationSlots,
  getNextHydrationSlot,
  mergeDismissedHydrationSlots,
} from '@/src/features/hydration/reminder-logic';
export { HYDRATION_GUIDE_SECTIONS, HYDRATION_SCHEDULE } from '@/src/features/hydration/schedule';
export { scheduleHydrationReminders, requestNotificationPermissions } from '@/src/features/hydration/service';
