// What a signed-in user's own sessions say about their practice.
// Days and hours are the device's, as in sessionStats.ts.
import { currentStreak, dayKey, isRated, type SessionLike } from './sessionStats';
import { normalizeTechnique, type TechniqueId } from './techniques';

export interface PracticeSession extends SessionLike {
  technique?: string | null;
  cycles?: number | null;
}

/** An average over fewer rated sessions than this says little, so it is not shown. */
export const MIN_RATED = 3;

const minutesOf = (s: PracticeSession) => Number(s.sessionLength) || 0;
const startOfDay = (d: Date, shift = 0) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + shift);

export function longestStreak(sessions: PracticeSession[]): number {
  const days = [...new Set(sessions.map(s => dayKey(s.sessionDate)))].sort();
  let best = 0, run = 0, expected = '';
  for (const day of days) {
    run = day === expected ? run + 1 : 1;
    best = Math.max(best, run);
    const [y, m, d] = day.split('-').map(Number);
    expected = dayKey(new Date(y, m - 1, d + 1));
  }
  return best;
}

export interface Period { minutes: number; sessions: number; days: number }

/** The last `n` days, today included, and the `n` days before them. */
export function comparePeriods(sessions: PracticeSession[], n = 30, now: Date = new Date()) {
  const total = (from: Date, to: Date): Period => {
    const inside = sessions.filter(s => {
      const d = new Date(s.sessionDate);
      return d >= from && d < to;
    });
    return {
      minutes: Math.round(inside.reduce((a, s) => a + minutesOf(s), 0)),
      sessions: inside.length,
      days: new Set(inside.map(s => dayKey(s.sessionDate))).size,
    };
  };
  const tomorrow = startOfDay(now, 1), from = startOfDay(now, 1 - n), before = startOfDay(now, 1 - 2 * n);
  return { current: total(from, tomorrow), previous: total(before, from) };
}

export interface MoodGroup<Id extends string = string> {
  id: Id; sessions: number; minutes: number; rated: number;
  /** Averages over the rated sessions; null when there are fewer than MIN_RATED. */
  before: number | null; after: number | null; shift: number | null;
}

function groupMood<Id extends string>(
  sessions: PracticeSession[], idOf: (s: PracticeSession) => Id | null,
): MoodGroup<Id>[] {
  const groups = new Map<Id, PracticeSession[]>();
  sessions.forEach(s => {
    const id = idOf(s);
    if (id) groups.set(id, [...(groups.get(id) ?? []), s]);
  });
  const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  return [...groups].map(([id, list]) => {
    const rated = list.filter(s => isRated(s) && s.moodBefore != null && s.moodAfter != null);
    const enough = rated.length >= MIN_RATED;
    const before = enough ? mean(rated.map(s => Number(s.moodBefore))) : null;
    const after = enough ? mean(rated.map(s => Number(s.moodAfter))) : null;
    return {
      id, sessions: list.length, rated: rated.length, before, after,
      minutes: Math.round(list.reduce((a, s) => a + minutesOf(s), 0)),
      shift: before !== null && after !== null ? after - before : null,
    };
  });
}

const byShift = (a: MoodGroup, b: MoodGroup) =>
  (b.shift ?? -Infinity) - (a.shift ?? -Infinity) || b.sessions - a.sessions;

/** Best mood change first; techniques without enough ratings last. */
export function moodByTechnique(sessions: PracticeSession[]): MoodGroup<TechniqueId | 'custom'>[] {
  return groupMood(sessions, s => normalizeTechnique(s.technique)).sort(byShift);
}

export type DayPart = 'morning' | 'afternoon' | 'evening' | 'night';
export const DAY_PARTS: DayPart[] = ['morning', 'afternoon', 'evening', 'night'];

export function dayPart(date: Date | string): DayPart {
  const h = new Date(date).getHours();
  return h >= 5 && h < 12 ? 'morning' : h >= 12 && h < 18 ? 'afternoon' : h >= 18 && h < 23 ? 'evening' : 'night';
}

/** In the order of the day. */
export function moodByDayPart(sessions: PracticeSession[]): MoodGroup<DayPart>[] {
  return groupMood(sessions, s => dayPart(s.sessionDate))
    .sort((a, b) => DAY_PARTS.indexOf(a.id) - DAY_PARTS.indexOf(b.id));
}

/**
 * The group with the biggest mood gain, or null when nothing can be called best:
 * it takes two groups with enough ratings, and a gain that is above zero and not a tie.
 */
export function bestGroup<Id extends string>(groups: MoodGroup<Id>[]): MoodGroup<Id> | null {
  const [first, second] = groups.filter(g => g.shift !== null).sort(byShift);
  if (!first || !second) return null;
  return first.shift! > 0 && first.shift! - second.shift! >= 0.1 ? first : null;
}

export interface Suggestion { technique: TechniqueId; reason: 'best' | DayPart }

/** The technique to offer now: the user's own best one, otherwise one that fits the hour. */
export function suggestTechnique(sessions: PracticeSession[], now: Date = new Date()): Suggestion {
  const best = bestGroup(moodByTechnique(sessions).filter(g => g.id !== 'custom'));
  if (best) return { technique: best.id as TechniqueId, reason: 'best' };
  const part = dayPart(now);
  const technique: TechniqueId = { morning: 'coherent', afternoon: 'box', evening: '4-7-8', night: '4-7-8' }[part] as TechniqueId;
  return { technique, reason: part };
}

export interface CalendarDay { date: Date; minutes: number; sessions: number; future: boolean }

/** `weeks` columns of 7 days, Monday first, ending with the current week. */
export function practiceCalendar(sessions: PracticeSession[], weeks: number, now: Date = new Date()): CalendarDay[][] {
  const byDay = new Map<string, { minutes: number; sessions: number }>();
  sessions.forEach(s => {
    const key = dayKey(s.sessionDate), old = byDay.get(key) ?? { minutes: 0, sessions: 0 };
    byDay.set(key, { minutes: old.minutes + minutesOf(s), sessions: old.sessions + 1 });
  });
  const mondayShift = -((now.getDay() + 6) % 7) - 7 * (weeks - 1);
  return Array.from({ length: weeks }, (_, w) => Array.from({ length: 7 }, (_, d) => {
    const date = startOfDay(now, mondayShift + w * 7 + d);
    const found = byDay.get(dayKey(date));
    return { date, minutes: found?.minutes ?? 0, sessions: found?.sessions ?? 0, future: date > now };
  }));
}

export interface BadgeProgress { id: string; value: number; goal: number }

const COUNT_BADGES: [string, number][] = [['first_breath', 1], ['sessions_5', 5], ['sessions_10', 10], ['sessions_50', 50], ['sessions_100', 100]];
const STREAK_BADGES: [string, number][] = [['streak_3', 3], ['streak_7', 7], ['streak_30', 30]];

/** The next session-count badge and the next streak badge that are not earned yet. */
export function nextBadges(sessions: PracticeSession[], earned: string[], now: Date = new Date()): BadgeProgress[] {
  const next = (list: [string, number][], value: number) => {
    const found = list.find(([id, goal]) => !earned.includes(id) && value < goal);
    return found ? [{ id: found[0], value, goal: found[1] }] : [];
  };
  return [...next(COUNT_BADGES, sessions.length), ...next(STREAK_BADGES, currentStreak(sessions, now))];
}
