// The coach must call a real Gemini method; a URL without ":generateContent" answers 404 for every request.
const request = require('supertest');
const axios = require('axios');
const { setupTestApp, teardown } = require('./helpers');

let app, mongod, calls;

beforeAll(async () => {
  process.env.GEMINI_API_KEY = 'test-key-not-real';
  ({ app, mongod } = await setupTestApp());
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
    const res = await request(app).post('/api/coach/sleep-story').send({ theme: 'a quiet forest', duration: 'short', language: 'ru' });
    expect(res.status).toBe(200);
    expect(calls[calls.length - 1].url).toMatch(/:generateContent$/);
  });
});
