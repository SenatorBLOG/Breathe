// Premium: a one-time purchase that lives on the account.
const request = require('supertest');
const { setupTestApp, teardown } = require('./helpers');

let app, mongod, User, premium;

async function signUp(email) {
  const res = await request(app).post('/api/auth/register').send({ email, password: 'password123', name: 'P' });
  return { token: res.body.token, id: res.body.user.id };
}
const makePremium = (id) => User.updateOne({ _id: id }, {
  premium: { active: true, since: new Date(), source: 'google_play', productId: 'premium_lifetime', purchaseToken: `tok-${id}`, orderId: 'GPA.1' },
});

beforeAll(async () => {
  ({ app, mongod } = await setupTestApp());
  User = require('../models/User');
  premium = require('../services/premium');
});

afterAll(() => teardown(mongod));

describe('premium flag on the account', () => {
  it('a new account is not premium and /me says so as a plain boolean', async () => {
    const { token } = await signUp('free@example.com');
    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(me.body.premium).toBe(false);
  });

  it('a premium account shows premium: true and never the purchase token', async () => {
    const { token, id } = await signUp('paid@example.com');
    await makePremium(id);
    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(me.body.premium).toBe(true);
    expect(JSON.stringify(me.body)).not.toContain('tok-');
    expect(JSON.stringify(me.body)).not.toContain('GPA.1');
  });

  it('sign-in returns premium in the user object', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'paid@example.com', password: 'password123' });
    expect(res.body.user.premium).toBe(true);
    const reg = await request(app).post('/api/auth/register').send({ email: 'new@example.com', password: 'password123', name: 'N' });
    expect(reg.body.user.premium).toBe(false);
  });

  it('isPremium is false for guests and unknown ids', async () => {
    expect(await premium.isPremium(null)).toBe(false);
    expect(await premium.isPremium('aaaaaaaaaaaaaaaaaaaaaaaa')).toBe(false);
  });
});

describe('what Premium unlocks', () => {
  let free, paid;
  const auth = (u) => ({ Authorization: `Bearer ${u.token}` });
  const status = async (u) => (await request(app).get('/api/coach/status').set(auth(u))).body;

  beforeAll(async () => {
    process.env.GEMINI_API_KEY = 'test-key-not-real';
    jest.spyOn(require('axios'), 'post').mockResolvedValue({
      data: { candidates: [{ content: { parts: [{ text: '{"sentiment":"positive","score":0.5,"themes":["calm"],"summary":"ok","emotions":[]}' }] } }] },
    });
    free = await signUp('free-coach@example.com');
    paid = await signUp('paid-coach@example.com');
    await makePremium(paid.id);
  });

  it('a free account gets 5 coach messages a day, then a 429 that says premium: false', async () => {
    for (let i = 0; i < 5; i++) {
      expect((await request(app).post('/api/coach/message').set(auth(free)).send({ message: 'hi', language: 'en' })).status).toBe(200);
    }
    const sixth = await request(app).post('/api/coach/message').set(auth(free)).send({ message: 'hi', language: 'en' });
    expect(sixth.status).toBe(429);
    expect(sixth.body).toMatchObject({ error: 'limit_reached', limit: 5, premium: false });
  });

  it('a premium account has the 100-a-day safety cap and status says premium', async () => {
    const s = await status(paid);
    expect(s).toMatchObject({ limit: 100, premium: true });
    expect((await status(free)).premium).toBe(false);
  });

  it('sleep stories need Premium and a refused story does not use up a message', async () => {
    const other = await signUp('free-story@example.com');
    const res = await request(app).post('/api/coach/sleep-story').set(auth(other)).send({ theme: 'sea', duration: 'short', language: 'en' });
    expect(res.status).toBe(403);
    expect(res.body.error).toBe('premium_required');
    expect((await status(other)).used).toBe(0);
    const guest = await request(app).post('/api/coach/sleep-story').send({ theme: 'sea', duration: 'short', language: 'en' });
    expect(guest.status).toBe(403);
    const ok = await request(app).post('/api/coach/sleep-story').set(auth(paid)).send({ theme: 'sea', duration: 'short', language: 'en' });
    expect(ok.status).toBe(200);
  });

  it('note analysis needs Premium', async () => {
    const Session = require('../models/Session');
    const mk = async (u) => (await Session.create({ userId: u.id, technique: 'box', duration: 300, notes: 'calm today' }))._id;
    const freeRes = await request(app).post(`/api/nlp/analyze/${await mk(free)}`).set(auth(free)).send({ language: 'en' });
    expect(freeRes.status).toBe(403);
    expect(freeRes.body.error).toBe('premium_required');
    const paidRes = await request(app).post(`/api/nlp/analyze/${await mk(paid)}`).set(auth(paid)).send({ language: 'en' });
    expect(paidRes.status).not.toBe(403);
  });
});
