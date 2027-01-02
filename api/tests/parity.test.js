// Features the Android app needs so that app and website show the same data.
const request = require('supertest');
const { setupTestApp, teardown } = require('./helpers');

let app, mongod, token, userId, Integration, User, emailService;
const auth = (r) => r.set('Authorization', `Bearer ${token}`);
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);

beforeAll(async () => {
  ({ app, mongod } = await setupTestApp());
  Integration = require('../models/Integration');
  User = require('../models/User');
  emailService = require('../services/emailService');
  const res = await request(app).post('/api/auth/register')
    .send({ email: 'phone@example.com', password: 'password123', name: 'Phone' });
  token = res.body.token;
  userId = res.body.user.id;
});

afterAll(() => teardown(mongod));

describe('POST /api/integrations/health-connect', () => {
  it('requires auth', async () => {
    expect((await request(app).post('/api/integrations/health-connect').send({})).status).toBe(401);
  });

  it('accepts heart rate alone and steps, under its own provider', async () => {
    const res = await auth(request(app).post('/api/integrations/health-connect')).send({
      heartRate: [{ date: daysAgo(1), restingRate: 58, avgRate: 71 }],
      steps:     [{ date: daysAgo(1), count: 8400 }],
    });
    expect(res.status).toBe(200);
    const status = await auth(request(app).get('/api/integrations/status'));
    const hc = status.body.find(i => i.provider === 'health_connect');
    expect(hc.data.heartRate[0].restingRate).toBe(58);
    expect(hc.data.steps[0].count).toBe(8400);
    expect(hc.data.sleep).toEqual([]);
  });

  it('merges new days into stored ones and replaces a day sent again', async () => {
    await auth(request(app).post('/api/integrations/health-connect')).send({
      sleep:     [{ date: daysAgo(2), duration: 400, deepSleepMin: 70, remSleepMin: 90 }],
      hrv:       [{ date: daysAgo(2), rmssd: 41.5 }],
      heartRate: [{ date: daysAgo(1), restingRate: 60, avgRate: 72 }],
    });
    const hc = await Integration.findOne({ userId, provider: 'health_connect' }).lean();
    expect(hc.data.heartRate).toHaveLength(1);
    expect(hc.data.heartRate[0].restingRate).toBe(60);
    expect(hc.data.steps).toHaveLength(1);                  // kept from the first upload
    expect(hc.data.sleep[0]).toMatchObject({ duration: 400, deepMins: 70, remMins: 90 });   // names the site reads
    expect(hc.data.hrv[0].rmssd).toBe(41.5);
  });

  it('keeps 90 days and the days in order', async () => {
    const heartRate = [daysAgo(120), daysAgo(3), daysAgo(5)].map(date => ({ date, restingRate: 55 }));
    await auth(request(app).post('/api/integrations/health-connect')).send({ heartRate });
    const hc = await Integration.findOne({ userId, provider: 'health_connect' }).lean();
    expect(hc.data.heartRate.map(d => d.date)).toEqual([daysAgo(5), daysAgo(3), daysAgo(1)]);
  });

  it('rejects broken data', async () => {
    const bad = [
      {},
      { heartRate: [{ date: 'yesterday', restingRate: 60 }] },
      { heartRate: [{ date: daysAgo(1), restingRate: 900 }] },
      { steps: [{ date: daysAgo(1), count: -5 }] },
      { sleep: Array.from({ length: 200 }, (_, i) => ({ date: daysAgo(i % 80), duration: 400 })) },
    ];
    for (const body of bad) {
      expect((await auth(request(app).post('/api/integrations/health-connect')).send(body)).status).toBe(400);
    }
  });

  it('is shown on the site next to other sources', async () => {
    await Integration.create({ userId, provider: 'fitbit', accessToken: 'x', data: { sleep: [{ date: daysAgo(9), duration: 300 }] } });
    const status = await auth(request(app).get('/api/integrations/status'));
    expect(status.body.map(i => i.provider).sort()).toEqual(['fitbit', 'health_connect']);
  });
});

describe('POST /api/integrations/apple-health', () => {
  it('accepts heart rate without sleep', async () => {
    const res = await auth(request(app).post('/api/integrations/apple-health'))
      .send({ heartRate: [{ date: daysAgo(1), restingRate: 61 }] });
    expect(res.status).toBe(200);
  });
});

describe('breathing technique on sessions', () => {
  it('is stored and returned', async () => {
    const saved = await auth(request(app).post('/api/sessions')).send({ sessionLength: 4, cycles: 8, technique: 'box' });
    expect(saved.status).toBe(201);
    const list = await auth(request(app).get('/api/sessions'));
    expect(list.body.find(s => s._id === saved.body._id).technique).toBe('box');
  });

  it('ignores anything that is not a technique name', async () => {
    const saved = await auth(request(app).post('/api/sessions')).send({ sessionLength: 4, technique: '<script>'.repeat(20) });
    expect(saved.status).toBe(201);
    expect(saved.body.technique ?? '').toBe('');
  });
});

