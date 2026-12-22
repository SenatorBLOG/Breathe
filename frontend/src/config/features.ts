// src/config/features.ts
// Central feature flags. Flip a flag + redeploy the frontend to toggle a feature
// without ripping out its code.

/**
 * AI breathing coach (chat).
 *
 * Disabled for the Product Hunt launch: the coach needs GEMINI_API_KEY on the
 * Fly API (`breathe-api-prod`) and that key is NOT set, so every coach request
 * fails in production. While this is false:
 *   - the floating coach button is hidden on every page
 *   - the homepage SoulOrb stays as a decorative hero and routes to /breathing
 *     instead of opening the (dead) chat
 *
 * To re-enable the coach:
 *   1. `flyctl secrets set GEMINI_API_KEY=<key> -a breathe-api-prod`
 *   2. confirm `curl https://breathe-api-prod.fly.dev/healthz` shows gemini:true
 *   3. set this flag back to `true` and redeploy the frontend
 */
export const AI_COACH_ENABLED = false;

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
