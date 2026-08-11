import type { CheckInSymptomTag, DailyFeeling } from '@/src/types';

export const FEELING_OPTIONS: { value: DailyFeeling; label: string }[] = [
  { value: 'good', label: 'Great' },
  { value: 'normal', label: 'Normal' },
  { value: 'off', label: 'A bit off' },
  { value: 'rough', label: 'Rough day' },
];

export const SYMPTOM_TAG_OPTIONS: { value: CheckInSymptomTag; label: string }[] = [
  { value: 'nausea', label: 'Nausea' },
  { value: 'dizzy', label: 'Dizzy' },
  { value: 'exhausted', label: 'Exhausted' },
  { value: 'no-sleep', label: "Didn't sleep" },
  { value: 'headache', label: 'Headache' },
  { value: 'heartburn', label: 'Heartburn' },
  { value: 'cramping', label: 'Cramping' },
];

export function needsSymptomFollowUp(feeling: DailyFeeling): boolean {
  return feeling === 'off' || feeling === 'rough';
}

export function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getYesterdayDateKey(): string {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return getLocalDateKey(yesterday);
}
