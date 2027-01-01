// services/instagram.js
//
// Reads the latest posts of the Breathe account through the official Instagram
// API. Without INSTAGRAM_TOKEN it returns an empty feed and the site shows the
// posts bundled with it.
const crypto = require('crypto');
const axios  = require('axios');
const InstagramToken = require('../models/InstagramToken');

const API         = 'https://graph.instagram.com';
const FIELDS      = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,children{media_type,media_url,thumbnail_url}';
const LIMIT       = 9;
const CACHE_MS    = 30 * 60 * 1000;
const RETRY_MS    = 5 * 60 * 1000;
const REFRESH_MS  = 7 * 24 * 60 * 60 * 1000;
const TIMEOUT_MS  = 8000;

let cache    = { items: [], until: 0 };
let inFlight = null;

const hash = (s) => crypto.createHash('sha256').update(s).digest('hex');
// The token travels in the URL, so only the status is ever logged.
const reason = (err) => err.response?.status || err.code || 'unknown error';

async function currentToken() {
  const fromEnv = process.env.INSTAGRAM_TOKEN;
  if (!fromEnv) return null;

  const seed = hash(fromEnv);
  let doc = await InstagramToken.findById('main');
  if (!doc || doc.seed !== seed) {
    doc = await InstagramToken.findByIdAndUpdate(
      'main',
      { token: fromEnv, seed, refreshedAt: new Date() },
      { upsert: true, returnDocument: 'after' },
    );
  }
  if (Date.now() - doc.refreshedAt.getTime() < REFRESH_MS) return doc.token;

  try {
    const { data } = await axios.get(`${API}/refresh_access_token`, {
      params: { grant_type: 'ig_refresh_token', access_token: doc.token },
      timeout: TIMEOUT_MS,
    });
    if (data?.access_token) {
      doc.token = data.access_token;
      doc.refreshedAt = new Date();
      await doc.save();
    }
  } catch (err) {
    console.error('Instagram token refresh failed:', reason(err));
  }
  return doc.token;
}

// Instagram leaves media_url out for reels with licensed music, so a video
// without it still has its cover.
function toSlide(m) {
  const video = m.media_type === 'VIDEO';
  const image = video ? m.thumbnail_url : m.media_url;
  if (!image && !m.media_url) return null;
  return { image: image || null, video: (video && m.media_url) || null };
}

function normalize(m) {
  const album  = m.media_type === 'CAROUSEL_ALBUM';
  const source = album ? m.children?.data || [] : [m];
  let slides = source.map(toSlide).filter(Boolean);
  if (!slides.length) slides = [toSlide({ ...m, media_type: 'IMAGE' })].filter(Boolean);
  if (!slides.length || !m.permalink) return null;
  return {
    id: m.id,
    kind: album ? 'carousel' : m.media_type === 'VIDEO' ? 'reel' : 'photo',
    caption: m.caption || '',
    permalink: m.permalink,
    publishedAt: m.timestamp,
    slides,
  };
}

async function load() {
  const token = await currentToken();
  if (!token) return { items: [], until: Date.now() + RETRY_MS };
  const { data } = await axios.get(`${API}/me/media`, {
    params: { fields: FIELDS, limit: LIMIT, access_token: token },
    timeout: TIMEOUT_MS,
  });
  return { items: (data?.data || []).map(normalize).filter(Boolean), until: Date.now() + CACHE_MS };
}

async function getFeed() {
  if (Date.now() < cache.until) return cache.items;
  inFlight ??= load()
    .catch((err) => {
      console.error('Instagram feed failed:', reason(err));
      return { items: cache.items, until: Date.now() + RETRY_MS };
    })
    .then((next) => { cache = next; })
    .finally(() => { inFlight = null; });
  await inFlight;
  return cache.items;
}

function resetCache() { cache = { items: [], until: 0 }; }

module.exports = { getFeed, normalize, resetCache };
