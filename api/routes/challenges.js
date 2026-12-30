// routes/challenges.js
const express       = require('express');
const router        = express.Router();
const authenticate  = require('../middleware/auth');
const Challenge     = require('../models/Challenge');
const UserChallenge = require('../models/UserChallenge');
const User          = require('../models/User');
const Session       = require('../models/Session');
const { modelUrl, generateText, parseJsonAnswer } = require('../utils/gemini');
const { offsetOf, localDay } = require('../services/achievementService');

const GEMINI_API_URL = modelUrl('gemini-2.5-flash');
const CHALLENGE_SLUGS = ['box-7', 'morning-7', 'sleep-7', 'box-21', 'anxiety-21', 'energy-21'];
// The "reason" is shown to the user, so it is written in their UI language
const REASON_LANGUAGE = {
  en: 'Write "reason" in English.',
  ru: 'Напишите "reason" на русском языке. Обращайтесь к пользователю на «Вы» — с большой буквы (Вы, Вам, Ваш), никогда не «ты».',
  es: 'Write "reason" in Spanish, addressing the user formally as "usted".',
};
const FALLBACK_REASON = {
  en: 'A great starting point for any breathing goal.',
  ru: 'Отличное начало для любой цели в дыхательных практиках.',
  es: 'Un gran punto de partida para cualquier objetivo de respiración.',
};

