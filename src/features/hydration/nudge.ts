import { copy } from '@/src/constants/copy';
import { getTimeOfDayGreeting } from '@/src/features/home/greeting';

type Pace = 'behind' | 'onTrack' | 'ahead';

/** Drinking window used to pace the daily goal, matching the 9am–9pm reminder hours. */
const PACE_START_HOUR = 9;
const PACE_END_HOUR = 21;
const PACE_SLACK = 0.12;

const NUDGE_BY_PACE = {
  morning: {
    behind: copy.hydrationLog.nudge.morningBehind,
    onTrack: copy.hydrationLog.nudge.onTrack,
    ahead: copy.hydrationLog.nudge.morningAhead,
  },
  afternoon: {
    behind: copy.hydrationLog.nudge.afternoonBehind,
    onTrack: copy.hydrationLog.nudge.onTrack,
    ahead: copy.hydrationLog.nudge.afternoonAhead,
  },
  evening: {
    behind: copy.hydrationLog.nudge.eveningBehind,
    onTrack: copy.hydrationLog.nudge.onTrack,
    ahead: copy.hydrationLog.nudge.eveningAhead,
  },
} as const;

function expectedRatio(hour: number): number {
  if (hour <= PACE_START_HOUR) return 0.08;
  if (hour >= PACE_END_HOUR) return 1;
  return (hour - PACE_START_HOUR) / (PACE_END_HOUR - PACE_START_HOUR);
}

function pace(ratio: number, expected: number): Pace {
  if (ratio >= expected + PACE_SLACK) return 'ahead';
  if (ratio < expected - PACE_SLACK) return 'behind';
  return 'onTrack';
}

/** One-line cheer based on intake vs goal and time of day. */
export function getHydrationNudge(ml: number, targetMl: number, now = new Date()): string {
  const ratio = targetMl > 0 ? ml / targetMl : 0;
  if (ratio >= 1) return copy.hydrationLog.nudge.goalMet;

  const hour = now.getHours() + now.getMinutes() / 60;
  return NUDGE_BY_PACE[getTimeOfDayGreeting(now)][pace(ratio, expectedRatio(hour))];
}
