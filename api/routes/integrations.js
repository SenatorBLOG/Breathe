// routes/integrations.js
const express     = require('express');
const router      = express.Router();
const auth        = require('../middleware/auth');
const Integration = require('../models/Integration');

const {
  FITBIT_CLIENT_ID,      FITBIT_CLIENT_SECRET,
  GOOGLE_FIT_CLIENT_ID,  GOOGLE_FIT_CLIENT_SECRET,
} = process.env;

const BASE_URL = 'https://breatheonline.app';

// An error that means our tokens are dead and only a new sign-in with the provider helps
class AuthError extends Error {}

// fetch() + JSON for a provider API; a 401/403 is an AuthError
async function providerJson(url, init) {
  const res = await fetch(url, init);
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 || res.status === 403) {
    throw new AuthError(data.errors?.[0]?.message ?? data.error?.message ?? `HTTP ${res.status}`);
  }
  if (!res.ok) throw new Error(data.errors?.[0]?.message ?? data.error?.message ?? `HTTP ${res.status}`);
  return data;
}

// ─── Helper: refresh Fitbit token ────────────────────────────────────────────
async function refreshFitbitToken(integration) {
  const creds  = Buffer.from(`${FITBIT_CLIENT_ID}:${FITBIT_CLIENT_SECRET}`).toString('base64');
  const res    = await fetch('https://api.fitbit.com/oauth2/token', {
    method: 'POST',
    headers: { 'Authorization': `Basic ${creds}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: integration.refreshToken }),
  });
  const data = await res.json();
  if (!res.ok) throw new AuthError(data.errors?.[0]?.message ?? 'Fitbit refresh failed');
  integration.accessToken  = data.access_token;
  integration.refreshToken = data.refresh_token;
  integration.expiresAt    = new Date(Date.now() + data.expires_in * 1000);
  await integration.save();
  return integration;
}

// ─── Helper: refresh Google token ────────────────────────────────────────────
async function refreshGoogleToken(integration) {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id:     GOOGLE_FIT_CLIENT_ID,
      client_secret: GOOGLE_FIT_CLIENT_SECRET,
      refresh_token: integration.refreshToken,
      grant_type:    'refresh_token',
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new AuthError(data.error_description ?? 'Google refresh failed');
  integration.accessToken = data.access_token;
  integration.expiresAt   = new Date(Date.now() + data.expires_in * 1000);
  await integration.save();
  return integration;
}

// ─── Helper: ensure valid token ───────────────────────────────────────────────
async function ensureToken(integration) {
  if (!integration.expiresAt || integration.expiresAt > new Date(Date.now() + 60000)) return integration;
  if (integration.provider === 'fitbit')     return refreshFitbitToken(integration);
  if (integration.provider === 'google_fit') return refreshGoogleToken(integration);
  return integration;
}

// ════════════════════════════════════════════════════════
//  FITBIT
// ════════════════════════════════════════════════════════

// GET /api/integrations/fitbit/connect
router.get('/fitbit/connect', async (req, res) => {
  try {
    const jwt = require('jsonwebtoken');
    const token = req.query.token;
    if (!token) return res.redirect(`${BASE_URL}/profile?integration=fitbit&status=error`);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId  = decoded.userId ?? decoded.id ?? decoded._id;
    const params = new URLSearchParams({
      client_id:     FITBIT_CLIENT_ID,
      response_type: 'code',
      scope:         'sleep heartrate activity',
      redirect_uri:  `${BASE_URL}/api/integrations/fitbit/callback`,
      state:         userId.toString(),
    });
    res.redirect(`https://www.fitbit.com/oauth2/authorize?${params}`);
  } catch (err) {
    console.error('Fitbit connect error:', err.message);
    res.redirect(`${BASE_URL}/profile?integration=fitbit&status=error`);
  }
});

// GET /api/integrations/fitbit/callback
router.get('/fitbit/callback', async (req, res) => {
  const { code, state: userId, error } = req.query;
  if (error || !code) return res.redirect(`${BASE_URL}/profile?integration=fitbit&status=error`);

  try {
    const creds = Buffer.from(`${FITBIT_CLIENT_ID}:${FITBIT_CLIENT_SECRET}`).toString('base64');
    const tokenRes = await fetch('https://api.fitbit.com/oauth2/token', {
      method: 'POST',
      headers: { 'Authorization': `Basic ${creds}`, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code, grant_type: 'authorization_code',
        redirect_uri: `${BASE_URL}/api/integrations/fitbit/callback`,
      }),
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok) throw new Error(tokenData.errors?.[0]?.message ?? 'Token exchange failed');

    await Integration.findOneAndUpdate(
      { userId, provider: 'fitbit' },
      {
        userId, provider: 'fitbit',
        accessToken:  tokenData.access_token,
        refreshToken: tokenData.refresh_token,
        expiresAt:    new Date(Date.now() + tokenData.expires_in * 1000),
        scope:        tokenData.scope,
        needsReconnect: false,
      },
      { upsert: true }
    );

    res.redirect(`${BASE_URL}/profile?integration=fitbit&status=connected`);
  } catch (err) {
    console.error('Fitbit callback error:', err.message);
    res.redirect(`${BASE_URL}/profile?integration=fitbit&status=error`);
  }
});

// ════════════════════════════════════════════════════════
//  GOOGLE FIT
// ════════════════════════════════════════════════════════

// GET /api/integrations/google-fit/connect
router.get('/google-fit/connect', async (req, res) => {
  try {
    const jwt = require('jsonwebtoken');
    const token = req.query.token;
    if (!token) return res.redirect(`${BASE_URL}/profile?integration=google_fit&status=error`);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId  = decoded.userId ?? decoded.id ?? decoded._id;
    const params = new URLSearchParams({
      client_id:     GOOGLE_FIT_CLIENT_ID,
      redirect_uri:  `${BASE_URL}/api/integrations/google-fit/callback`,
      response_type: 'code',
      scope:         'https://www.googleapis.com/auth/fitness.sleep.read https://www.googleapis.com/auth/fitness.heart_rate.read',
      access_type:   'offline',
      prompt:        'consent',
      state:         userId.toString(),
    });
    res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
  } catch (err) {
    console.error('Google Fit connect error:', err.message);
    res.redirect(`${BASE_URL}/profile?integration=google_fit&status=error`);
  }
});

// GET /api/integrations/google-fit/callback
router.get('/google-fit/callback', async (req, res) => {
  const { code, state: userId, error } = req.query;
  if (error || !code) return res.redirect(`${BASE_URL}/profile?integration=google_fit&status=error`);

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id:     GOOGLE_FIT_CLIENT_ID,
        client_secret: GOOGLE_FIT_CLIENT_SECRET,
        redirect_uri:  `${BASE_URL}/api/integrations/google-fit/callback`,
        grant_type:    'authorization_code',
      }),
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok) throw new Error(tokenData.error_description ?? 'Token exchange failed');

    await Integration.findOneAndUpdate(
      { userId, provider: 'google_fit' },
      {
        userId, provider: 'google_fit',
        accessToken:  tokenData.access_token,
        // Google sends a refresh token only on the first consent; keep the old one otherwise
        ...(tokenData.refresh_token ? { refreshToken: tokenData.refresh_token } : {}),
        expiresAt:    new Date(Date.now() + tokenData.expires_in * 1000),
        scope:        tokenData.scope,
        needsReconnect: false,
      },
      { upsert: true }
    );

    res.redirect(`${BASE_URL}/profile?integration=google_fit&status=connected`);
  } catch (err) {
    console.error('Google Fit callback error:', err.message);
    res.redirect(`${BASE_URL}/profile?integration=google_fit&status=error`);
  }
});

