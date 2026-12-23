// Fitbit / Google Fit sync: a dead token must show up as "connect again", not as a silent no-op.
const request = require('supertest');
const { setupTestApp, teardown, registerUser } = require('./helpers');

let app, mongod, token, userId, Integration;
const realFetch = global.fetch;

beforeAll(async () => {
  ({ app, mongod } = await setupTestApp());
  Integration = require('../models/Integration');
  const res = await registerUser(request, app, { email: 'sync@example.com', name: 'Sync' });
  token = res.body.token;
  userId = (await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`)).body._id;
});

afterAll(async () => { global.fetch = realFetch; await teardown(mongod); });

const json = (status, body) => ({ ok: status < 400, status, json: async () => body });
const sync = () => request(app).post('/api/integrations/sync').set('Authorization', `Bearer ${token}`);
const status = async (provider) =>
  (await request(app).get('/api/integrations/status').set('Authorization', `Bearer ${token}`)).body.find(i => i.provider === provider);

describe('POST /api/integrations/sync', () => {
  it('a revoked Fitbit token is reported as needing a new sign-in', async () => {
    await Integration.create({ userId, provider: 'fitbit', accessToken: 'old', refreshToken: 'dead', expiresAt: new Date(Date.now() - 1000) });
    global.fetch = jest.fn(async (url) =>
      String(url).includes('oauth2/token')
        ? json(401, { errors: [{ message: 'Refresh token invalid' }] })
        : json(200, {}));
    const res = await sync();
    expect(res.status).toBe(200);
    expect(res.body.data.fitbit).toEqual({ error: 'Refresh token invalid', needsReconnect: true });
    expect((await status('fitbit')).needsReconnect).toBe(true);
  });

  it('a token that dies before its expiry is refreshed once and the sync goes through', async () => {
    await Integration.deleteMany({ userId });
    await Integration.create({ userId, provider: 'fitbit', accessToken: 'stale', refreshToken: 'good', expiresAt: new Date(Date.now() + 3600e3), needsReconnect: true });
    global.fetch = jest.fn(async (url, init) => {
      if (String(url).includes('oauth2/token')) return json(200, { access_token: 'fresh', refresh_token: 'good2', expires_in: 28800 });
      if (init.headers.Authorization === 'Bearer stale') return json(401, { errors: [{ message: 'Access token expired' }] });
      if (String(url).includes('/sleep/')) return json(200, { sleep: [{ dateOfSleep: '2026-12-22', duration: 8 * 3600e3, efficiency: 90 }] });
      return json(200, {});
    });
    const res = await sync();
    expect(res.body.data.fitbit.error).toBeUndefined();
    expect(res.body.data.fitbit.sleep[0]).toMatchObject({ date: '2026-12-22', duration: 480 });
    const st = await status('fitbit');
    expect(st.needsReconnect).toBe(false);
    expect(st.lastSyncAt).toBeTruthy();
    expect((await Integration.findOne({ userId, provider: 'fitbit' })).refreshToken).toBe('good2');
  });

  it('Health Connect data pushed by the phone is left alone', async () => {
    await Integration.deleteMany({ userId });
    await Integration.create({ userId, provider: 'health_connect', accessToken: 'n/a' });
    global.fetch = jest.fn();
    const res = await sync();
    expect(res.status).toBe(200);
    expect(global.fetch).not.toHaveBeenCalled();
  });
});
