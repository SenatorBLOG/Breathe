// src/config/ads.ts
// Ad configuration. Real Google AdSense serving stays DORMANT until both
// ADSENSE_CLIENT and ADSENSE_SLOT below are filled in. Until then (and whenever
// a slot is marked `house`), the AdSlot component shows the first-party
// "built by" house card instead — no third-party scripts or cookies load.
//
// To go live with AdSense:
//   1. In AdSense (adsense.google.com) add the site breatheonline.app and copy
//      your publisher ID -> ADSENSE_CLIENT (looks like "ca-pub-0000000000000000").
//   2. After the site is approved, create ONE Display (responsive) ad unit and
//      copy its slot ID -> ADSENSE_SLOT (a 10-digit number as a string).
//   3. Redeploy the frontend. Ads then serve and the privacy policy's
//      advertising disclosure activates automatically (keyed on ADSENSE_CLIENT).
//
// Nothing else needs editing — the loader and <ins> markup are already wired.

/** AdSense publisher ID, e.g. "ca-pub-XXXXXXXXXXXXXXXX". Empty = AdSense off. */
export const ADSENSE_CLIENT: string = '';

/** A Display (responsive) ad unit's slot ID, e.g. "1234567890". Empty = AdSense off. */
export const ADSENSE_SLOT: string = '';

/** Whether any real AdSense ad can serve right now. */
export const adsenseReady = ADSENSE_CLIENT !== '' && ADSENSE_SLOT !== '';

/**
 * First-party "house" promo shown in ad slots.
 *   - Default (unsold inventory / before AdSense is live): the neutral brand
 *     strip (title + tagline + GitHub) — understated, fine to repeat per page.
 *   - A slot marked `house`: the richer "maker" card (builderName + builderTagline
 *     + every link set below) — use this on ONE prominent slot as a recruiter hook.
 * Only links with a non-empty URL render, so it is safe to leave some blank.
 */
export const HOUSE_AD = {
  // Neutral brand strip (the everywhere fallback).
  title: 'Breathe',
  tagline: 'Free guided breathing & meditation',
  // Richer maker card (only the slot marked `house`).
  builderName: 'Built by Mikhail Senatorov',
  builderTagline: 'Full-stack developer · open to work',
  github: 'https://github.com/SenatorBLOG/Breathe',
  linkedin: '', // e.g. 'https://www.linkedin.com/in/your-handle'
  portfolio: '', // e.g. 'https://your-portfolio.dev'
};