// ════════════════════════════════════════════════════════
//  SYNC — fetch latest data from connected services
// ════════════════════════════════════════════════════════

// POST /api/integrations/sync — fetch sleep + HRV for last 7 days
router.post('/sync', auth, async (req, res) => {
  try {
    const userId      = req.user._id;
    const integrations = await Integration.find({ userId });
    if (!integrations.length) return res.json({ synced: [], data: {} });

    const result = {};

    for (let integ of integrations) {
      if (integ.provider !== 'fitbit' && integ.provider !== 'google_fit') continue;   // pushed by the apps, nothing to pull
      try {
        integ = await ensureToken(integ);
        // A token can die before its expiry (revoked, password change): refresh once, then give up
        const pull = async (fn) => {
          try { return await fn(integ.accessToken); }
          catch (err) {
            if (!(err instanceof AuthError) || !integ.refreshToken) throw err;
            integ = integ.provider === 'fitbit' ? await refreshFitbitToken(integ) : await refreshGoogleToken(integ);
            return fn(integ.accessToken);
          }
        };

        if (integ.provider === 'fitbit') {
          // Sleep + HRV + resting heart rate — last 30 days
          const today    = new Date().toISOString().split('T')[0];
          const monthAgo = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];
          const [sleepData, hrvData, hrData] = await pull(async (token) => {
            const headers = { Authorization: `Bearer ${token}` };
            return Promise.all([
              providerJson(`https://api.fitbit.com/1.2/user/-/sleep/date/${monthAgo}/${today}.json`, { headers }),
              providerJson(`https://api.fitbit.com/1/user/-/hrv/date/${monthAgo}/${today}.json`, { headers }),
              providerJson('https://api.fitbit.com/1/user/-/activities/heart/date/today/30d.json', { headers }),
            ]);
          });

          const processed = processFitbitData(sleepData, hrvData, hrData);
          await Integration.findByIdAndUpdate(integ._id, {
            'data.sleep': processed.sleep,
            'data.hrv':   processed.hrv,
            'data.heartRate': processed.heartRate,
            lastSyncAt:   new Date(),
            needsReconnect: false,
          });
          result.fitbit = processed;
        }

        if (integ.provider === 'google_fit') {
          const endMs   = Date.now();
          const startMs = endMs - 7 * 86400000;
          const body    = {
            aggregateBy: [
              { dataTypeName: 'com.google.sleep.segment' },
              { dataTypeName: 'com.google.heart_rate.bpm' },
            ],
            bucketByTime: { durationMillis: 86400000 },
            startTimeMillis: startMs,
            endTimeMillis:   endMs,
          };
          const fitData = await pull((token) => providerJson(
            'https://www.googleapis.com/fitness/v1/users/me/dataset:aggregate',
            {
              method:  'POST',
              headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
              body:    JSON.stringify(body),
            }
          ));
          const processed = processGoogleFitData(fitData);
          await Integration.findByIdAndUpdate(integ._id, {
            'data.sleep':     processed.sleep,
            'data.heartRate': processed.heartRate,
            lastSyncAt:       new Date(),
            needsReconnect:   false,
          });
          result.google_fit = processed;
        }
      } catch (err) {
        console.error(`Sync error for ${integ.provider}:`, err.message);
        const needsReconnect = err instanceof AuthError;
        if (needsReconnect) await Integration.updateOne({ _id: integ._id }, { needsReconnect: true }).catch(() => {});
        result[integ.provider] = { error: err.message, needsReconnect };
      }
    }

    res.json({ synced: Object.keys(result), data: result });
  } catch (err) {
    console.error('Sync error:', err.message);
    res.status(500).json({ error: 'Sync failed' });
  }
});

