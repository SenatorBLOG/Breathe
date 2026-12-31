import { describe, it, expect } from 'vitest';
import {
  bestGroup, comparePeriods, dayPart, longestStreak, moodByDayPart, moodByTechnique,
  nextBadges, practiceCalendar, suggestTechnique, type PracticeSession,
} from './insights';
import { PATTERNS, normalizeTechnique, techniqueForPattern } from './techniques';

const NOW = new Date(2026, 11, 30, 20, 0); // Wednesday evening
const s = (daysAgo: number, extra: Partial<PracticeSession> = {}, hour = 12): PracticeSession => ({
  sessionDate: new Date(2026, 11, 30 - daysAgo, hour).toISOString(), sessionLength: 5,
  moodBefore: 4, moodAfter: 6, feedbackSubmitted: true, ...extra,
});
const many = (n: number, extra: Partial<PracticeSession>, hour?: number) =>
  Array.from({ length: n }, (_, i) => s(i, extra, hour));

describe('techniques', () => {
  it('names every preset and reads the name back', () => {
    Object.entries(PATTERNS).forEach(([id, p]) => expect(normalizeTechnique(techniqueForPattern(p))).toBe(id));
  });
  it('keeps an unnamed rhythm in a form the API accepts', () => {
    const saved = techniqueForPattern({ inhale: 3, hold: 0, exhale: 5, pause: 2 });
    expect(saved).toBe('custom_3_0_5_2');
    expect(saved).toMatch(/^[a-z0-9_-]{1,40}$/i);
    expect(normalizeTechnique(saved)).toBe('custom');
  });
  it('knows older spellings, and says nothing about sessions without a technique', () => {
    expect(normalizeTechnique('wim-hof')).toBe('wimhof');
    expect(normalizeTechnique('')).toBeNull();
    expect(normalizeTechnique('toString')).toBeNull();
  });
});

describe('longestStreak', () => {
  it('finds the best run, not the current one', () => {
    expect(longestStreak([s(0), s(5), s(6), s(7), s(7, {}, 20), s(10)])).toBe(3);
    expect(longestStreak([])).toBe(0);
  });
  it('runs across a month end', () => {
    expect(longestStreak([s(28), s(29), s(30), s(31)])).toBe(4);
  });
});

describe('comparePeriods', () => {
  it('counts today in and splits at 30 days', () => {
    const { current, previous } = comparePeriods([s(0), s(0, {}, 8), s(29), s(30), s(59), s(60)], 30, NOW);
    expect(current).toEqual({ minutes: 15, sessions: 3, days: 2 });
    expect(previous).toEqual({ minutes: 10, sessions: 2, days: 2 });
  });
});

describe('mood by technique', () => {
  it('ranks by average change and ignores skipped ratings', () => {
    const groups = moodByTechnique([
      ...many(3, { technique: 'box', moodAfter: 5 }),
      ...many(3, { technique: '4-7-8', moodAfter: 8 }),
      ...many(4, { technique: 'box', moodAfter: 10, feedbackSubmitted: false }),
    ]);
    expect(groups.map(g => [g.id, g.shift, g.rated, g.sessions])).toEqual([['4-7-8', 4, 3, 3], ['box', 1, 3, 7]]);
    expect(bestGroup(groups)?.id).toBe('4-7-8');
  });
  it('names no winner from too few ratings, a single technique, a tie or a loss', () => {
    expect(bestGroup(moodByTechnique([...many(2, { technique: 'box' }), ...many(5, { technique: '4-7-8' })]))).toBeNull();
    expect(bestGroup(moodByTechnique(many(9, { technique: 'box' })))).toBeNull();
    expect(bestGroup(moodByTechnique([...many(3, { technique: 'box' }), ...many(3, { technique: '4-7-8' })]))).toBeNull();
    expect(bestGroup(moodByTechnique([
      ...many(3, { technique: 'box', moodAfter: 3 }), ...many(3, { technique: '4-7-8', moodAfter: 2 }),
    ]))).toBeNull();
  });
});

describe('time of day', () => {
  it('uses the local hour', () => {
    expect([4, 5, 11, 12, 17, 18, 22, 23].map(h => dayPart(new Date(2026, 0, 1, h))))
      .toEqual(['night', 'morning', 'morning', 'afternoon', 'afternoon', 'evening', 'evening', 'night']);
  });
  it('keeps the order of the day', () => {
    expect(moodByDayPart([s(0, {}, 21), s(1, {}, 8), s(2, {}, 14)]).map(g => g.id)).toEqual(['morning', 'afternoon', 'evening']);
  });
});

describe('suggestTechnique', () => {
  it('offers the hour’s technique first, then the user’s own best', () => {
    expect(suggestTechnique([], NOW)).toEqual({ technique: '4-7-8', reason: 'evening' });
    const sessions = [...many(3, { technique: 'belly', moodAfter: 9 }), ...many(3, { technique: 'box' })];
    expect(suggestTechnique(sessions, NOW)).toEqual({ technique: 'belly', reason: 'best' });
  });
});

describe('practiceCalendar', () => {
  it('starts on Monday, ends this week and adds up a day', () => {
    const weeks = practiceCalendar([s(0), s(0, {}, 8), s(3)], 2, NOW);
    expect(weeks.map(w => w.length)).toEqual([7, 7]);
    expect(weeks[0][0].date.getDay()).toBe(1);
    expect(weeks[1][2]).toMatchObject({ minutes: 10, sessions: 2, future: false });
    expect(weeks[1][3].future).toBe(true);
    expect(weeks[0][6].sessions).toBe(1);
  });
});

describe('nextBadges', () => {
  it('shows the nearest open badge of each kind', () => {
    expect(nextBadges([s(0), s(1)], ['first_breath'], NOW)).toEqual([
      { id: 'sessions_5', value: 2, goal: 5 }, { id: 'streak_3', value: 2, goal: 3 },
    ]);
    expect(nextBadges([s(0)], ['first_breath', 'streak_3'], NOW)[1]).toEqual({ id: 'streak_7', value: 1, goal: 7 });
  });
});
