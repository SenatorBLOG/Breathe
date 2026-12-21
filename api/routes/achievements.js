// routes/achievements.js — the badges the website and the app both show
const express = require('express');
const router  = express.Router();
const auth    = require('../middleware/auth');
const User    = require('../models/User');
const { ACHIEVEMENTS } = require('../services/achievementService');

// GET /api/achievements — every badge, with when this user earned it
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('achievements').lean();
    if (!user) return res.status(404).json({ error: 'User not found' });
    const earned = new Map((user.achievements ?? []).map(a => [a.id, a.unlockedAt]));
    res.json(ACHIEVEMENTS.map(a => ({ ...a, unlocked: earned.has(a.id), unlockedAt: earned.get(a.id) ?? null })));
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
