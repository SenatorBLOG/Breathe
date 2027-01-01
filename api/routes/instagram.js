// routes/instagram.js
const express = require('express');
const router  = express.Router();
const { getFeed } = require('../services/instagram');

// ── GET /api/instagram ────────────────────────────────────────────────────────
// Public: latest posts of the Breathe account, newest first. Empty when the
// account is not connected.
router.get('/', async (req, res) => {
  const items = await getFeed();
  res.set('Cache-Control', 'public, max-age=300').json({ items });
});

module.exports = router;
