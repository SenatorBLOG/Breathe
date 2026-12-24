// The app sends a Google Play purchase token; the server asks Google and turns Premium on.
const request = require('supertest');
const { setupTestApp, teardown } = require('./helpers');

let app, mongod, googlePlay;

async function signUp(email) {
  const res = await request(app).post('/api/auth/register').send({ email, password: 'password123', name: 'B' });
  return { Authorization: `Bearer ${res.body.token}` };
}
const verify = (auth, purchaseToken, productId = 'premium_lifetime') =>
  request(app).post('/api/billing/google-play/verify').set(auth).send({ productId, purchaseToken });
const me = async (auth) => (await request(app).get('/api/auth/me').set(auth)).body;
const purchase = (state, ack = 0) => ({ purchaseState: state, acknowledgementState: ack, orderId: 'GPA.3312-0000' });

beforeAll(async () => {
  ({ app, mongod } = await setupTestApp());
  googlePlay = require('../services/googlePlay');
});

afterEach(() => jest.restoreAllMocks());
afterAll(() => teardown(mongod));

describe('POST /api/billing/google-play/verify', () => {
  it('a real purchase turns Premium on and is acknowledged once', async () => {
    const auth = await signUp('buyer@example.com');
    jest.spyOn(googlePlay, 'getProductPurchase').mockResolvedValue(purchase(0, 0));
    const ack = jest.spyOn(googlePlay, 'acknowledge').mockResolvedValue();
    const res = await verify(auth, 'tok-buyer');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ premium: true });
    expect(ack).toHaveBeenCalledTimes(1);
    expect(ack).toHaveBeenCalledWith('premium_lifetime', 'tok-buyer');
    expect((await me(auth)).premium).toBe(true);
  });

  it('sending the same purchase again is fine and does not acknowledge twice', async () => {
    const auth = { Authorization: (await request(app).post('/api/auth/login').send({ email: 'buyer@example.com', password: 'password123' })).body.token };
    jest.spyOn(googlePlay, 'getProductPurchase').mockResolvedValue(purchase(0, 1));
    const ack = jest.spyOn(googlePlay, 'acknowledge').mockResolvedValue();
    const res = await verify({ Authorization: `Bearer ${auth.Authorization}` }, 'tok-buyer');
    expect(res.body).toEqual({ premium: true });
    expect(ack).not.toHaveBeenCalled();
  });

  it('a refunded purchase turns Premium off', async () => {
    const login = await request(app).post('/api/auth/login').send({ email: 'buyer@example.com', password: 'password123' });
    const auth = { Authorization: `Bearer ${login.body.token}` };
    jest.spyOn(googlePlay, 'getProductPurchase').mockResolvedValue(purchase(1, 1));
    const res = await verify(auth, 'tok-buyer');
    expect(res.body).toEqual({ premium: false });
    expect((await me(auth)).premium).toBe(false);
  });

  it('a pending payment is not Premium yet', async () => {
    const auth = await signUp('pending@example.com');
    jest.spyOn(googlePlay, 'getProductPurchase').mockResolvedValue(purchase(2));
    const res = await verify(auth, 'tok-pending');
    expect(res.body).toEqual({ premium: false, pending: true });
    expect((await me(auth)).premium).toBe(false);
  });

  it('a purchase that belongs to another account is refused', async () => {
    const owner = await signUp('owner@example.com');
    const thief = await signUp('other@example.com');
    jest.spyOn(googlePlay, 'getProductPurchase').mockResolvedValue(purchase(0, 1));
    jest.spyOn(googlePlay, 'acknowledge').mockResolvedValue();
    expect((await verify(owner, 'tok-shared')).body.premium).toBe(true);
    const res = await verify(thief, 'tok-shared');
    expect(res.status).toBe(409);
    expect(res.body.error).toBe('purchase_owned_by_other_account');
    expect((await me(thief)).premium).toBe(false);
  });

  it('an unknown product is refused without asking Google', async () => {
    const auth = await signUp('unknown@example.com');
    const get = jest.spyOn(googlePlay, 'getProductPurchase');
    const res = await verify(auth, 'tok-x', 'coins_100');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('unknown_product');
    expect(get).not.toHaveBeenCalled();
  });

  it('when Google cannot be reached the app is told to try later', async () => {
    const auth = await signUp('later@example.com');
    jest.spyOn(googlePlay, 'getProductPurchase').mockRejectedValue(Object.assign(new Error('no key'), { code: 'billing_unavailable' }));
    const res = await verify(auth, 'tok-later');
    expect(res.status).toBe(503);
    expect(res.body.error).toBe('billing_unavailable');
  });

  it('needs sign-in', async () => {
    const res = await request(app).post('/api/billing/google-play/verify').send({ productId: 'premium_lifetime', purchaseToken: 't' });
    expect(res.status).toBe(401);
  });
});

describe('googlePlay service', () => {
  it('without GOOGLE_PLAY_SA_JSON it fails with billing_unavailable, not a crash', async () => {
    delete process.env.GOOGLE_PLAY_SA_JSON;
    await expect(googlePlay.getProductPurchase('premium_lifetime', 't')).rejects.toMatchObject({ code: 'billing_unavailable' });
  });
});
