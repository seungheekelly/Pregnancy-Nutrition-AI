import type {
    BioDigitalTwin,
    CheckInSymptomEntry,
    CheckInSymptomTag,
    DailyFeeling,
    SymptomSeverity,
} from '@/src/types';

export const FEELING_OPTIONS: { value: DailyFeeling; label: string }[] = [
  { value: 'good', label: 'Great' },
  { value: 'normal', label: 'Normal' },
  { value: 'off', label: 'A bit off' },
  { value: 'rough', label: 'Rough day' },
];

export const SYMPTOM_SEVERITY_OPTIONS: { value: SymptomSeverity; label: string }[] = [
  { value: 'mild', label: 'Mild' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'severe', label: 'Severe' },
];

export const SYMPTOM_SEVERITY_THEME: Record<
  SymptomSeverity,
  { background: string; border: string; text: string }
> = {
  mild: { background: '#FFF4C2', border: '#E8C84A', text: '#7A5C00' },
  moderate: { background: '#FFE0C2', border: '#E89040', text: '#8A4A10' },
  severe: { background: '#FFD4D4', border: '#D45A5A', text: '#8B2E2E' },
};

export type SymptomIconName = { ios: string; android: string; web: string };

export const SYMPTOM_TAG_OPTIONS: {
  value: CheckInSymptomTag;
  label: string;
  icon: SymptomIconName;
}[] = [
  { value: 'nausea', label: 'Nausea', icon: { ios: 'face.dashed', android: 'sick', web: 'sick' } },
  { value: 'fatigue', label: 'Fatigue', icon: { ios: 'battery.25percent', android: 'battery_alert', web: 'battery_alert' } },
  { value: 'back-pain', label: 'Back pain', icon: { ios: 'figure.stand', android: 'accessibility_new', web: 'accessibility_new' } },
  { value: 'headache', label: 'Headache', icon: { ios: 'brain.head.profile', android: 'psychology', web: 'psychology' } },
  { value: 'swelling', label: 'Swelling', icon: { ios: 'drop.circle.fill', android: 'water_drop', web: 'water_drop' } },
  { value: 'heartburn', label: 'Heartburn', icon: { ios: 'flame.fill', android: 'local_fire_department', web: 'local_fire_department' } },
  { value: 'insomnia', label: 'Insomnia', icon: { ios: 'moon.zzz.fill', android: 'nights_stay', web: 'nights_stay' } },
  { value: 'cramping', label: 'Cramping', icon: { ios: 'bolt.fill', android: 'bolt', web: 'bolt' } },
  { value: 'dizziness', label: 'Dizziness', icon: { ios: 'arrow.triangle.2.circlepath', android: 'sync', web: 'sync' } },
  { value: 'constipation', label: 'Constipation', icon: { ios: 'hourglass', android: 'hourglass_empty', web: 'hourglass_empty' } },
  { value: 'braxton-hicks', label: 'Braxton Hicks', icon: { ios: 'waveform.path.ecg', android: 'monitor_heart', web: 'monitor_heart' } },
  { value: 'breathlessness', label: 'Breathlessness', icon: { ios: 'lungs.fill', android: 'air', web: 'air' } },
  { value: 'mood-swings', label: 'Mood swings', icon: { ios: 'theatermasks.fill', android: 'mood', web: 'mood' } },
  { value: 'frequent-urination', label: 'Frequent urination', icon: { ios: 'drop.fill', android: 'water', web: 'water' } },
  { value: 'other', label: 'Other', icon: { ios: 'ellipsis.circle.fill', android: 'more_horiz', web: 'more_horiz' } },
];