// GET /api/integrations/status — which services are connected + latest data
router.get('/status', auth, async (req, res) => {
  try {
    const integrations = await Integration.find({ userId: req.user._id });
    const status = integrations.map(i => ({
      provider:    i.provider,
      connected:   true,
      lastSyncAt:  i.lastSyncAt,
      needsReconnect: !!i.needsReconnect,
      data:        i.data,
    }));
    res.json(status);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/integrations/:provider — disconnect
router.delete('/:provider', auth, async (req, res) => {
  try {
    await Integration.findOneAndDelete({ userId: req.user._id, provider: req.params.provider });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ════════════════════════════════════════════════════════
//  DATA PROCESSORS
// ════════════════════════════════════════════════════════
function processFitbitData(sleepData, hrvData, hrData) {
  const sleep = (sleepData.sleep || []).map(s => ({
    date:        s.dateOfSleep,
    duration:    Math.round(s.duration / 60000),    // ms → minutes
    efficiency:  s.efficiency,
    score:       s.levels?.summary ? computeSleepScore(s) : null,
    deepMins:    s.levels?.summary?.deep?.minutes   ?? 0,
    remMins:     s.levels?.summary?.rem?.minutes    ?? 0,
    lightMins:   s.levels?.summary?.light?.minutes  ?? 0,
    awakeMins:   s.levels?.summary?.wake?.minutes   ?? 0,
  }));

  const hrv = (hrvData.hrv || []).map(h => ({
    date:  h.dateTime,
    rmssd: h.value?.dailyRmssd   ?? null,
    deep:  h.value?.deepRmssd    ?? null,
  }));

  const heartRate = (hrData['activities-heart'] || []).map(h => ({
    date:        h.dateTime,
    restingRate: h.value?.restingHeartRate ?? null,
  }));

  return { sleep, hrv, heartRate };
}

function computeSleepScore(s) {
  const deep  = s.levels?.summary?.deep?.minutes  ?? 0;
  const rem   = s.levels?.summary?.rem?.minutes   ?? 0;
  const eff   = s.efficiency ?? 80;
  return Math.min(100, Math.round((deep + rem) / 2 + eff * 0.3));
}

function processGoogleFitData(fitData) {
  const sleep = []; const heartRate = [];
  (fitData.bucket || []).forEach(bucket => {
    const date = new Date(parseInt(bucket.startTimeMillis)).toISOString().split('T')[0];
    bucket.dataset?.forEach(ds => {
      if (ds.dataSourceId?.includes('sleep')) {
        const totalMins = (ds.point || []).reduce((sum, p) => {
          return sum + Math.round((p.endTimeNanos - p.startTimeNanos) / 60e9);
        }, 0);
        if (totalMins > 0) sleep.push({ date, duration: totalMins });
      }
      if (ds.dataSourceId?.includes('heart_rate')) {
        const vals = (ds.point || []).map(p => p.value?.[0]?.fpVal).filter(Boolean);
        if (vals.length) heartRate.push({ date, avgRate: Math.round(vals.reduce((a,b)=>a+b,0)/vals.length) });
      }
    });
  });
  return { sleep, heartRate };
}

// ─── POST /api/integrations/apple-health ─────────────────────────────────────
const VALID_SLEEP_STAGES = ['DEEP', 'LIGHT', 'REM', 'AWAKE'];

function normalizeSleepDay(day) {
  if (!day || typeof day !== 'object') return day;
  const out = { ...day };
  if (day.stages !== undefined) {
    if (!Array.isArray(day.stages)) {
      throw new Error('stages must be an array');
    }
    for (const seg of day.stages) {
      if (!seg || typeof seg !== 'object') {
        throw new Error('stage segment must be an object');
      }
      if (typeof seg.startMin !== 'number' || !Number.isFinite(seg.startMin)) {
        throw new Error('stage segment startMin must be a finite number');
      }
      if (typeof seg.endMin !== 'number' || !Number.isFinite(seg.endMin)) {
        throw new Error('stage segment endMin must be a finite number');
      }
      if (!VALID_SLEEP_STAGES.includes(seg.stage)) {
        throw new Error(`stage segment stage must be one of ${VALID_SLEEP_STAGES.join(', ')}`);
      }
    }
    out.stages = day.stages.map(s => ({
      startMin: s.startMin,
      endMin:   s.endMin,
      stage:    s.stage,
    }));
  }
  if (day.bedtime  !== undefined) out.bedtime  = day.bedtime;
  if (day.wakeTime !== undefined) out.wakeTime = day.wakeTime;
  if (day.score    !== undefined) out.score    = day.score;
  return out;
}

router.post('/apple-health', auth, async (req, res) => {
  try {
    const { sleep, hrv, heartRate } = req.body;
    if (!sleep?.length && !hrv?.length && !heartRate?.length) {
      return res.status(400).json({ error: 'No health data provided' });
    }

    let normalizedSleep;
    try {
      normalizedSleep = Array.isArray(sleep) ? sleep.map(normalizeSleepDay) : (sleep ?? []);
    } catch (validationErr) {
      return res.status(400).json({ error: validationErr.message });
    }

    await Integration.findOneAndUpdate(
      { userId: req.user._id, provider: 'apple_health' },
      {
        userId:       req.user._id,
        provider:     'apple_health',
        accessToken:  'file_import', // no OAuth for Apple
        lastSyncAt:   new Date(),
        'data.sleep':     normalizedSleep,
        'data.hrv':       hrv       ?? [],
        'data.heartRate': heartRate ?? [],
      },
      { upsert: true, returnDocument: 'after' }
    );

    res.json({ ok: true, days: sleep?.length ?? 0 });
  } catch (err) {
    console.error('Apple Health import error:', err.message);
    res.status(500).json({ error: 'Failed to save health data' });
  }
});

// ─── POST /api/integrations/health-connect ───────────────────────────────────
// The Android app uploads daily summaries read from Health Connect. New days are merged into
// the stored ones, so a phone that syncs the last 30 days never erases older history.
const KEEP_DAYS = 90;
const MAX_DAYS_PER_UPLOAD = 120;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const num = (v, min, max) => v === undefined || v === null || (typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max);

function checkDays(list, name, check) {
  if (list === undefined) return [];
  if (!Array.isArray(list) || list.length > MAX_DAYS_PER_UPLOAD) throw new Error(`${name} must be a list of at most ${MAX_DAYS_PER_UPLOAD} days`);
  return list.map(day => {
    if (!day || typeof day !== 'object' || !DATE_RE.test(day.date ?? '')) throw new Error(`${name}: every day needs a date as YYYY-MM-DD`);
    if (!check(day)) throw new Error(`${name}: value out of range on ${day.date}`);
    return day;
  });
}

function mergeDays(stored, incoming, oldest) {
  const byDate = new Map((Array.isArray(stored) ? stored : []).map(d => [d.date, d]));
  incoming.forEach(d => byDate.set(d.date, d));
  return [...byDate.values()].filter(d => d.date >= oldest).sort((a, b) => a.date.localeCompare(b.date));
}

router.post('/health-connect', auth, async (req, res) => {
  let sleep, hrv, heartRate, steps;
  try {
    sleep = checkDays(req.body.sleep, 'sleep', d => num(d.duration, 0, 1440) && d.duration !== undefined
      && ['deepSleepMin', 'remSleepMin', 'lightSleepMin', 'awakeMin'].every(k => num(d[k], 0, 1440)))
      .map(d => {
        const day = normalizeSleepDay({
          date: d.date, duration: d.duration, bedtime: d.bedtime, wakeTime: d.wakeTime, stages: d.stages ?? undefined,
        });
        // Fitbit's names, which the website reads, next to the app's own
        Object.assign(day, { deepSleepMin: d.deepSleepMin, remSleepMin: d.remSleepMin, lightSleepMin: d.lightSleepMin, awakeMin: d.awakeMin });
        if (d.deepSleepMin  != null) day.deepMins  = d.deepSleepMin;
        if (d.remSleepMin   != null) day.remMins   = d.remSleepMin;
        if (d.lightSleepMin != null) day.lightMins = d.lightSleepMin;
        if (d.awakeMin      != null) day.awakeMins = d.awakeMin;
        Object.keys(day).forEach(k => day[k] === undefined && delete day[k]);
        return day;
      });
    hrv = checkDays(req.body.hrv, 'hrv', d => typeof d.rmssd === 'number' && num(d.rmssd, 1, 300))
      .map(d => ({ date: d.date, rmssd: Math.round(d.rmssd * 10) / 10 }));
    heartRate = checkDays(req.body.heartRate, 'heartRate', d => num(d.restingRate, 25, 250) && num(d.avgRate, 25, 250)
      && (d.restingRate != null || d.avgRate != null))
      .map(d => ({ date: d.date, restingRate: d.restingRate ?? null, avgRate: d.avgRate ?? null }));
    steps = checkDays(req.body.steps, 'steps', d => Number.isInteger(d.count) && num(d.count, 0, 200000))
      .map(d => ({ date: d.date, count: d.count }));
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
  if (!sleep.length && !hrv.length && !heartRate.length && !steps.length) {
    return res.status(400).json({ error: 'No health data provided' });
  }

  try {
    const oldest = new Date(Date.now() - KEEP_DAYS * 86400000).toISOString().slice(0, 10);
    const existing = await Integration.findOne({ userId: req.user._id, provider: 'health_connect' }).lean();
    const data = existing?.data ?? {};
    await Integration.findOneAndUpdate(
      { userId: req.user._id, provider: 'health_connect' },
      {
        userId:      req.user._id,
        provider:    'health_connect',
        accessToken: 'on_device',   // Health Connect is read on the phone; there is no token
        lastSyncAt:  new Date(),
        'data.sleep':     mergeDays(data.sleep, sleep, oldest),
        'data.hrv':       mergeDays(data.hrv, hrv, oldest),
        'data.heartRate': mergeDays(data.heartRate, heartRate, oldest),
        'data.steps':     mergeDays(data.steps, steps, oldest),
      },
      { upsert: true },
    );
    res.json({ ok: true, days: { sleep: sleep.length, hrv: hrv.length, heartRate: heartRate.length, steps: steps.length } });
  } catch (err) {
    console.error('Health Connect import error:', err.message);
    res.status(500).json({ error: 'Failed to save health data' });
  }
});

module.exports = router;