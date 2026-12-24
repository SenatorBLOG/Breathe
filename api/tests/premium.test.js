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