// ─── GET /api/challenges — public list with live join counts ─────────────────
router.get('/', async (req, res) => {
  try {
    const [challenges, counts] = await Promise.all([
      Challenge.find().lean(),
      UserChallenge.aggregate([
        { $group: { _id: '$challengeId', live: { $sum: 1 } } },
      ]),
    ]);

    const liveMap = {};
    counts.forEach(c => { liveMap[c._id.toString()] = c.live; });

    // Honest social-proof number: only actual `UserChallenge` documents
    // count toward `joinCount`. We do NOT add `baseJoinCount` from the
    // Challenge document — that's a fake-multiplier field that misleads
    // users and risks FTC / EU UCPD claims around deceptive practices.
    const result = challenges.map(ch => {
      const live = liveMap[ch._id.toString()] ?? 0;
      const { baseJoinCount: _ignored, ...safe } = ch;
      return { ...safe, joinCount: live };
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── GET /api/challenges/my — user's challenges ───────────────────────────────
router.get('/my', authenticate, async (req, res) => {
  try {
    const userId = req.user._id;
    const userChallenges = await UserChallenge.find({ userId })
      .populate('challengeId')
      .sort({ startedAt: -1 })
      .lean();

    // Rename challengeId → challenge for cleaner frontend API
    const result = userChallenges.map(uc => ({
      ...uc,
      challenge: uc.challengeId,
      challengeId: undefined,
    }));
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── GET /api/challenges/recommend — AI recommendation ───────────────────────
router.get('/recommend', authenticate, async (req, res) => {
  const lang = ['en', 'ru', 'es'].includes(req.query.language) ? req.query.language : 'en';
  let fallbackSlug = 'box-7';
  try {
    const userId = req.user._id;

    // Don't suggest a challenge the user is already doing or has finished
    const taken = await UserChallenge.find({ userId, abandoned: { $ne: true } })
      .populate('challengeId', 'slug').lean();
    const takenSlugs = new Set(taken.map(t => t.challengeId?.slug).filter(Boolean));
    const fresh = CHALLENGE_SLUGS.filter(s => !takenSlugs.has(s));
    const pool = fresh.length ? fresh : CHALLENGE_SLUGS;
    fallbackSlug = pool[0];

    // Get user goal
    const user = await User.findById(userId).select('bodyProfile').lean();
    const goal = user?.bodyProfile?.goal ?? 'general';

    // Get last 7 sessions mood trend
    const sessions = await Session.find({ userId })
      .sort({ sessionDate: -1 })
      .limit(7)
      .select('moodBefore moodAfter sessionLength feedbackSubmitted')
      .lean();

    // Skipped ratings and empty moods are placeholders, not a "no change" answer.
    const rated = sessions.filter(x => x.feedbackSubmitted !== false && x.moodBefore != null && x.moodAfter != null);
    const moodTrend = sessions.length
      ? `${rated.length ? `avg mood delta ${(rated.reduce((s, x) => s + (x.moodAfter - x.moodBefore), 0) / rated.length).toFixed(1)}, ` : ''}${sessions.length} sessions`
      : 'no sessions yet';

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Fallback without AI
      return res.json({ slug: fallbackSlug, reason: FALLBACK_REASON[lang], challenge: await Challenge.findOne({ slug: fallbackSlug }).lean() });
    }

    const prompt = `User goal: ${goal}. Recent mood trend: ${moodTrend}.
Recommend ONE challenge slug from: ${pool.join(', ')}.
Return JSON only: { "slug": "...", "reason": "one sentence why" }
${REASON_LANGUAGE[lang]}`;

    const body = {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      // No thinking: on this model thinking tokens count against maxOutputTokens and cut the JSON short
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 256,
        responseMimeType: 'application/json',
        thinkingConfig: { thinkingBudget: 0 },
      },
    };

    const parsed = parseJsonAnswer(await generateText(GEMINI_API_URL, body, 15000));
    const known = pool.includes(parsed.slug);
    const slug = known ? parsed.slug : fallbackSlug;
    const reason = known && typeof parsed.reason === 'string' && parsed.reason.trim() ? parsed.reason.trim() : FALLBACK_REASON[lang];
    const challenge = await Challenge.findOne({ slug }).lean();
    res.json({ slug, reason, challenge });
  } catch (err) {
    console.error('Challenge recommend error:', err.message);
    // Graceful fallback
    try {
      const challenge = await Challenge.findOne({ slug: fallbackSlug }).lean();
      res.json({ slug: fallbackSlug, reason: FALLBACK_REASON[lang], challenge });
    } catch {
      res.status(500).json({ error: 'Failed to generate recommendation' });
    }
  }
});

// ─── POST /api/challenges/:slug/join ─────────────────────────────────────────
router.post('/:slug/join', authenticate, async (req, res) => {
  try {
    const userId = req.user._id;
    const challenge = await Challenge.findOne({ slug: req.params.slug });
    if (!challenge) return res.status(404).json({ error: 'Challenge not found' });

    // Check if already active (not abandoned, not completed)
    const existing = await UserChallenge.findOne({
      userId,
      challengeId:  challenge._id,
      abandonedAt:  null,
      completedAt:  null,
      abandoned:    false,
    });
    if (existing) return res.status(409).json({ error: 'Already in this challenge' });

    const uc = await UserChallenge.create({ userId, challengeId: challenge._id });
    const result = { ...uc.toObject(), challenge: challenge.toObject() };
    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── POST /api/challenges/:id/checkin ────────────────────────────────────────
router.post('/:id/checkin', authenticate, async (req, res) => {
  try {
    const userId = req.user._id;
    const uc = await UserChallenge.findOne({
      _id: req.params.id, userId, completedAt: null, abandoned: false,
    }).populate('challengeId');
    if (!uc) return res.status(404).json({ error: 'Active challenge not found' });

    // "Today" is the user's day, not the server's (UTC). Older app versions send no offset.
    const offset = offsetOf(req.body) ?? 0;
    const today = localDay(Date.now(), offset);
    const alreadyDone = uc.completedDays.some(d => localDay(d, offset) === today);
    if (alreadyDone) return res.status(409).json({ error: 'Already checked in today' });

    uc.completedDays.push(new Date());

    const challenge = uc.challengeId;
    if (uc.completedDays.length >= challenge.duration) {
      uc.completedAt = new Date();
      uc.badge = { ...challenge.badge, earnedAt: new Date() };
    }
    await uc.save();

    const result = { ...uc.toObject(), challenge: challenge.toObject() };
    res.json({ ok: true, userChallenge: result, completed: !!uc.completedAt });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── DELETE /api/challenges/:id — abandon ────────────────────────────────────
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const userId = req.user._id;
    const uc = await UserChallenge.findOne({ _id: req.params.id, userId });
    if (!uc) return res.status(404).json({ error: 'Challenge not found' });
    uc.abandoned = true;
    await uc.save();
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
