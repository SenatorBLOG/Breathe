// One place for the numbers shown on the progress, sessions, home and player screens.
// Everything is counted on the device's own calendar.

export interface SessionLike {
  sessionDate: string;
  sessionLength?: number | null;
  moodBefore?: number | null;
  moodAfter?: number | null;
  focusLevel?: number | null;
  /** false = the user skipped the rating, so mood and focus are only placeholders. */
  feedbackSubmitted?: boolean | null;
}

/** 'YYYY-MM-DD' on the device's calendar. */
export function dayKey(date: Date | string): string {
  const d = new Date(date);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Midnight `n` calendar days before `now`. Date parts, not milliseconds, so DST is safe. */
function daysBefore(now: Date, n: number): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - n);
}

export function hasSessionOn(sessions: SessionLike[], day: Date = new Date()): boolean {
  const key = dayKey(day);
  return sessions.some(s => dayKey(s.sessionDate) === key);
}

/** Days in a row. A streak that ends yesterday is still alive until tonight. */
export function currentStreak(sessions: SessionLike[], now: Date = new Date()): number {
  const days = new Set(sessions.map(s => dayKey(s.sessionDate)));
  const start = days.has(dayKey(now)) ? 0 : 1;
  let streak = 0;
  while (days.has(dayKey(daysBefore(now, start + streak)))) streak++;
  return streak;
}

/** Minutes for each of the last `n` calendar days, oldest first, today last. */
export function minutesPerDay(sessions: SessionLike[], n: number, now: Date = new Date()) {
  const totals = new Map<string, number>();
  sessions.forEach(s => {
    const key = dayKey(s.sessionDate);
    totals.set(key, (totals.get(key) ?? 0) + (Number(s.sessionLength) || 0));
  });
  return Array.from({ length: n }, (_, i) => {
    const date = daysBefore(now, n - 1 - i);
    return { date, minutes: totals.get(dayKey(date)) ?? 0 };
  });
}

/** 45 -> "45m", 65 -> "1h 5m", with the units of the interface language. */
export function formatMinutes(minutes: number, h: string, m: string): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest}${m}`;
  return rest ? `${hours}${h} ${rest}${m}` : `${hours}${h}`;
}

/** Average session length in minutes, to one decimal. */
export function averageMinutes(sessions: SessionLike[]): number {
  if (!sessions.length) return 0;
  const sum = sessions.reduce((a, s) => a + (Number(s.sessionLength) || 0), 0);
  return Math.round((sum / sessions.length) * 10) / 10;
}

export type DurationBucket = 'Short' | 'Medium' | 'Long' | 'Extended';

/** The player saves fractions of a minute, so the ranges must not leave gaps (5.5 is Medium). */
export function durationBucket(minutes: number): DurationBucket {
  if (minutes <= 5) return 'Short';
  if (minutes <= 15) return 'Medium';
  if (minutes <= 30) return 'Long';
  return 'Extended';
}

export function isRated(s: SessionLike): boolean {
  return s.feedbackSubmitted !== false;
}

function average(values: number[]): number | null {
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
}

/** Average focus over the sessions the user rated, or null when there are none. */
export function averageFocus(sessions: SessionLike[]): number | null {
  return average(sessions.filter(s => isRated(s) && s.focusLevel != null).map(s => Number(s.focusLevel)));
}

/** Average mood change over the sessions the user rated, or null when there are none. */
export function averageMoodShift(sessions: SessionLike[]): number | null {
  return average(sessions
    .filter(s => isRated(s) && s.moodBefore != null && s.moodAfter != null)
    .map(s => Number(s.moodAfter) - Number(s.moodBefore)));
}

/** The feedback window asks 1-5; sessions and every chart use 1-10. */
export function toTenPoint(rating: number): number {
  return rating * 2;
}

/** Value for <input type="datetime-local">, which expects local time (toISOString is UTC). */
export function toDateTimeLocal(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${dayKey(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Minutes east of UTC on this device, as the API expects them (PST = -480). */
export function utcOffsetMinutes(date: Date = new Date()): number {
  return -date.getTimezoneOffset();
}
