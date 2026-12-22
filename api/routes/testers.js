// routes/testers.js
const express    = require('express');
const router     = express.Router();
const rateLimit  = require('express-rate-limit');
const BetaTester = require('../models/BetaTester');

// A signup is cheap, but the endpoint is public — cap it so it can't be used to
// flood the collection (or fire confirmation emails) from one source.
const applyLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 8,
  message: { error: 'Too many signups from this address. Try again later.' },
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

function requireAdmin(req, res, next) {
  const secret = req.headers['x-admin-secret'];
  if (!process.env.ADMIN_SECRET || secret !== process.env.ADMIN_SECRET)
    return res.status(401).json({ error: 'Unauthorized' });
  next();
}

// Optional confirmation email (only if Resend is configured).
async function sendConfirmation(email, language) {
  if (!process.env.RESEND_API_KEY) return;
  const copy = {
    en: { s: "You're on the Breathe tester list", h: "Thanks for signing up to test Breathe! We'll email you when there's something new to try. In the meantime, breathe with us anytime." },
    ru: { s: 'Вы в списке тестеров Breathe', h: 'Спасибо, что записались в тестеры Breathe! Напишем, когда появится что-то новое для теста. А пока — дышите с нами в любое время.' },
    es: { s: 'Estás en la lista de testers de Breathe', h: '¡Gracias por apuntarte a probar Breathe! Te escribiremos cuando haya algo nuevo que probar. Mientras tanto, respira con nosotros cuando quieras.' },
  };
  const c = copy[language] || copy.en;
  try {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: 'Breathe <hello@breatheonline.app>',
        to: email,
        subject: `🌊 ${c.s}`,
        html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:32px;color:#0A1526">
          <p style="font-size:18px;color:#1A5FCC;font-weight:600;margin:0 0 16px">Breathe</p>
          <p style="font-size:15px;line-height:1.7">${c.h}</p>
          <a href="https://breatheonline.app/breathing" style="display:inline-block;margin-top:16px;background:#3A82F7;color:#fff;text-decoration:none;padding:12px 24px;border-radius:100px;font-size:14px">Open Breathe →</a>
        </div>`,
      }),
    });
  } catch (err) {
    console.error('Tester confirmation email failed:', err.message);
  }
}

// ── POST /api/testers/apply ─────────────────────────────────────────────────
router.post('/apply', applyLimiter, async (req, res) => {
  try {
    const { email, note = '', source = 'site', language = 'en' } = req.body || {};
    if (!email || typeof email !== 'string' || !email.includes('@'))
      return res.status(400).json({ error: 'Valid email required' });

    const clean = email.trim().toLowerCase();
    const lang = ['en', 'ru', 'es'].includes(language) ? language : 'en';

    const existing = await BetaTester.findOne({ email: clean });
    if (existing) return res.json({ ok: true, message: "You're already on the list!" });

    await BetaTester.create({
      email: clean,
      note: String(note).slice(0, 500),
      source: String(source).slice(0, 60),
      language: lang,
    });

    sendConfirmation(clean, lang); // fire-and-forget

    res.json({ ok: true, message: "You're on the tester list — thank you!" });
  } catch (err) {
    if (err.code === 11000) return res.json({ ok: true, message: "You're already on the list!" });
    console.error('Tester apply error:', err.message);
    res.status(500).json({ error: 'Failed to sign up' });
  }
});

// ── GET /api/testers ─────────────────────────────────────────────────────────
// Owner-only list.
router.get('/', requireAdmin, async (req, res) => {
  try {
    const testers = await BetaTester.find({}).sort({ createdAt: -1 }).limit(1000).lean();
    res.json({ count: testers.length, testers });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch' });
  }
});

module.exports = router;
