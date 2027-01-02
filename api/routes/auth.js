const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const rateLimit = require('express-rate-limit');
const authenticate = require('../middleware/auth');
const { OAuth2Client } = require('google-auth-library');
const { premiumFlag, publicUser } = require('../services/premium');

// Pre-generated cost-12 bcrypt hash of a throwaway string. Used to keep the
// "user not found" branch's response timing equal to the "password wrong"
// branch — without this, the no-such-email branch returns in ~3 ms while the
// real branch takes ~200 ms, leaking email existence over the network.
// The plaintext is irrelevant; the hash just gives bcrypt.compare a real
// workload of the same cost.
const TIMING_DUMMY_HASH = '$2b$12$1.QmSl/egSQX95ZvPZc2tuygEbzk2hBZCTSCDyrH3bPqbQiSK5bYW';

// Per-IP throttles. The global limiter in server.js is too loose (100/15min)
// for auth flows — credential stuffing and email enumeration need much
// tighter caps. `keyGenerator` falls back to `req.ip` honoring trust proxy.
// Caps are env-overridable so the test suite can exercise the limiter
// (low cap) or bypass it (high cap) without touching production defaults.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.LOGIN_RATE_MAX) || 8,    // 8 attempts per 15 min per IP
  message: { error: 'Too many login attempts. Please wait a few minutes and try again.' },
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: Number(process.env.REGISTER_RATE_MAX) || 6, // 6 signups per hour per IP — blocks automated enumeration
  message: { error: 'Too many signup attempts. Please try again later.' },
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

// Single generic message for all auth failures so an attacker cannot tell
// whether the email exists, the password was wrong, or the input was
// invalid (mitigates OWASP API3 / user enumeration).
const GENERIC_AUTH_ERR = 'Invalid email or password';

const JWT_SECRET = process.env.JWT_SECRET;
const { sendWelcome } = require('../services/emailService');

const GOOGLE_CLIENT_ID = '617412317511-19s97rms2r9t3ihl041h7k128a7pqd98.apps.googleusercontent.com';
const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

// ─── POST /api/auth/register ──────────────────────────────────────────────────
router.post('/register', registerLimiter, [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email required'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
  body('name')
    .optional()
    .trim()
    .escape()
    .isLength({ max: 50 })
    .withMessage('Name too long'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: errors.array()[0].msg });
  }

  try {
    const { email, password, name } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      // Don't confirm/deny the existence of the email to the client. We
      // return a 200 with no token and trigger a side-channel email to the
      // legitimate owner so they know a signup was attempted. The attacker
      // sees the same response as a fresh successful signup.
      sendWelcome(email, '').catch(err =>
        console.error('Existing-user notification failed:', err.message)
      );
      return res.status(200).json({ message: 'If this email is new, check your inbox to finish signing up.' });
    }

    const user = new User({ email, password, name });
    await user.save();

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ message: 'User registered', token, user: { id: user._id, email: user.email, name: user.name, premium: premiumFlag(user) } });

    // Send welcome email — fire-and-forget, never fails registration
    sendWelcome(user.email, user.name).catch(err =>
      console.error('Welcome email failed:', err.message)
    );
  } catch (err) {
    console.error('Register error:', err.message);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
router.post('/login', loginLimiter, [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: GENERIC_AUTH_ERR });
  }

  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      // Run a REAL bcrypt compare against a valid pre-computed hash so this
      // branch takes the same time (~200 ms at cost 12) as the wrong-password
      // branch. The previous version called `comparePassword` with an
      // invalid hash, which threw immediately and left timing leakable.
      await bcrypt.compare(password, TIMING_DUMMY_HASH);
      return res.status(400).json({ error: GENERIC_AUTH_ERR });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ error: GENERIC_AUTH_ERR });
    }

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ message: 'Login successful', token, user: { id: user._id, email: user.email, name: user.name, premium: premiumFlag(user) } });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ error: 'Login failed' });
  }
});

// ─── Password reset by email ──────────────────────────────────────────────────
// The email carries a 6-digit code (typed in the app) and a link (opened on the site).
// Only hashes are stored; both expire after RESET_MS; the code allows RESET_MAX_TRIES guesses.
const crypto = require('crypto');
const emailService = require('../services/emailService');
const RESET_LINK = process.env.PASSWORD_RESET_URL || 'https://breatheonline.app/reset-password';
const RESET_MS = 30 * 60 * 1000;
const RESET_MAX_TRIES = 5;
const hashToken = (t) => crypto.createHash('sha256').update(t).digest('hex');
const hashCode = (userId, code) => hashToken(`${userId}:${code}`);
const RESET_OK = { message: 'If an account uses this email, a code is on its way.' };
const RESET_FIELDS = '+passwordResetHash +passwordResetExpires +passwordResetCodeHash +passwordResetTries';