describe('GET /api/achievements', () => {
  it('lists every badge with the ones this user earned', async () => {
    const res = await auth(request(app).get('/api/achievements'));
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThanOrEqual(12);
    const first = res.body.find(a => a.id === 'first_breath');
    expect(first.unlocked).toBe(true);
    expect(first.unlockedAt).toBeTruthy();
    expect(res.body.find(a => a.id === 'sessions_100').unlocked).toBe(false);
  });

  it('requires auth', async () => {
    expect((await request(app).get('/api/achievements')).status).toBe(401);
  });
});

describe('password reset by email', () => {
  let sent;
  beforeAll(() => {
    process.env.RESEND_API_KEY = 'test-resend-key';
    jest.spyOn(emailService, 'sendPasswordReset').mockImplementation(async (email, msg) => { sent = { email, ...msg }; });
    jest.spyOn(emailService, 'sendGoogleAccountNotice').mockImplementation(async (email) => { sent = { email, google: true }; });
  });

  it('answers the same for unknown emails and sends nothing', async () => {
    sent = null;
    const res = await request(app).post('/api/auth/forgot-password').send({ email: 'nobody@example.com' });
    expect(res.status).toBe(200);
    expect(sent).toBeNull();
  });

  it('emails a link that sets a new password once', async () => {
    const res = await request(app).post('/api/auth/forgot-password').send({ email: 'PHONE@example.com', language: 'ru' });
    expect(res.status).toBe(200);
    expect(sent.email).toBe('phone@example.com');
    expect(sent.language).toBe('ru');
    expect(sent.code).toMatch(/^\d{6}$/);
    const resetToken = new URL(sent.link).searchParams.get('token');
    expect(resetToken).toHaveLength(64);

    const stored = await User.findOne({ email: 'phone@example.com' }).select('+passwordResetHash +passwordResetCodeHash').lean();
    expect(JSON.stringify(stored)).not.toContain(resetToken);   // only hashes are kept
    expect(JSON.stringify(stored)).not.toContain(`"${sent.code}"`);

    expect((await request(app).post('/api/auth/reset-password').send({ token: resetToken, password: 'short' })).status).toBe(400);
    expect((await request(app).post('/api/auth/reset-password').send({ token: resetToken, password: 'brand-new-pass' })).status).toBe(200);
    expect((await request(app).post('/api/auth/reset-password').send({ token: resetToken, password: 'another-pass-1' })).status).toBe(400);

    expect((await request(app).post('/api/auth/login').send({ email: 'phone@example.com', password: 'password123' })).status).not.toBe(200);
    expect((await request(app).post('/api/auth/login').send({ email: 'phone@example.com', password: 'brand-new-pass' })).status).toBe(200);
  });

  it('the app resets with the 6-digit code and is signed straight in', async () => {
    await request(app).post('/api/auth/forgot-password').send({ email: 'phone@example.com' });
    const { code } = sent;
    const wrong = code === '000000' ? '111111' : '000000';

    const bad = await request(app).post('/api/auth/check-reset-code').send({ email: 'phone@example.com', code: wrong });
    expect(bad.status).toBe(400);
    expect(bad.body.error).toBe('invalid_code');
    expect(bad.body.attemptsLeft).toBe(4);

    const good = await request(app).post('/api/auth/check-reset-code').send({ email: 'Phone@Example.com', code });
    expect(good.status).toBe(200);

    const set = await request(app).post('/api/auth/reset-password').send({ email: 'phone@example.com', code, password: 'code-pass-123' });
    expect(set.status).toBe(200);
    expect(set.body.token).toBeTruthy();
    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${set.body.token}`);
    expect(me.body.email).toBe('phone@example.com');

    // used once: the same code no longer works
    const again = await request(app).post('/api/auth/reset-password').send({ email: 'phone@example.com', code, password: 'other-pass-123' });
    expect(again.status).toBe(400);
    expect(again.body.error).toBe('expired_code');
    expect((await request(app).post('/api/auth/login').send({ email: 'phone@example.com', password: 'code-pass-123' })).status).toBe(200);
  });

  it('five wrong codes kill the code, even the right one fails after that', async () => {
    await request(app).post('/api/auth/forgot-password').send({ email: 'phone@example.com' });
    const { code } = sent;
    const wrong = code === '000000' ? '111111' : '000000';
    for (let i = 0; i < 5; i++) await request(app).post('/api/auth/check-reset-code').send({ email: 'phone@example.com', code: wrong });
    const res = await request(app).post('/api/auth/reset-password').send({ email: 'phone@example.com', code, password: 'never-set-123' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('too_many_attempts');
  });

  it('a Google account gets a "you sign in with Google" email, not a code', async () => {
    const User = require('../models/User');
    await User.create({ email: 'gmail-user@example.com', name: 'G', authType: 'google', googleId: 'g-1' });
    sent = null;
    const res = await request(app).post('/api/auth/forgot-password').send({ email: 'gmail-user@example.com' });
    expect(res.status).toBe(200);
    expect(sent).toEqual({ email: 'gmail-user@example.com', google: true });
  });

  it('finds a Google account whose Gmail address has a dot', async () => {
    await User.create({ email: 'first.last@gmail.com', name: 'D', authType: 'google', googleId: 'g-dot' });
    sent = null;
    await request(app).post('/api/auth/forgot-password').send({ email: 'First.Last@gmail.com' });
    expect(sent).toEqual({ email: 'first.last@gmail.com', google: true });
  });

  it('the code works for a Gmail address typed with a dot', async () => {
    await User.create({ email: 'dottedname@gmail.com', name: 'P', password: 'password123' });   // as sign-up stores it
    sent = null;
    await request(app).post('/api/auth/forgot-password').send({ email: 'dotted.name@gmail.com' });
    const res = await request(app).post('/api/auth/reset-password').send({ email: 'dotted.name@gmail.com', code: sent.code, password: 'dotted-pass-1' });
    expect(res.status).toBe(200);
  });

  it('the emails are in the asked language, with the code in the subject', () => {
    const t = require('../emails/passwordReset');
    expect(t.passwordResetSubject({ code: '123456', language: 'ru' })).toBe('123456 — код для сброса пароля Breathe');
    const html = t.passwordResetHtml({ name: 'Миша', link: 'https://x/reset?token=a', code: '123456', language: 'es' });
    expect(html).toContain('123456');
    expect(html).toContain('Elegir una contraseña nueva');
    expect(t.googleAccountSubject({ language: 'en' })).toBe('You sign in to Breathe with Google');
  });

  it('without a mail provider it says so instead of promising a letter', async () => {
    const key = process.env.RESEND_API_KEY;
    delete process.env.RESEND_API_KEY;
    sent = null;
    const res = await request(app).post('/api/auth/forgot-password').send({ email: 'phone@example.com' });
    process.env.RESEND_API_KEY = key;
    expect(res.status).toBe(503);
    expect(res.body.error).toBe('email_unavailable');
    expect(sent).toBeNull();
  });

  it('rejects an expired link', async () => {
    await request(app).post('/api/auth/forgot-password').send({ email: 'phone@example.com' });
    const resetToken = new URL(sent.link).searchParams.get('token');
    await User.updateOne({ email: 'phone@example.com' }, { $set: { passwordResetExpires: new Date(Date.now() - 1000) } });
    expect((await request(app).post('/api/auth/reset-password').send({ token: resetToken, password: 'brand-new-pass-2' })).status).toBe(400);
  });
});

describe('change password from the profile', () => {
  let me;
  beforeAll(async () => {
    const res = await request(app).post('/api/auth/register')
      .send({ email: 'changer@example.com', password: 'first-pass-1', name: 'C' });
    me = (r) => r.set('Authorization', `Bearer ${res.body.token}`);
  });

  it('needs sign-in', async () => {
    expect((await request(app).post('/api/auth/change-password').send({ currentPassword: 'x', newPassword: 'yyyyyyyy' })).status).toBe(401);
  });

  it('refuses a wrong current password and a short new one', async () => {
    const wrong = await me(request(app).post('/api/auth/change-password')).send({ currentPassword: 'nope-nope', newPassword: 'second-pass-2' });
    expect(wrong.status).toBe(400);
    expect(wrong.body.error).toBe('wrong_password');
    const short = await me(request(app).post('/api/auth/change-password')).send({ currentPassword: 'first-pass-1', newPassword: 'short' });
    expect(short.body.error).toBe('weak_password');
  });

  it('changes it: old password stops working, new one signs in', async () => {
    const ok = await me(request(app).post('/api/auth/change-password')).send({ currentPassword: 'first-pass-1', newPassword: 'second-pass-2' });
    expect(ok.status).toBe(200);
    expect((await request(app).post('/api/auth/login').send({ email: 'changer@example.com', password: 'first-pass-1' })).status).toBe(400);
    expect((await request(app).post('/api/auth/login').send({ email: 'changer@example.com', password: 'second-pass-2' })).status).toBe(200);
  });

  it('a Google account is told it has no password', async () => {
    const jwt = require('jsonwebtoken');
    const g = await User.create({ email: 'g2@example.com', name: 'G', authType: 'google', googleId: 'g-2' });
    const gt = jwt.sign({ userId: g._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
    const res = await request(app).post('/api/auth/change-password').set('Authorization', `Bearer ${gt}`)
      .send({ currentPassword: 'anything', newPassword: 'whatever-123' });
    expect(res.body.error).toBe('google_account');
  });
});