/** Distinct hues for “good for this symptom” meal tags — same saturation/lightness as vital nutrients. */
export const SYMPTOM_TAG_COLORS: Record<CheckInSymptomTag, string> = {
  nausea: '#C46A31',
  fatigue: '#8A7340',
  'back-pain': '#6B5A4A',
  headache: '#5A6A8A',
  swelling: '#3A8AAA',
  heartburn: '#C45A32',
  insomnia: '#5A4A9A',
  cramping: '#B95A6A',
  dizziness: '#3A8A72',
  constipation: '#6A8A3A',
  'braxton-hicks': '#B94A7A',
  breathlessness: '#3A7A9A',
  'mood-swings': '#8A4A9A',
  'frequent-urination': '#4A7AB9',
  other: '#957A67',
};

export const SYMPTOM_TAG_BG: Record<CheckInSymptomTag, string> = {
  nausea: 'rgba(196, 106, 49, 0.14)',
  fatigue: 'rgba(138, 115, 64, 0.14)',
  'back-pain': 'rgba(107, 90, 74, 0.14)',
  headache: 'rgba(90, 106, 138, 0.14)',
  swelling: 'rgba(58, 138, 170, 0.14)',
  heartburn: 'rgba(196, 90, 50, 0.14)',
  insomnia: 'rgba(90, 74, 154, 0.14)',
  cramping: 'rgba(185, 90, 106, 0.14)',
  dizziness: 'rgba(58, 138, 114, 0.14)',
  constipation: 'rgba(106, 138, 58, 0.14)',
  'braxton-hicks': 'rgba(185, 74, 122, 0.14)',
  breathlessness: 'rgba(58, 122, 154, 0.14)',
  'mood-swings': 'rgba(138, 74, 154, 0.14)',
  'frequent-urination': 'rgba(74, 122, 185, 0.14)',
  other: 'rgba(149, 122, 103, 0.14)',
};

export const NAMED_SYMPTOM_OPTIONS = SYMPTOM_TAG_OPTIONS.filter((option) => option.value !== 'other');
export const OTHER_SYMPTOM_OPTION = SYMPTOM_TAG_OPTIONS.find((option) => option.value === 'other')!;

const SYMPTOM_TAG_SET = new Set<string>(SYMPTOM_TAG_OPTIONS.map((option) => option.value));

const LEGACY_SYMPTOM_MAP: Record<string, CheckInSymptomTag> = {
  dizzy: 'dizziness',
  exhausted: 'fatigue',
  'no-sleep': 'insomnia',
};

export const SYMPTOM_LABELS: Record<CheckInSymptomTag, string> = Object.fromEntries(
  SYMPTOM_TAG_OPTIONS.map((option) => [option.value, option.label])
) as Record<CheckInSymptomTag, string>;

export function isCheckInSymptomTag(value: string): value is CheckInSymptomTag {
  return SYMPTOM_TAG_SET.has(value);
}

export function resolveCheckInSymptomTag(value: string): CheckInSymptomTag | null {
  const mapped = LEGACY_SYMPTOM_MAP[value] ?? value;
  return isCheckInSymptomTag(mapped) ? mapped : null;
}

function isSymptomSeverity(value: unknown): value is SymptomSeverity {
  return value === 'mild' || value === 'moderate' || value === 'severe';
}

export function normalizeCheckInSymptoms(raw: unknown): CheckInSymptomEntry[] {
  if (!Array.isArray(raw)) return [];

  const entries: CheckInSymptomEntry[] = [];

  raw.forEach((item, index) => {
    if (typeof item === 'string') {
      const tag = resolveCheckInSymptomTag(item);
      if (!tag) return;
      entries.push({
        id: `legacy-${tag}-${index}`,
        tag,
        severity: 'moderate',
        loggedAt: '',
      });
      return;
    }

    if (!item || typeof item !== 'object') return;
    const record = item as {
      id?: unknown;
      tag?: unknown;
      value?: unknown;
      severity?: unknown;
      note?: unknown;
      customLabel?: unknown;
      loggedAt?: unknown;
    };
    const rawTag = typeof record.tag === 'string' ? record.tag : typeof record.value === 'string' ? record.value : null;
    if (!rawTag) return;
    const tag = resolveCheckInSymptomTag(rawTag);
    if (!tag) return;

    const note = typeof record.note === 'string' ? record.note.trim() : '';
    const customLabel = typeof record.customLabel === 'string' ? record.customLabel.trim() : '';
    const loggedAt = typeof record.loggedAt === 'string' ? record.loggedAt : '';
    const id = typeof record.id === 'string' && record.id ? record.id : `legacy-${tag}-${index}`;

    entries.push({
      id,
      tag,
      severity: isSymptomSeverity(record.severity) ? record.severity : 'moderate',
      note: note || undefined,
      customLabel: customLabel || undefined,
      loggedAt,
    });
  });

  return entries;
}

