// src/config/appStats.ts
// Single source of truth for the stats shown in the homepage hero bar.
// Keep every value HONEST — these are public claims. No fabricated session
// counts or star ratings (a brand-new product has neither).

export const APP_STATS = {
  /** Guides in the /learn library (keep in sync with the library + sitemap) */
  GUIDES_COUNT: 34,
  /** Distinct core breathing techniques available */
  TECHNIQUES_COUNT: 12,
  /** UI + guide languages shipped (EN / RU / ES) */
  LANGUAGES_COUNT: 3,
} as const;
