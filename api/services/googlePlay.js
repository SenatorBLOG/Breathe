// Google Play Developer API: look up and acknowledge one-time purchases.
// Credentials: GOOGLE_PLAY_SA_JSON = the service account's JSON key on one line.
const { JWT } = require('google-auth-library');

const PACKAGE = 'com.breatheonline.breathe';
const BASE = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PACKAGE}/purchases/products`;

function unavailable(message, cause) {
  return Object.assign(new Error(message), { code: 'billing_unavailable', cause });
}

let client = null;
let clientKey = null;
function getClient() {
  const raw = process.env.GOOGLE_PLAY_SA_JSON;
  if (!raw) throw unavailable('GOOGLE_PLAY_SA_JSON is not set');
  if (client && clientKey === raw) return client;
  let sa;
  try { sa = JSON.parse(raw); } catch (e) { throw unavailable('GOOGLE_PLAY_SA_JSON is not valid JSON', e); }
  client = new JWT({ email: sa.client_email, key: sa.private_key, scopes: ['https://www.googleapis.com/auth/androidpublisher'] });
  clientKey = raw;
  return client;
}

const url = (productId, token) => `${BASE}/${encodeURIComponent(productId)}/tokens/${encodeURIComponent(token)}`;

/** → { purchaseState: 0 purchased | 1 cancelled/refunded | 2 pending, acknowledgementState, orderId } */
async function getProductPurchase(productId, token) {
  const c = getClient();
  try {
    const { data } = await c.request({ url: url(productId, token), method: 'GET' });
    return { purchaseState: data.purchaseState, acknowledgementState: data.acknowledgementState, orderId: data.orderId };
  } catch (e) {
    // Google answers 400/404 for a token it doesn't know: treat as not a purchase
    const status = e.response?.status;
    if (status === 400 || status === 404 || status === 410) return { purchaseState: 1, acknowledgementState: 0, orderId: null };
    throw unavailable(`Google Play lookup failed (${status ?? e.message})`, e);
  }
}

async function acknowledge(productId, token) {
  const c = getClient();
  try {
    await c.request({ url: `${url(productId, token)}:acknowledge`, method: 'POST', data: {} });
  } catch (e) {
    throw unavailable(`Google Play acknowledge failed (${e.response?.status ?? e.message})`, e);
  }
}

module.exports = { getProductPurchase, acknowledge, PACKAGE };
