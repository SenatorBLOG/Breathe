// Test accounts (example.com) never show on the public leaderboard.
const request = require('supertest');
const { setupTestApp, teardown, registerUser } = require('./helpers');

let app, mongod, real, qa;

beforeAll(async () => {
  ({ app, mongod } = await setupTestApp());
  real = (await registerUser(request, app, { email: 'person@breathe.dev', name: 'Person' })).body.token;
  qa   = (await registerUser(request, app, { email: 'breathe-qa@example.com', name: 'QA Tester' })).body.token;
  const now = new Date().toISOString();
  await request(app).post('/api/sessions').set('Authorization', `Bearer ${real}`).send({ sessionDate: now, sessionLength: 5 });
  await request(app).post('/api/sessions').set('Authorization', `Bearer ${qa}`).send({ sessionDate: now, sessionLength: 50 });
});

afterAll(() => teardown(mongod));

const names = async (type) =>
  (await request(app).get(`/api/leaderboard?type=${type}`).set('Authorization', `Bearer ${real}`)).body.map(r => r.displayName);

describe('GET /api/leaderboard', () => {
  it.each(['time', 'weekly', 'streak'])('%s: the QA account is left out, real people stay', async (type) => {
    const list = await names(type);
    expect(list).toContain('Person');
    expect(list).not.toContain('QA Tester');
  });
});
