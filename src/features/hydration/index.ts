export {
  DAILY_HYDRATION_TARGET_ML,
  HYDRATION_GOAL_OPTIONS_ML,
  HYDRATION_HISTORY_DAYS,
  HYDRATION_LOG_LABELS,
  HYDRATION_LOG_PRESETS,
  formatHydrationHistoryDay,
  formatHydrationLiters,
  formatHydrationLogTime,
  formatHydrationMl,
  getHydrationFillRatio,
  getHydrationHistory,
  getHydrationTargetMl,
  getHydrationWaveFill,
  getTodayHydrationLogs,
  getTodayHydrationMl,
  type HydrationDayTotal,
} from '@/src/features/hydration/intake';
export {
  getActiveHydrationReminder,
  getDismissedHydrationSlots,
  getNextHydrationSlot,
  mergeDismissedHydrationSlots,
} from '@/src/features/hydration/reminder-logic';
export { getHydrationNudge } from '@/src/features/hydration/nudge';
export { scheduleHydrationReminders, requestNotificationPermissions } from '@/src/features/hydration/service';
