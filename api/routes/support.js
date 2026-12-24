// routes/support.js
const express   = require('express');
const router    = express.Router();
const rateLimit = require('express-rate-limit');
const SupportTicket = require('../models/SupportTicket');
const emailService  = require('../services/emailService');

const supportLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,                    // 5 tickets per hour per IP — stops ticket floods
  message: { error: 'Too many messages. Please try again later.' },
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

// ─── POST /api/support — submit a support message ────────────────────────────
router.post('/', supportLimiter, async (req, res) => {
  try {
    const { name, email, category, message } = req.body;

    // Basic validation + size caps (unbounded strings = storage abuse)
    if (!name?.trim())    return res.status(400).json({ error: 'Name is required' });
    if (!email?.includes('@')) return res.status(400).json({ error: 'Valid email is required' });
    if (!message?.trim() || message.trim().length < 10)
      return res.status(400).json({ error: 'Message must be at least 10 characters' });
    if (message.length > 5000)
      return res.status(400).json({ error: 'Message too long (max 5000 characters)' });

    // Save to DB. An unknown category (an older app or site) must not lose the message.
    const ticket = await SupportTicket.create({
      name:     name.trim().slice(0, 100),
      email:    email.trim().toLowerCase().slice(0, 200),
      category: SupportTicket.CATEGORIES.includes(category) ? category : 'other',
      message:  message.trim(),
    });

    // Tell the team by email when a mail provider and an inbox are set; replying answers the user
    if (process.env.RESEND_API_KEY && process.env.SUPPORT_EMAIL) {
      emailService.sendSupportNotice(process.env.SUPPORT_EMAIL, ticket)
        .catch(err => console.error('Support notice failed:', err.message));
    }

    res.status(201).json({ ok: true, id: ticket._id });
  } catch (err) {
    console.error('Support ticket error:', err);
    res.status(500).json({ error: 'Failed to submit. Please try again.' });
  }
});

// ─── GET /api/support — newest tickets, for the team (header x-admin-secret) ──
router.get('/', async (req, res) => {
  if (!process.env.ADMIN_SECRET || req.headers['x-admin-secret'] !== process.env.ADMIN_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const tickets = await SupportTicket.find().sort({ createdAt: -1 }).limit(200).lean();
  res.json(tickets);
});

module.exports = router;