const request = require('supertest');
const { setupTestApp, teardown } = require('./helpers');

let app, mongod;

beforeAll(async () => {
  ({ app, mongod } = await setupTestApp());
  await request(app).get('/api/ping'); // the first request opens the database
  const Subscriber = require('../models/NewsletterSubscriber');
  await Subscriber.create({ email: 'reader@example.com', active: true, unsubToken: 'token' });
});
beforeEach(() => {
  delete process.env.CRON_SECRET;
  jest.spyOn(global, 'fetch').mockResolvedValue({ ok: true, json: async () => ({ id: 'mail' }) });
});
afterEach(() => jest.restoreAllMocks());
afterAll(() => teardown(mongod));

const sendWeekly = (secret) => {
  const req = request(app).post('/api/newsletter/send-weekly');
  return secret ? req.set('x-cron-secret', secret) : req;
};

describe('POST /api/newsletter/send-weekly', () => {
  it('mails nobody while no secret is set on the server', async () => {
    expect((await sendWeekly()).status).toBe(401);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('refuses a wrong secret and accepts the right one', async () => {
    process.env.CRON_SECRET = 'cron-test-secret';
    expect((await sendWeekly('wrong')).status).toBe(401);
    expect(global.fetch).not.toHaveBeenCalled();
    const res = await sendWeekly('cron-test-secret');
    expect(res.body).toEqual({ sent: 1, failed: 0, total: 1 });
  });
});
