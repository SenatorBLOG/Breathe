const request = require('supertest');
const { setupTestApp, teardown } = require('./helpers');

jest.mock('axios');
const axios = require('axios');

let app, mongod, service;

const REEL = {
  id: '1', media_type: 'VIDEO', caption: 'Box #boxbreathing', media_url: 'https://cdn/v.mp4',
  thumbnail_url: 'https://cdn/v.jpg', permalink: 'https://www.instagram.com/reel/AAA/', timestamp: '2027-01-01T00:00:00+0000',
};
const ALBUM = {
  id: '2', media_type: 'CAROUSEL_ALBUM', media_url: 'https://cdn/1.jpg', permalink: 'https://www.instagram.com/p/BBB/', timestamp: '2026-12-31T00:00:00+0000',
  children: { data: [{ media_type: 'IMAGE', media_url: 'https://cdn/1.jpg' }, { media_type: 'IMAGE', media_url: 'https://cdn/2.jpg' }] },
};
const ACCOUNTS = [{ id: '11', username: 'somebody.else' }, { id: '22', username: 'breatheonline.app' }];

// Answers like Meta: first the accounts the token covers, then the posts of one
function meta({ accounts = ACCOUNTS, posts = [] } = {}) {
  axios.get.mockImplementation(async (url) => ({
    data: { data: url.endsWith('/assigned_instagram_accounts') ? accounts : posts },
  }));
}
const mediaCalls = () => axios.get.mock.calls.filter(([url]) => url.endsWith('/media'));

beforeAll(async () => {
  ({ app, mongod } = await setupTestApp());
  service = require('../services/instagram');
  await request(app).get('/api/ping');
});
beforeEach(() => {
  axios.get.mockReset();
  service.resetCache();
  delete process.env.INSTAGRAM_TOKEN;
  jest.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());
afterAll(() => teardown(mongod));

describe('GET /api/instagram', () => {
  it('is empty and calls nobody while the account is not connected', async () => {
    const res = await request(app).get('/api/instagram');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ items: [] });
    expect(axios.get).not.toHaveBeenCalled();
  });

  it('returns reels and carousels, asks Instagram once, and never leaks the token', async () => {
    process.env.INSTAGRAM_TOKEN = 'secret-token';
    meta({ posts: [REEL, ALBUM] });
    const res = await request(app).get('/api/instagram');
    await request(app).get('/api/instagram');
    expect(mediaCalls()).toHaveLength(1);
    expect(mediaCalls()[0][0]).toBe('https://graph.facebook.com/v27.0/22/media');
    expect(res.body.items.map((i) => [i.kind, i.slides.length])).toEqual([['reel', 1], ['carousel', 2]]);
    expect(res.body.items[0].slides[0]).toEqual({ image: 'https://cdn/v.jpg', video: 'https://cdn/v.mp4' });
    expect(res.text).not.toContain('secret-token');
  });

  it('keeps the cover of a reel whose video Instagram withholds', () => {
    const { media_url, ...noVideo } = REEL;
    expect(service.normalize(noVideo).slides).toEqual([{ image: 'https://cdn/v.jpg', video: null }]);
  });

  it('answers with an empty feed when Instagram fails, without logging the token', async () => {
    process.env.INSTAGRAM_TOKEN = 'secret-token';
    axios.get.mockRejectedValue(Object.assign(new Error('GET ?access_token=secret-token'), { response: { status: 400 } }));
    const res = await request(app).get('/api/instagram');
    expect(res.status).toBe(200);
    expect(res.body.items).toEqual([]);
    expect(JSON.stringify(console.error.mock.calls)).not.toContain('secret-token');
  });

  it('shows nothing when the token covers only other accounts', async () => {
    process.env.INSTAGRAM_TOKEN = 'secret-token';
    meta({ accounts: [ACCOUNTS[0]], posts: [REEL] });
    const res = await request(app).get('/api/instagram');
    expect(res.body.items).toEqual([]);
    expect(mediaCalls()).toHaveLength(0);
    expect(JSON.stringify(console.error.mock.calls)).toContain('no access to breatheonline.app');
  });
});
