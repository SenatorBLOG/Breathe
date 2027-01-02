// services/instagram.js
//
// Reads the latest posts of the Breathe account through the official Instagram
// API (Meta "Unified login": a system-user token that does not expire). Without
// INSTAGRAM_TOKEN it returns an empty feed and the site shows the posts bundled
// with it.
const axios = require('axios');

const API        = 'https://graph.facebook.com/v27.0';
const USERNAME   = 'breatheonline.app';
const FIELDS     = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,children{media_type,media_url,thumbnail_url}';
const LIMIT      = 9;
const CACHE_MS   = 30 * 60 * 1000;
const RETRY_MS   = 5 * 60 * 1000;
const TIMEOUT_MS = 8000;

let cache    = { items: [], until: 0 };
let account  = { token: null, id: null };
let inFlight = null;

// The token travels in the URL, so only Meta's status and error code are ever logged.
const reason = (err) => {
  const code = err.response?.data?.error?.code;
  return `${err.response?.status || err.code || err.reason || 'unknown error'}${code ? ` (Meta code ${code})` : ''}`;
};

// A token can cover several accounts; only the Breathe one may reach the site.
async function accountId(token) {
  if (account.token === token) return account.id;
  const { data } = await axios.get(`${API}/me/assigned_instagram_accounts`, {
    params: { fields: 'id,username', access_token: token },
    timeout: TIMEOUT_MS,
  });
  const own = (data?.data || []).find((a) => a.username === USERNAME);
  if (!own) throw Object.assign(new Error('account not found'), { reason: `the token gives no access to ${USERNAME}` });
  account = { token, id: own.id };
  return own.id;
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
  const token = process.env.INSTAGRAM_TOKEN;
  if (!token) return { items: [], until: Date.now() + RETRY_MS };
  const id = await accountId(token);
  const { data } = await axios.get(`${API}/${id}/media`, {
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

function resetCache() {
  cache = { items: [], until: 0 };
  account = { token: null, id: null };
}

module.exports = { getFeed, normalize, resetCache };
