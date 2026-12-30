// Streaks and challenge days follow the user's own calendar, and a streak stays alive
// until the end of the day after the last session (the UI says "keep your streak alive").
const request = require('supertest');
const { setupTestApp, teardown, registerUser } = require('./helpers');

let app, mongod, Session, UserChallenge;

beforeAll(async () => {
  ({ app, mongod } = await setupTestApp());
  Session = require('../models/Session');
  UserChallenge = require('../models/UserChallenge');
  await request(app).get('/api/challenges');  // the app connects to Mongo on its first request
  await require('../models/Challenge').seedAll();
});

afterAll(() => teardown(mongod));

const MIN = 60000;
const DAY = 86400000;

// An offset at which it is about noon for the user right now, so tests never straddle midnight.
const now = new Date();
let noonOffset = 12 * 60 - (now.getUTCHours() * 60 + now.getUTCMinutes());
if (noonOffset < -720) noonOffset += 1440;

// The moment that is `hour` o'clock on the user's clock, `daysAgo` days back.
function localTime(daysAgo, hour, offset = noonOffset) {
  const local = new Date(Date.now() + offset * MIN);
  local.setUTCHours(hour, 0, 0, 0);
  return new Date(local.getTime() - offset * MIN - daysAgo * DAY);
}

async function newUser(email, name = 'Tester') {
  const { body } = await registerUser(request, app, { email, name });
  return { token: body.token, id: body.user.id, auth: { Authorization: `Bearer ${body.token}` } };
}

const board = async (user, type) =>
  (await request(app).get(`/api/leaderboard?type=${type}`).set(user.auth)).body;

describe('leaderboard streaks', () => {
  it('a streak that ends yesterday is still alive', async () => {
    const u = await newUser('yesterday@breathe.dev', 'Yesterday');
    for (const d of [1, 2, 3]) {
      await Session.create({ userId: u.id, sessionDate: localTime(d, 12), sessionLength: 5, utcOffsetMinutes: noonOffset });
    }
    expect((await board(u, 'streak')).find(r => r.displayName === 'Yesterday')?.streak).toBe(3);
  });

  it('a streak that ended two days ago is over', async () => {
    const u = await newUser('over@breathe.dev', 'Over');
    for (const d of [2, 3, 4]) {
      await Session.create({ userId: u.id, sessionDate: localTime(d, 12), sessionLength: 5, utcOffsetMinutes: noonOffset });
    }
    expect((await board(u, 'streak')).find(r => r.displayName === 'Over')).toBeUndefined();
  });

  it('days are counted on the user clock, not in UTC', async () => {
    // 00:00 and 23:00 of one local day fall on two UTC dates for any offset but zero.
    const u = await newUser('oneday@breathe.dev', 'One Day');
    const offset = noonOffset === 0 ? 60 : noonOffset;
    for (const h of [0, 23]) {
      await Session.create({ userId: u.id, sessionDate: localTime(1, h, offset), sessionLength: 5, utcOffsetMinutes: offset });
    }
    expect((await board(u, 'streak')).find(r => r.displayName === 'One Day')?.streak).toBe(1);
  });
});

describe('leaderboard names', () => {
  it.each(['time', 'weekly', 'streak'])('%s: an empty display name falls back to the account name', async (type) => {
    const u = await newUser(`blank-${type}@breathe.dev`, `Blank ${type}`);
    await request(app).post('/api/sessions').set(u.auth)
      .send({ sessionDate: new Date().toISOString(), utcOffsetMinutes: 0, sessionLength: 5 });
    await request(app).patch('/api/auth/me').set(u.auth).send({ nickname: '' });
    expect((await board(u, type)).map(r => r.displayName)).toContain(`Blank ${type}`);
  });
});

describe('challenge days', () => {
  const join = async (u, slug = 'box-7') => (await request(app).post(`/api/challenges/${slug}/join`).set(u.auth)).body._id;
  const days = async (id) => (await UserChallenge.findById(id).lean()).completedDays.length;
  // The session route ticks the challenge after it has answered.
  const settle = () => new Promise(r => setTimeout(r, 300));

  it('last night does not block a check-in this morning', async () => {
    const u = await newUser('evening@breathe.dev');
    const id = await join(u);
    await UserChallenge.updateOne({ _id: id }, { $set: { completedDays: [localTime(1, 23)] } });
    const res = await request(app).post(`/api/challenges/${id}/checkin`).set(u.auth).send({ utcOffsetMinutes: noonOffset });
    expect(res.status).toBe(200);
    expect(await days(id)).toBe(2);
  });

  it('the same local day cannot be checked in twice', async () => {
    const u = await newUser('twice@breathe.dev');
    const id = await join(u);
    await UserChallenge.updateOne({ _id: id }, { $set: { completedDays: [localTime(0, 0)] } });
    const res = await request(app).post(`/api/challenges/${id}/checkin`).set(u.auth).send({ utcOffsetMinutes: noonOffset });
    expect(res.status).toBe(409);
  });

  it('a check-in without the offset still works (older app versions)', async () => {
    const u = await newUser('oldapp@breathe.dev');
    const id = await join(u);
    expect((await request(app).post(`/api/challenges/${id}/checkin`).set(u.auth)).status).toBe(200);
  });

  it('a session today ticks the day, a back-dated one does not', async () => {
    const u = await newUser('backdated@breathe.dev');
    const id = await join(u);
    const save = (date) => request(app).post('/api/sessions').set(u.auth)
      .send({ sessionDate: date.toISOString(), utcOffsetMinutes: noonOffset, sessionLength: 10 });

    await save(localTime(200, 12));
    await settle();
    expect(await days(id)).toBe(0);

    await save(new Date());
    await settle();
    expect(await days(id)).toBe(1);
  });
});

describe('skipped ratings', () => {
  it.each([[false, false], [true, true], [undefined, null], ['no', null]])('feedbackSubmitted %p is stored as %p', async (sent, stored) => {
    const u = await newUser(`rating-${sent}@breathe.dev`);
    const res = await request(app).post('/api/sessions').set(u.auth)
      .send({ sessionDate: new Date().toISOString(), sessionLength: 5, feedbackSubmitted: sent });
    expect(res.status).toBe(201);
    const [saved] = (await request(app).get('/api/sessions').set(u.auth)).body;
    expect(saved.feedbackSubmitted).toBe(stored);
  });
});

describe('session choice', () => {
  it('only the owner can change it', async () => {
    const post = jest.spyOn(require('axios'), 'post').mockResolvedValue({ data: {} }); // no calls to the ML service
    const owner = await newUser('choice-owner@breathe.dev');
    const other = await newUser('choice-other@breathe.dev');
    const { _id } = await Session.create({ userId: owner.id, sessionDate: new Date(), sessionLength: 5, notes: 'private' });
    const choose = (user, id) => request(app).patch(`/api/sessions/${id}/choice`).set(user.auth).send({ userChoice: 'sleep', rating: 5 });

    const denied = await choose(other, _id);
    expect(denied.status).toBe(404);
    expect(JSON.stringify(denied.body)).not.toContain('private');
    expect((await Session.findById(_id).lean()).userChoice).not.toBe('sleep');
    expect(post).not.toHaveBeenCalled();

    const ok = await choose(owner, _id);
    expect(ok.status).toBe(200);
    expect(ok.body.userChoice).toBe('sleep');
    expect((await choose(owner, '000000000000000000000000')).status).toBe(404);
    post.mockRestore();
  });
});