// Separate from the login limiter: a reset is several calls (send, check, set, maybe resend)
const resetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.RESET_RATE_MAX) || 20,
  message: { error: 'too_many_requests', message: 'Too many attempts. Please wait a few minutes and try again.' },
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

const resetLang = (l) => (['en', 'ru', 'es'].includes(l) ? l : 'en');

// Sign-up stores Gmail addresses without dots, Google login stores them as Google
// gives them, so the address is looked up both ways.
const keepTypedEmail = (req, _res, next) => {
  req.typedEmail = String(req.body?.email ?? '').trim().toLowerCase();
  next();
};

// Always the same answer, so nobody can find out which emails have accounts.
router.post('/forgot-password', resetLimiter, keepTypedEmail, [body('email').isEmail().normalizeEmail()], async (req, res) => {
  // No mail provider configured: say so instead of promising a letter that never comes.
  if (!process.env.RESEND_API_KEY) {
    return res.status(503).json({ error: 'email_unavailable', message: 'Password reset email is not available right now. Please try again later.' });
  }
  if (!validationResult(req).isEmpty()) return res.json(RESET_OK);
  const lang = resetLang(req.body.language);
  try {
    const user = await User.findOne({ email: req.body.email }) || await User.findOne({ email: req.typedEmail });
    if (user && user.authType === 'google') {
      emailService.sendGoogleAccountNotice(user.email, user.name, lang)
        .catch(err => console.error('Google-account notice failed:', err.message));
    } else if (user) {
      const token = crypto.randomBytes(32).toString('hex');
      const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
      await User.updateOne({ _id: user._id }, { $set: {
        passwordResetHash: hashToken(token),
        passwordResetCodeHash: hashCode(user._id, code),
        passwordResetTries: 0,
        passwordResetExpires: new Date(Date.now() + RESET_MS),
      } });
      emailService.sendPasswordReset(user.email, { link: `${RESET_LINK}?token=${token}`, code, name: user.name, language: lang })
        .catch(err => console.error('Password reset email failed:', err.message));
    }
    res.json(RESET_OK);
  } catch (err) {
    console.error('Forgot password error:', err.message);
    res.json(RESET_OK);
  }
});

// Finds the account a (email, code) pair belongs to. Wrong guesses count; after
// RESET_MAX_TRIES the code is dead and a new one must be requested.
async function userForCode(email, code) {
  const user = await User.findOne({ email, passwordResetExpires: { $gt: new Date() } }).select(RESET_FIELDS);
  if (!user || !user.passwordResetCodeHash) return { error: 'expired_code' };
  if ((user.passwordResetTries ?? 0) >= RESET_MAX_TRIES) return { error: 'too_many_attempts' };
  const ok = /^\d{6}$/.test(String(code ?? '')) &&
    crypto.timingSafeEqual(Buffer.from(hashCode(user._id, code)), Buffer.from(user.passwordResetCodeHash));
  if (!ok) {
    await User.updateOne({ _id: user._id }, { $inc: { passwordResetTries: 1 } });
    const left = RESET_MAX_TRIES - (user.passwordResetTries ?? 0) - 1;
    return { error: left > 0 ? 'invalid_code' : 'too_many_attempts', attemptsLeft: Math.max(0, left) };
  }
  return { user };
}

const RESET_ERRORS = {
  invalid_code:      'This code is not right. Check the email and try again.',
  expired_code:      'This code has expired. Ask for a new one.',
  too_many_attempts: 'Too many wrong codes. Ask for a new one.',
};

// Lets the app check the code before asking for the new password.
router.post('/check-reset-code', resetLimiter, [body('email').isEmail().normalizeEmail()], async (req, res) => {
  if (!validationResult(req).isEmpty()) return res.status(400).json({ error: 'expired_code', message: RESET_ERRORS.expired_code });
  try {
    const { error, attemptsLeft } = await userForCode(req.body.email, req.body.code);
    if (error) return res.status(400).json({ error, message: RESET_ERRORS[error], attemptsLeft });
    res.json({ ok: true });
  } catch (err) {
    console.error('Check reset code error:', err.message);
    res.status(500).json({ error: 'server_error', message: 'Could not check the code' });
  }
});