export function getSymptomOption(tag: CheckInSymptomTag) {
  return SYMPTOM_TAG_OPTIONS.find((option) => option.value === tag) ?? OTHER_SYMPTOM_OPTION;
}

export function formatSymptomLabel(entry: CheckInSymptomEntry): string {
  if (entry.tag === 'other' && entry.customLabel) return entry.customLabel;
  return SYMPTOM_LABELS[entry.tag];
}

export function checkInSymptomTags(symptoms: CheckInSymptomEntry[]): CheckInSymptomTag[] {
  return [...new Set(symptoms.map((entry) => entry.tag))];
}

export function formatLoggedSymptoms(symptoms: CheckInSymptomEntry[]): string {
  if (symptoms.length === 1) {
    return `${formatSymptomLabel(symptoms[0])} · ${symptoms[0].severity}`;
  }
  return `${symptoms.length} logged today`;
}

export function formatSymptomLogTime(loggedAt: string): string {
  if (!loggedAt) return '';
  const date = new Date(loggedAt);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function needsSymptomFollowUp(feeling: DailyFeeling): boolean {
  return feeling === 'off' || feeling === 'rough';
}

export function feelingFromSymptoms(symptoms: CheckInSymptomEntry[]): DailyFeeling {
  if (symptoms.length === 0) return 'good';
  const hasSevere = symptoms.some((entry) => entry.severity === 'severe');
  const uniqueCount = checkInSymptomTags(symptoms).length;
  if (hasSevere || uniqueCount >= 3) return 'rough';
  return 'off';
}

export function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDateKey(key: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

export function getYesterdayDateKey(): string {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return getLocalDateKey(yesterday);
}

export const SYMPTOM_HISTORY_DAYS = 7;

export interface SymptomDayTotal {
  date: string;
  count: number;
}

export function getSymptomCountForDateKey(profile: BioDigitalTwin, dateKey: string): number {
  return normalizeCheckInSymptoms(profile.settings.dailyCheckIns?.[dateKey]?.symptoms).length;
}

/** Daily log counts ending today, newest first. Days with nothing logged are included as 0. */
export function getSymptomHistory(
  profile: BioDigitalTwin,
  days = SYMPTOM_HISTORY_DAYS,
  from = new Date()
): SymptomDayTotal[] {
  const history: SymptomDayTotal[] = [];
  for (let offset = 0; offset < days; offset++) {
    const day = new Date(from);
    day.setDate(day.getDate() - offset);
    const key = getLocalDateKey(day);
    history.push({ date: key, count: getSymptomCountForDateKey(profile, key) });
  }
  return history;
}

/** 'Today', 'Yesterday', then weekday plus short date for older days. */
export function formatSymptomHistoryDay(dateKey: string, from = new Date()): string {
  if (dateKey === getLocalDateKey(from)) return 'Today';

  const yesterday = new Date(from);
  yesterday.setDate(yesterday.getDate() - 1);
  if (dateKey === getLocalDateKey(yesterday)) return 'Yesterday';

  const parsed = parseLocalDateKey(dateKey);
  if (!parsed) return dateKey;
  return parsed.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}
