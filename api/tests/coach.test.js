// The coach must call a real Gemini method; a URL without ":generateContent" answers 404 for every request.
const request = require('supertest');
const axios = require('axios');
const { setupTestApp, teardown } = require('./helpers');

let app, mongod, calls, premiumAuth;

beforeAll(async () => {
  process.env.GEMINI_API_KEY = 'test-key-not-real';
  ({ app, mongod } = await setupTestApp());
  // Sleep stories are a Premium feature
  const reg = await request(app).post('/api/auth/register').send({ email: 'stories@example.com', password: 'password123', name: 'S' });
  await require('../models/User').updateOne({ _id: reg.body.user.id }, { 'premium.active': true });
  premiumAuth = { Authorization: `Bearer ${reg.body.token}` };
  calls = [];
  jest.spyOn(axios, 'post').mockImplementation(async (url, body, config) => {
    calls.push({ url, body, config });
    return { data: { candidates: [{ content: { parts: [{ text: 'Try box breathing for two minutes.' }] } }] } };
  });
});

afterAll(() => teardown(mongod));

describe('coach → Gemini', () => {
  it('calls generateContent of a current model, with the key in a header', async () => {
    const res = await request(app).post('/api/coach/message').send({ message: 'I feel tense', language: 'en' });
    expect(res.status).toBe(200);
    const { url, config } = calls[calls.length - 1];
    expect(url).toMatch(/^https:\/\/generativelanguage\.googleapis\.com\/v1beta\/models\/[\w.-]+:generateContent$/);
    expect(url).not.toContain('2.5-flash-lite');
    expect(url).not.toContain('key=');
    expect(config.headers['x-goog-api-key']).toBe('test-key-not-real');
  });

  it('sleep stories use the same address', async () => {
    const res = await request(app).post('/api/coach/sleep-story').set(premiumAuth).send({ theme: 'a quiet forest', duration: 'short', language: 'ru' });
    expect(res.status).toBe(200);
    expect(calls[calls.length - 1].url).toMatch(/:generateContent$/);
  });

  it('a story Gemini splits into several parts arrives whole', async () => {
    axios.post.mockImplementationOnce(async () => ({
      data: { candidates: [{ finishReason: 'STOP', content: { parts: [
        { text: 'The waves are slow.\n\nП' }, { text: 'Perfectly still, you drift.' }, { thought: true, text: 'planning' },
      ] } }] },
    }));
    const res = await request(app).post('/api/coach/sleep-story').set(premiumAuth).send({ theme: 'the sea', duration: 'short', language: 'en' });
    expect(res.status).toBe(200);
    expect(res.body.story).toBe('The waves are slow.\n\nПPerfectly still, you drift.');
  });

  it('a moment of "high demand" from Gemini is retried, not shown to the user', async () => {
    const busy = Object.assign(new Error('busy'), { response: { status: 503, data: { error: { message: 'high demand' } } } });
    const before = calls.length;
    axios.post.mockImplementationOnce(async () => { calls.push({}); throw busy; });
    const res = await request(app).post('/api/coach/message').send({ message: 'I feel tense', language: 'en' });
    expect(res.status).toBe(200);
    expect(res.body.reply).toBe('Try box breathing for two minutes.');
    expect(calls.length - before).toBe(2);
  });

  it('gives up with a plain error when Gemini stays busy', async () => {
    const busy = Object.assign(new Error('busy'), { response: { status: 503, data: {} } });
    axios.post.mockRejectedValueOnce(busy).mockRejectedValueOnce(busy).mockRejectedValueOnce(busy);
    const res = await request(app).post('/api/coach/sleep-story').set(premiumAuth).send({ theme: 'the sea', duration: 'short', language: 'en' });
    expect(res.status).toBe(502);
    expect(res.body.error).toBe('Story generation failed. Please try again.');
  });
});
