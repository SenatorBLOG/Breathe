// The server runs in UTC. Early Bird / Night Owl and streaks must follow the user's own clock,
// and a coach call that fails on our side must not use up one of the day's attempts.
const request = require('supertest');
const axios = require('axios');
const { setupTestApp, teardown, registerUser } = require('./helpers');
const { localHour, calcStreak, localDay } = require('../services/achievementService');

let app, mongod;

beforeAll(async () => {
  process.env.GEMINI_API_KEY = 'test-key-not-real';
  ({ app, mongod } = await setupTestApp());
});

afterAll(() => teardown(mongod));

async function newUser(email) {
  const res = await registerUser(request, app, { email, name: 'Tester' });
  return res.body.token;
}

const badgeIds = res => (res.body.newAchievements || res.body.achievements || []).map(a => a.id);

describe('time-of-day badges use the device clock', () => {
  it('16:58 in California is not early morning', async () => {
    const token = await newUser('pst@example.com');
    const res = await request(app).post('/api/sessions').set('Authorization', `Bearer ${token}`)
      .send({ sessionDate: '2026-12-23T00:58:00Z', utcOffsetMinutes: -480, sessionLength: 5 });
    expect(res.status).toBe(201);
    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    const ids = me.body.achievements.map(a => a.id);
    expect(ids).toContain('first_breath');
    expect(ids).not.toContain('early_bird');
    expect(ids).not.toContain('night_owl');
  });

  it('06:30 local is Early Bird, 23:15 local is Night Owl', async () => {
    const token = await newUser('local@example.com');
    await request(app).post('/api/sessions').set('Authorization', `Bearer ${token}`)
      .send({ sessionDate: '2026-12-22T14:30:00Z', utcOffsetMinutes: -480, sessionLength: 5 }); // 06:30 PST
    await request(app).post('/api/sessions').set('Authorization', `Bearer ${token}`)
      .send({ sessionDate: '2026-12-22T20:15:00Z', utcOffsetMinutes: 180, sessionLength: 5 });  // 23:15 Moscow
    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    const ids = me.body.achievements.map(a => a.id);
    expect(ids).toContain('early_bird');
    expect(ids).toContain('night_owl');
  });

  it('without the offset (date-only entry) the time badges are not guessed', () => {
    expect(localHour({ sessionDate: '2026-12-22T03:00:00Z' })).toBeNull();
    expect(localHour({ sessionDate: '2026-12-22T03:00:00Z', utcOffsetMinutes: 'x' })).toBeNull();
    expect(localHour({ sessionDate: '2026-12-22T03:00:00Z', utcOffsetMinutes: 0 })).toBe(3);
  });

  it('streak days follow the local calendar', () => {
    // 17:00 PST on Dec 21 is already Dec 22 in UTC — locally it is still the 21st.
    expect(localDay('2026-12-22T01:00:00Z', -480)).toBe('2026-12-21');
    expect(calcStreak(['2026-12-22', '2026-12-21', '2026-12-20'], '2026-12-22')).toBe(3);
    expect(calcStreak(['2026-12-21', '2026-12-20'], '2026-12-22')).toBe(0);
    expect(calcStreak(['2026-12-22', '2026-12-20'], '2026-12-22')).toBe(1);
  });
});

describe('coach allowance', () => {
  it('a failed call gives the attempt back; a good one uses it', async () => {
    const token = await newUser('coach@example.com');
    const auth = { Authorization: `Bearer ${token}` };
    const busy = Object.assign(new Error('busy'), { response: { status: 503, data: {} } });
    const spy = jest.spyOn(axios, 'post').mockRejectedValue(busy);

    const failed = await request(app).post('/api/coach/message').set(auth).send({ message: 'hi', language: 'en' });
    expect(failed.status).toBe(502);
    await new Promise(r => setTimeout(r, 50)); // refund runs after the response is sent
    let status = await request(app).get('/api/coach/status').set(auth);
    expect(status.body.used).toBe(0);

    spy.mockResolvedValue({ data: { candidates: [{ content: { parts: [{ text: 'Box breathing.' }] } }] } });
    const ok = await request(app).post('/api/coach/message').set(auth).send({ message: 'hi', language: 'en' });
    expect(ok.status).toBe(200);
    status = await request(app).get('/api/coach/status').set(auth);
    expect(status.body.used).toBe(1);
    spy.mockRestore();
  });
});
