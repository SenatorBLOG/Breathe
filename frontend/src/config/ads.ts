// src/config/ads.ts
// Ad configuration.
//   - ADSENSE_CLIENT is set: the AdSense loader (in index.html <head>) is live,
//     the privacy policy's advertising disclosure is active (adsenseActive), and
//     the site can be verified/reviewed by Google. Account/site must still be
//     APPROVED before anything serves.
//   - ADSENSE_SLOT is set too: AdSlot renders real <ins> ad units (adsenseReady).
//
// Remaining step to serve ads: after the AdSense account + site are approved,
// create ONE Display (responsive) ad unit and paste its slot ID into
// ADSENSE_SLOT below, then redeploy. The loader, CSP allow-list (vercel.json)
// and <ins> markup are already wired.

/** AdSense publisher ID, e.g. "ca-pub-XXXXXXXXXXXXXXXX". Empty = AdSense off. */
export const ADSENSE_CLIENT: string = 'ca-pub-8564721083015237';

/** A Display (responsive) ad unit's slot ID, e.g. "1234567890". Empty = no <ins> ads yet. */
export const ADSENSE_SLOT: string = '';

/** AdSense loader is live (script in <head>) — drives the privacy ad-cookie disclosure. */
export const adsenseActive = ADSENSE_CLIENT !== '';

/** A real AdSense <ins> ad unit can render (client + slot both set). */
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
  linkedin: 'https://www.linkedin.com/in/mikhail-senatorov-79224a241',
  portfolio: 'https://mikhail-senatorov.vercel.app',
};
