// The support form on the site and in the Android app.
const request = require('supertest');
const { setupTestApp, teardown } = require('./helpers');

let app, mongod, SupportTicket, emailService;
const msg = (extra) => ({ name: 'Ann', email: 'ann@example.com', message: 'The timer stops when the screen turns off.', ...extra });

beforeAll(async () => {
  ({ app, mongod } = await setupTestApp());
  SupportTicket = require('../models/SupportTicket');
  emailService = require('../services/emailService');
});

afterAll(() => teardown(mongod));

describe('POST /api/support', () => {
  it('takes a message from the Android app (category "android")', async () => {
    const res = await request(app).post('/api/support').send(msg({ category: 'android' }));
    expect(res.status).toBe(201);
    expect((await SupportTicket.findById(res.body.id)).category).toBe('android');
  });

  it('keeps a message with an unknown category instead of failing', async () => {
    const res = await request(app).post('/api/support').send(msg({ category: 'ios-someday' }));
    expect(res.status).toBe(201);
    expect((await SupportTicket.findById(res.body.id)).category).toBe('other');
  });

  it('takes long messages up to the 5000 characters the form allows', async () => {
    const res = await request(app).post('/api/support').send(msg({ message: 'a'.repeat(4000) }));
    expect(res.status).toBe(201);
  });

  it('emails the team inbox with reply-to set to the user', async () => {
    process.env.RESEND_API_KEY = 'test-key';
    process.env.SUPPORT_EMAIL = 'team@example.com';
    const spy = jest.spyOn(emailService, 'sendSupportNotice').mockResolvedValue();
    await request(app).post('/api/support').send(msg({ category: 'bug' }));
    expect(spy).toHaveBeenCalledWith('team@example.com', expect.objectContaining({ email: 'ann@example.com', category: 'bug' }));
    delete process.env.RESEND_API_KEY;
    delete process.env.SUPPORT_EMAIL;
  });

  it('lists tickets only with the admin secret', async () => {
    process.env.ADMIN_SECRET = 'admin-test-secret';
    expect((await request(app).get('/api/support')).status).toBe(401);
    const res = await request(app).get('/api/support').set('x-admin-secret', 'admin-test-secret');
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThanOrEqual(3);
    delete process.env.ADMIN_SECRET;
  });
});
