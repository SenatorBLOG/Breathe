# Breathe — News feed, auto-writer bot & tester recruitment

**Date:** 2026-12-21
**Status:** approved to build (owner opted out of further questions: "Давай, делай").
**Gated on owner's explicit OK:** deploying to live (Fly + Vercel), the first real bot run,
and setting any production secrets.

## Intent & why

Give breatheonline.app visible *activity* and *fresh, original content* so the site feels
alive and so Google has a steady stream of new, unique pages to index (SEO). Three pieces:

1. **Tester recruitment** — an announcement inviting people to try the site and sign up as
   beta testers / give feedback.
2. **News feed** — a scrollable feed of short posts about breathing, meditation, stress
   science and sleep.
3. **News auto-writer bot** — fills that feed on a schedule, automatically.

Owner's framing of the bot (verbatim intent): take *fresh third-party articles*, "обдумать
и своими словами рассказать" — i.e. read what others published, then write an **original**
short take in Breathe's own voice. Explicitly **not** a word-for-word copy, and not a repost
of the original author.

## Goals

- Fresh, original, on-topic content appearing regularly with no manual work.
- Each item is genuinely original writing (transformative), safe to publish and good for SEO.
- A real tester-signup path that collects interested testers.
- All new content pages are crawlable / in the sitemap.

## Non-goals / anti-goals

- **Anti-goal:** republishing third-party article text verbatim. It is copyright infringement
  and Google *demotes* duplicate/scraped content, so it would hurt the very SEO we want.
- Not building a separate Android app — "Android" here is the existing installable PWA.
- Not a full CMS. Moderation is minimal (publish/unpublish/delete).
- No user-generated news (that is what `/community` posts already are).

## Approaches considered

1. **Verbatim scrape & republish** — rejected: illegal + bad SEO (duplicate content).
2. **Pure self-generated evergreen posts** (no sources) — rejected by owner: "оригинальности
   мало… неинтересно читать", not tied to current events.
3. **RSS ingest → original LLM rewrite (chosen).** Pull fresh items from source RSS feeds,
   send title + summary to Gemini, which writes an *original* short commentary in Breathe's
   voice (facts/ideas are not copyrightable — only specific expression is). Keep a small
   "source" attribution link. This is the standard, legal editorial-aggregation pattern and
   produces unique content that ranks.

## Architecture

### Backend (`api/`, Express + Mongoose on Fly)

- **Model `NewsItem`** (`api/models/NewsItem.js`): `title` (our original), `slug` (unique),
  `summary`/`excerpt` (our original, short), `body` (our original markdown), `tags[]`,
  `category` (breathing | meditation | sleep | science | stress | wellness),
  `sourceName`, `sourceUrl`, `sourceGuid` (unique, for dedup), `status`
  (draft | published), `publishedAt`, timestamps.
- **Config `api/config/newsSources.js`** — editable list of RSS feeds + per-source tag.
  Owner can add/remove sources here.
- **Generator `api/services/newsWriter.js`** — pure, testable module:
  1. fetch each RSS feed (`rss-parser`), take newest N entries,
  2. skip entries whose `sourceGuid` already exists (dedup),
  3. for each new entry, call Gemini (same axios pattern as `coach.js`,
     `gemini-2.5-flash-lite`) with a strict prompt: original rewrite, Breathe voice, ≤160-word
     body, our own title, 2-3 tags, **no verbatim copying**, at most one short quote,
     return JSON,
  4. store as `NewsItem`. Hard caps: `NEWS_MAX_PER_RUN` (default 4), one run/day → a few
     cheap calls/day (nothing like the per-user coach cost).
  - No `GEMINI_API_KEY` → items are stored as **draft** with the raw source summary, never
    auto-published (graceful degrade, mirrors coach behaviour).
- **Route `api/routes/news.js`**, mounted at `/api/news`:
  - `GET /api/news` — published, paginated (feed).
  - `GET /api/news/:slug` — one published item.
  - `GET /api/news/sitemap.xml` — dynamic sitemap of published items (added to robots.txt).
  - `POST /api/news/refresh` — runs the generator. Protected by `x-cron-secret: CRON_SECRET`
    (same convention as `newsletter.js` `send-weekly`).
  - Admin moderation (`x-admin-secret: ADMIN_SECRET`): `POST /:id/publish`,
    `POST /:id/unpublish`, `DELETE /:id`, `GET /admin/all`.
- **Scheduling:** primary = **GitHub Actions cron** (`.github/workflows/news-cron.yml`) that
  POSTs `/api/news/refresh` daily with the secret (reliable, free, repo already on GitHub).
  `node-cron` (already a dep) is available as an in-process alternative but off by default.

### Tester recruitment (`api/`)

- **Model `BetaTester`** (`api/models/BetaTester.js`): `email`, optional `note`, `source`
  (page/campaign), `createdAt`, unique email. Separate from newsletter subscribers.
- **Route `api/routes/testers.js`** at `/api/testers`: `POST /apply` (rate-limited like
  `newsletter` subscribe), `GET /` (admin-secret list). Optional confirmation email reuses the
  Resend helper only if `RESEND_API_KEY` is set.

### Frontend (`frontend/`, React + Vite on Vercel)

- **`BetaBanner.tsx`** — dismissible announcement + inline email signup, posts to
  `/testers/apply`. Shown on HomePage (the announcement) and reused where useful. i18n in
  en/ru/es. Flag `BETA_SIGNUP_ENABLED` in `config/features.ts`.
- **`/news` page `NewsFeedPage.tsx`** — scrollable feed of cards (our title, excerpt, tag,
  date, small "source" link), infinite-scroll/paginated from `GET /news`. Flag
  `NEWS_FEED_ENABLED`.
- **`/news/:slug` page `NewsItemPage.tsx`** — full item (our body) + source attribution.
- **Compact `NewsStrip.tsx`** — "Latest" strip of 3 newest items, embedded on the HomePage
  (the "working page" feed the owner asked for).
- Wire into `App.tsx` routes and `NavBar` (desktop + mobile).
- Blue brand palette already in `useThemeStyles` (accent #3A82F7 / accentLight #7AC4FF).

### SEO

- Add `/news` to `seo/routeMeta.mjs` → prerender plugin bakes a crawlable static shell.
- Published items discoverable via the dynamic `/api/news/sitemap.xml` referenced from
  `robots.txt`.
- **Phase 2 (noted, not in MVP):** per-item prerendered shells via a Vercel Deploy Hook fired
  after each generation batch, for maximum item-level ranking.

## Decisions made by the builder (owner handed over the "how")

- **Keep a small source-attribution link** on each item — legal norm + credibility + outbound
  SEO. The post body itself is fully original.
- **Sources:** start with reputable wellness/science RSS feeds (e.g. ScienceDaily mind/brain,
  Greater Good, Mindful, NCCIH, PubMed query feeds). Final list lives in `newsSources.js` and
  is easy to edit.
- **Auto-publish vs review:** controlled by `NEWS_REQUIRE_REVIEW` (default **false** = bot
  publishes itself, per owner's wish). Strong recommendation: review the *first* batch, then
  leave it on auto. Moderation endpoints exist either way.
- **LLM:** reuse Gemini; tiny volume + hard per-run cap keeps cost negligible.

## Left to the builder / operational

- `npm install rss-parser` in `api/`.
- New prod secrets (owner sets, gated): `CRON_SECRET` (if not already set), `ADMIN_SECRET`,
  and `GEMINI_API_KEY` on Fly for the rewrite step. GitHub repo secret for the cron workflow.
- Deploy (Fly + Vercel) and first real run — gated on owner's OK.
