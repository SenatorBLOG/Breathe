// routes/leaderboard.js
const express     = require('express');
const router      = express.Router();
const Session     = require('../models/Session');
const User        = require('../models/User');
const authenticate = require('../middleware/auth');
const { offsetOf, localDay, calcStreak } = require('../services/achievementService');

const DAY_MS = 86400000;

// Days in a row on the user's own calendar. `sessions` are newest first. A streak that
// ends yesterday still counts: the user has until tonight to keep it alive.
function currentStreak(sessions) {
  const clock = sessions.map(offsetOf).find(o => o !== null) ?? 0;
  const days = [...new Set(sessions.map(s => localDay(s.sessionDate, offsetOf(s) ?? clock)))];
  return calcStreak(days, localDay(Date.now(), clock))
      || calcStreak(days, localDay(Date.now() - DAY_MS, clock));
}

// Test accounts (the Play reviewers' QA login and similar) use the reserved example.com
// domain; they must not rank above real people.
const TEST_EMAIL = /@example\.com$/i;

function displayName(u) {
  return u?.nickname || u?.name || 'Anonymous';
}

// GET /api/leaderboard?type=time|streak|weekly  (auth optional — show own rank)
router.get('/', authenticate, async (req, res) => {
  try {
    const { type = 'time', limit = 50 } = req.query;
    const TOP = Math.min(Number(limit), 100);

    if (type === 'time' || type === 'weekly') {
      const matchStage = type === 'weekly'
        ? { $match: { sessionDate: { $gte: new Date(Date.now() - 7 * 86400000) } } }
        : { $match: {} };

      const results = await Session.aggregate([
        matchStage,
        { $group: { _id: '$userId', totalMins: { $sum: '$sessionLength' }, sessions: { $sum: 1 } } },
        { $sort: { totalMins: -1 } },
        { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
        { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
        { $match: { 'user.email': { $not: TEST_EMAIL } } },
        { $limit: TOP },
        { $project: {
            totalMins: 1,
            sessions: 1,
            nickname: '$user.nickname',
            name: '$user.name',
            avatar: '$user.avatar',
            picture: '$user.picture',
          }
        },
      ]);

      return res.json(results.map(({ nickname, name, ...r }, i) => ({
        rank: i + 1, ...r, displayName: displayName({ nickname, name }),
      })));
    }

    if (type === 'streak') {
      // Load all sessions, compute streak per user, rank
      const allSessions = await Session.find({}, 'userId sessionDate utcOffsetMinutes')
        .sort({ sessionDate: -1 }).lean();

      const byUser = new Map();
      allSessions.forEach(s => {
        const key = s.userId.toString();
        if (!byUser.has(key)) byUser.set(key, []);
        byUser.get(key).push(s);
      });

      const streaks = [];
      byUser.forEach((userSessions, userId) => {
        const streak = currentStreak(userSessions);
        if (streak > 0) streaks.push({ userId, streak });
      });

      streaks.sort((a, b) => b.streak - a.streak);
      const users   = await User.find({ _id: { $in: streaks.map(s => s.userId) } })
        .select('nickname name avatar picture email').lean();
      const userMap = Object.fromEntries(users.map(u => [u._id.toString(), u]));
      const top = streaks.filter(s => !TEST_EMAIL.test(userMap[s.userId]?.email ?? '')).slice(0, TOP);

      return res.json(top.map((s, i) => ({
        rank: i + 1,
        _id: s.userId,
        streak: s.streak,
        displayName: displayName(userMap[s.userId] ?? {}),
        avatar: userMap[s.userId]?.avatar ?? userMap[s.userId]?.picture ?? null,
      })));
    }

    res.status(400).json({ error: 'Invalid type. Use: time | weekly | streak' });
  } catch (err) {
    console.error('Leaderboard error:', err.message);
    res.status(500).json({ error: 'Failed to load leaderboard' });
  }
});

module.exports = router;
