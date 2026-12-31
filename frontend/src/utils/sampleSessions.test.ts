import { describe, expect, it } from 'vitest';
import { sampleSessions } from './sampleSessions';
import { bestGroup, moodByDayPart, moodByTechnique } from './insights';
import { currentStreak } from './sessionStats';

describe('sampleSessions', () => {
  // The preview promises a best technique and a best time of day, whatever the date.
  it.each(['2027-01-13T00:01:00', '2027-03-14T12:00:00', '2028-02-29T23:59:00'])('tells the same story on %s', date => {
    const now = new Date(date), sessions = sampleSessions(now);
    expect(currentStreak(sessions, now)).toBe(12);
    expect(bestGroup(moodByTechnique(sessions))?.id).toBe('4-7-8');
    expect(bestGroup(moodByDayPart(sessions))?.id).toBe('evening');
  });
});
