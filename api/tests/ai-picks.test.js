// Challenge picks and note analysis must survive the ways Gemini answers: in parts, busy (503), or off-list.
const request = require('supertest');
const axios = require('axios');
const { setupTestApp, teardown, registerUser } = require('./helpers');

let app, mongod, token, calls, nextReply;

beforeAll(async () => {
  process.env.GEMINI_API_KEY = 'test-key-not-real';
  ({ app, mongod } = await setupTestApp());
  const reg = await registerUser(request, app, { email: 'pick@example.com', name: 'Pick' });
  token = reg.body.token;
  // Note analysis is a Premium feature
  await require('../models/User').updateOne({ _id: reg.body.user.id }, { 'premium.active': true });
  calls = [];
  jest.spyOn(axios, 'post').mockImplementation(async (url, body, config) => {
    calls.push({ url, body, config });
    return { data: nextReply };
  });
});

afterAll(() => teardown(mongod));

const pick = () => request(app).get('/api/challenges/recommend').set('Authorization', `Bearer ${token}`);

describe('GET /api/challenges/recommend', () => {
  it('reads an answer Gemini split into parts, and sends the key in a header', async () => {
    nextReply = { candidates: [{ finishReason: 'STOP', content: { parts: [
      { thought: true, text: 'the user is stressed' },
      { text: '{ "slug": "anxiety-21", "reason": "You have been ' },
      { text: 'stressed lately." }' },
    ] } }] };
    const res = await pick();
    expect(res.status).toBe(200);
    expect(res.body.slug).toBe('anxiety-21');
    expect(res.body.reason).toBe('You have been stressed lately.');

    const { url, body, config: { headers } } = calls[calls.length - 1];
    expect(url).not.toContain('key=');
    expect(headers['x-goog-api-key']).toBe('test-key-not-real');
    const config = body.generationConfig;
    expect(config.responseMimeType).toBe('application/json');
    expect(config.thinkingConfig).toEqual({ thinkingBudget: 0 });
  });

  it('a slug Gemini made up falls back to box-7', async () => {
    nextReply = { candidates: [{ content: { parts: [{ text: '{"slug":"run-a-marathon","reason":"x"}' }] } }] };
    const res = await pick();
    expect(res.status).toBe(200);
    expect(res.body.slug).toBe('box-7');
    expect(res.body.reason).not.toBe('x');
  });

  it('asks for the reason in the app language, and falls back in it too', async () => {
    nextReply = { candidates: [{ content: { parts: [{ text: '{"slug":"sleep-7","reason":"Вам поможет."}' }] } }] };
    await request(app).get('/api/challenges/recommend?language=ru').set('Authorization', `Bearer ${token}`);
    expect(calls[calls.length - 1].body.contents[0].parts[0].text).toContain('на русском');

    nextReply = { candidates: [{ content: { parts: [{ text: 'not json' }] } }] };
    const res = await request(app).get('/api/challenges/recommend?language=es').set('Authorization', `Bearer ${token}`);
    expect(res.body.slug).toBe('box-7');
    expect(res.body.reason).toMatch(/respiración/);
  });

  it("doesn't suggest a challenge the user already took", async () => {
    await require('../models/Challenge').seedAll();
    const other = (await registerUser(request, app, { email: 'taken@example.com', name: 'Taken' })).body.token;
    const joined = await request(app).post('/api/challenges/box-7/join').set('Authorization', `Bearer ${other}`);
    expect(joined.status).toBe(201);

    nextReply = { candidates: [{ content: { parts: [{ text: '{"slug":"box-7","reason":"Again."}' }] } }] };
    const res = await request(app).get('/api/challenges/recommend').set('Authorization', `Bearer ${other}`);
    expect(calls[calls.length - 1].body.contents[0].parts[0].text).not.toContain('box-7');
    expect(res.body.slug).toBe('morning-7');
    expect(res.body.challenge.slug).toBe('morning-7');
  });

  it('note analysis writes its summary in the app language', async () => {
    const session = await request(app).post('/api/sessions').set('Authorization', `Bearer ${token}`)
      .send({ moodBefore: 3, moodAfter: 6, sessionLength: 5, notes: 'Racing thoughts before bed.' });
    const id = session.body._id ?? session.body.session?._id;
    nextReply = { candidates: [{ content: { parts: [
      { text: '{"sentiment":"neutral","score":0,"themes":["anxiety"],"intensity":5,' },
      { text: '"suggestedTechnique":"4-7-8","oneLineSummary":"Мысли мешают уснуть."}' },
    ] } }] };
    const res = await request(app).post(`/api/nlp/analyze/${id}`).set('Authorization', `Bearer ${token}`).send({ language: 'ru' });
    expect(res.status).toBe(200);
    expect(res.body.nlp.oneLineSummary).toBe('Мысли мешают уснуть.');
    const sent = calls[calls.length - 1];
    expect(sent.body.systemInstruction.parts[0].text).toContain('"oneLineSummary" in Russian');
    expect(sent.config.headers['x-goog-api-key']).toBe('test-key-not-real');
  });

  it('a brief "high demand" from Gemini is retried instead of giving the fallback', async () => {
    const busy = Object.assign(new Error('Request failed with status code 503'), { response: { status: 503 } });
    axios.post.mockRejectedValueOnce(busy);
    nextReply = { candidates: [{ content: { parts: [{ text: '{"slug":"sleep-7","reason":"Sleep better."}' }] } }] };
    const before = calls.length;
    const res = await pick();
    expect(res.body.slug).toBe('sleep-7');
    expect(calls.length - before).toBe(1); // the failed call is not recorded by mockRejectedValueOnce
  });
});