// Sets the new password, either with the emailed link's token (site) or with email + code (app).
// The code way signs the user straight in.
router.post('/reset-password', resetLimiter, [
  body('email').optional().normalizeEmail(),
  body('password').isString().isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ error: 'weak_password', message: errors.array()[0].msg });
  try {
    let user;
    if (typeof req.body.token === 'string' && req.body.token.length === 64) {
      user = await User.findOne({
        passwordResetHash: hashToken(req.body.token),
        passwordResetExpires: { $gt: new Date() },
      }).select(RESET_FIELDS);
      if (!user) return res.status(400).json({ error: 'This link is invalid or has expired.' });
    } else if (req.body.email && req.body.code) {
      const found = await userForCode(String(req.body.email), req.body.code);
      if (found.error) return res.status(400).json({ error: found.error, message: RESET_ERRORS[found.error], attemptsLeft: found.attemptsLeft });
      user = found.user;
    } else {
      return res.status(400).json({ error: 'This link is invalid or has expired.' });
    }
    user.password = req.body.password;
    user.passwordResetHash = undefined;
    user.passwordResetCodeHash = undefined;
    user.passwordResetTries = undefined;
    user.passwordResetExpires = undefined;
    await user.save();
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ message: 'Password changed. You can sign in now.', token, user: { id: user._id, email: user.email, name: user.name, premium: premiumFlag(user) } });
  } catch (err) {
    console.error('Reset password error:', err.message);
    res.status(500).json({ error: 'Could not change the password' });
  }
});

// ─── POST /api/auth/change-password ──────────────────────────────────────────
// Signed-in user changes the password from the profile; the current one is required.
router.post('/change-password', authenticate, resetLimiter, [
  body('newPassword').isString().isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ error: 'weak_password', message: errors.array()[0].msg });
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (!user.password) {
      return res.status(400).json({ error: 'google_account', message: 'This account signs in with Google and has no password.' });
    }
    const current = typeof req.body.currentPassword === 'string' ? req.body.currentPassword : '';
    if (!current || !(await user.comparePassword(current))) {
      return res.status(400).json({ error: 'wrong_password', message: 'The current password is wrong.' });
    }
    user.password = req.body.newPassword;
    await user.save();
    res.json({ message: 'Password changed.' });
  } catch (err) {
    console.error('Change password error:', err.message);
    res.status(500).json({ error: 'Could not change the password' });
  }
});

// ─── POST /api/auth/google ────────────────────────────────────────────────────
router.post('/google', async (req, res) => {
  const { idToken, access_token } = req.body;

  try {
    let payload;

    if (idToken) {
      // Android / native — verify signed ID token
      const ticket = await googleClient.verifyIdToken({
        idToken,
        audience: GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } else if (access_token) {
      // Web — exchange access token for user info
      const userInfoRes = await fetch(
        `https://www.googleapis.com/oauth2/v3/userinfo?access_token=${access_token}`
      );
      if (!userInfoRes.ok) {
        return res.status(401).json({ error: 'Invalid Google access token' });
      }
      payload = await userInfoRes.json();
    } else {
      return res.status(400).json({ error: 'No token provided' });
    }

    if (!payload.email) {
      return res.status(400).json({ error: 'Google account has no email' });
    }

    const { email, name, picture, sub: googleId } = payload;

    let user = await User.findOne({ email });
    if (!user) {
      user = new User({ email, name, picture, googleId, authType: 'google' });
      await user.save();
    }

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, email: user.email, name: user.name, picture: user.picture, premium: premiumFlag(user) } });
  } catch (err) {
    console.error('Google auth error:', err.message);
    res.status(401).json({ error: 'Authentication failed' });
  }
});

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
router.get('/me', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password').lean();
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(publicUser(user));
  } catch (err) {
    console.error('GET /me error:', err.message);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// ─── PATCH /api/auth/me ───────────────────────────────────────────────────────
router.patch('/me', authenticate, async (req, res) => {
  try {
    const { nickname, avatar, bodyProfile, emailPreferences } = req.body;
    const updates = {};
    if (nickname          !== undefined) updates.nickname    = String(nickname).trim().slice(0, 30);
    if (avatar            !== undefined) updates.avatar      = avatar;
    if (bodyProfile       !== undefined) updates.bodyProfile = bodyProfile;
    if (emailPreferences  !== undefined) {
      if (typeof emailPreferences.reminder === 'boolean')
        updates['emailPreferences.reminder'] = emailPreferences.reminder;
      if (typeof emailPreferences.reminderHour === 'number')
        updates['emailPreferences.reminderHour'] = Math.max(0, Math.min(23, Math.floor(emailPreferences.reminderHour)));
      if (typeof emailPreferences.weekly === 'boolean')
        updates['emailPreferences.weekly'] = emailPreferences.weekly;
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, select: '-password', runValidators: true }
    ).lean();
    res.json(publicUser(user));
  } catch (err) {
    console.error('PATCH /me error:', err.message);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

module.exports = router;
