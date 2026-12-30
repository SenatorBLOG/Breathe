import { describe, it, expect } from 'vitest';
import {
  averageFocus, averageMinutes, averageMoodShift, currentStreak, dayKey, durationBucket,
  formatMinutes, hasSessionOn, minutesPerDay, toDateTimeLocal, toTenPoint,
} from './sessionStats';

const NOW = new Date(2026, 11, 29, 8, 0); // Tuesday, 08:00 local
const at = (daysAgo: number, hour = 12, minute = 0) =>
  new Date(2026, 11, 29 - daysAgo, hour, minute).toISOString();
const session = (daysAgo: number, extra = {}, hour = 12) => ({ sessionDate: at(daysAgo, hour), sessionLength: 5, ...extra });

describe('currentStreak', () => {
  it('counts back from today', () => {
    expect(currentStreak([session(0, {}, 7), session(1), session(2)], NOW)).toBe(3);
  });
  it('is still alive in the morning when the last session was yesterday', () => {
    const sessions = [session(1, {}, 21), session(2, {}, 21), session(3, {}, 21)];
    expect(currentStreak(sessions, NOW)).toBe(3);
    expect(hasSessionOn(sessions, NOW)).toBe(false);
  });
  it('is over after a full missed day', () => {
    expect(currentStreak([session(2), session(3)], NOW)).toBe(0);
  });
  it('stops at a gap and counts a day once', () => {
    expect(currentStreak([session(0, {}, 7), session(1, {}, 9), session(1, {}, 21), session(3)], NOW)).toBe(2);
  });
  it('is 0 without sessions', () => {
    expect(currentStreak([], NOW)).toBe(0);
  });
});

describe('minutesPerDay', () => {
  it('does not add last week\'s evening to today', () => {
    // 6 days and some hours ago, but on the 7th calendar day back: the same weekday as today.
    const week = minutesPerDay([session(7, { sessionLength: 40 }, 23)], 7, NOW);
    expect(week).toHaveLength(7);
    expect(week.every(d => d.minutes === 0)).toBe(true);
  });
  it('puts each session on its own day, today last', () => {
    const week = minutesPerDay([session(0, {}, 7), session(6), session(6, { sessionLength: 2.5 })], 7, NOW);
    expect(week[6]).toMatchObject({ minutes: 5 });
    expect(week[0]).toMatchObject({ minutes: 7.5 });
    expect(dayKey(week[0].date)).toBe('2026-12-23');
  });
});

describe('session length', () => {
  it('has no gaps between the ranges', () => {
    expect([0.3, 5, 5.5, 15, 15.4, 30, 30.1].map(durationBucket))
      .toEqual(['Short', 'Short', 'Medium', 'Medium', 'Long', 'Long', 'Extended']);
  });
  it('is written in hours and minutes', () => {
    expect([0, 45, 60, 406].map(n => formatMinutes(n, 'h', 'm'))).toEqual(['0m', '45m', '1h', '6h 46m']);
  });
  it('averages the real minutes', () => {
    expect(averageMinutes([session(0, { sessionLength: 5.5 }), session(1, { sessionLength: 10 })])).toBe(7.8);
    expect(averageMinutes([])).toBe(0);
  });
});

describe('ratings', () => {
  const rated = session(0, { moodBefore: 4, moodAfter: 8, focusLevel: 8 });
  const skipped = session(1, { moodBefore: 5, moodAfter: 5, focusLevel: 5, feedbackSubmitted: false });
  const empty = session(2, { moodBefore: null, moodAfter: null, focusLevel: null });

  it('skipped and empty ratings do not pull the averages down', () => {
    expect(averageMoodShift([rated, skipped, empty])).toBe(4);
    expect(averageFocus([rated, skipped, empty])).toBe(8);
  });
  it('is null when nothing was rated', () => {
    expect(averageMoodShift([skipped, empty])).toBeNull();
    expect(averageFocus([])).toBeNull();
  });
  it('the top answer in the feedback window is the top of the chart scale', () => {
    expect([1, 3, 5].map(toTenPoint)).toEqual([2, 6, 10]);
  });
});

describe('toDateTimeLocal', () => {
  it('is local time, not UTC', () => {
    expect(toDateTimeLocal(new Date(2026, 11, 29, 7, 5))).toBe('2026-12-29T07:05');
  });
});
