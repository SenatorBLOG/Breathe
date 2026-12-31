// Made-up practice for the account preview on the home page. Always shown with an "Example" label.
import type { PracticeSession } from './insights';

const DAYS = 182;      // as much as the calendar can show
const STREAK = 12;

// Techniques and hours repeat at different rates, so each comparison has numbers of its own.
const TECHNIQUES: [string, number][] = [['4-7-8', 2], ['coherent', 1], ['4-7-8', 3], ['box', 1], ['coherent', 2]]; // with the mood gain
const HOURS = [21, 8, 21, 14, 8, 21, 8];

/** A steady 0..1 value per day, so the preview does not jump between renders. */
const noise = (n: number) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };

/** Half a year of practice that gets more regular and ends with a streak that includes today. */
export function sampleSessions(now: Date = new Date()): PracticeSession[] {
  const sessions: PracticeSession[] = [];
  for (let ago = 0; ago < DAYS; ago++) {
    if (ago === STREAK || (ago > STREAK && noise(ago) > 0.75 - 0.45 * (ago / DAYS))) continue;
    const [technique, gain] = TECHNIQUES[ago % TECHNIQUES.length], hour = HOURS[ago % HOURS.length];
    const moodBefore = 3 + Math.round(noise(ago + 900) * 2);
    const moodAfter = moodBefore + gain + (hour === 21 && ago % 2 ? 1 : 0);
    sessions.push({
      sessionDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() - ago, hour).toISOString(),
      sessionLength: 3 + Math.round(noise(ago + 500) * 20),
      technique, moodBefore, moodAfter,
    });
  }
  return sessions;
}
