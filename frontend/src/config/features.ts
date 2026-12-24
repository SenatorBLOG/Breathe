// src/config/features.ts
// Central feature flags. Flip a flag + redeploy the frontend to toggle a feature
// without ripping out its code.

/**
 * AI breathing coach (chat).
 *
 * Enabled 2026-12-23. GEMINI_API_KEY is set on the Fly API (`breathe-api-prod`)
 * and verified live (`/healthz` -> gemini:true; `POST /api/coach/message`
 * returns a real reply). While this is true:
 *   - the floating coach button shows on every page
 *   - the homepage SoulOrb opens the coach chat
 *
 * To disable again (e.g. to cap Gemini cost): set this flag back to `false` and
 * redeploy the frontend. The backend key can stay set — nothing calls it while
 * the flag is off.
 */
export const AI_COACH_ENABLED = true;

/**
 * News feed (/news) + the "Latest" strip on the home page.
 *
 * The content is produced by the server-side news bot (api/services/newsWriter).
 * Safe to leave on even before the bot has run: the feed and strip simply render
 * nothing (or a quiet empty state) until published items exist.
 */
export const NEWS_FEED_ENABLED = true;

/**
 * Beta-tester recruitment banner + signup (posts to /api/testers/apply).
 * Flip to false to hide the announcement everywhere without removing the code.
 */
export const BETA_SIGNUP_ENABLED = true;

/**
 * Ad slots (the shared <AdSlot> component).
 *   - true: slots render. They show real Google AdSense ads once ADSENSE_CLIENT
 *     and ADSENSE_SLOT are set in config/ads.ts; until then they show a
 *     first-party "built by" house card (no third-party scripts/cookies).
 *   - false: every ad slot renders nothing (clean, no empty boxes) — best while
 *     the site is primarily a job-hunt portfolio.
 * See config/ads.ts for AdSense setup.
 */
export const ADS_ENABLED = true;
