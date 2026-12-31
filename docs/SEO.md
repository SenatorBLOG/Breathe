# SEO — how discovery works for Breathe

Breathe is a client-rendered SPA. Without help, every URL ships the same
generic `index.html` (same title, empty `<div id="root">`), so crawlers that
don't run JavaScript — Telegram, WhatsApp, LinkedIn, Slack, Discord, and Google
on its first pass — saw no per-page signal. This is now fixed at build time.

## What the build does automatically

`vite build` runs `seo/prerenderShells.mjs`. For every address in
`seo/routeMeta.mjs` it writes `build/<route>/index.html` with:

- its own `<title>`, description, canonical, Open Graph and Twitter tags
- `hreflang` links when the page also exists in Russian and Spanish
- JSON-LD (HowTo steps for techniques, breadcrumbs)
- the whole text of the page in `<noscript>`. `seo/renderPages.mjs` renders the
  real React pages in Node, so the text is always the same as on the site. Pages
  that cannot be rendered this way get the short `intro` from `routeMeta.mjs`.

It also writes `sitemap.xml` from the same list, and `app.html`: the plain
template that `vercel.json` serves for addresses without their own file
(`/news/:slug`, `/community/post/:id`).

`src/utils/seoPages.test.ts` fails when two pages share a title, a link points
nowhere, or a translation is missing.

### Adding an English guide

1. Add the text to `seo/i18n/guides.en.mjs` and a small page that passes it to
   `GuideLayout` (see `WimHofPage.tsx`), then the route in `App.tsx`.
2. That is all: static page, sitemap entry and structured data follow. Guides
   written directly in `src/pages` still need an entry in `routeMeta.mjs`.

### Adding a Russian or Spanish page

1. Put the English address into `LOCALIZED_PATHS` in `seo/localePaths.mjs`.
2. Add the text to both `guides.ru.mjs` and `guides.es.mjs`.

The page then lives at `/ru/…` and `/es/…`; links, the language switch, hreflang
and the sitemap follow.

### Telling Bing and Yandex about changes

After a deploy that changed pages: `cd frontend && npm run indexnow`. It sends
every address from the live sitemap to IndexNow (Bing, Yandex, Seznam, Naver).
Google does not take part.

## What YOU must do (one-time, ~30 min) — this is what actually gets traffic

The technical foundation is done, but a brand-new domain with zero backlinks
won't appear in search until search engines know it exists and other sites
point to it. In priority order:

1. **Google Search Console** — https://search.google.com/search-console
   - Add property `breatheonline.app`, verify (DNS TXT record, or drop the
     HTML verification file into `frontend/public/`).
   - Submit the sitemap: `https://breatheonline.app/sitemap.xml`
   - Use "URL Inspection" → "Request indexing" for the homepage and the top
     technique pages. This is the single fastest way to get first indexed.

2. **Bing Webmaster Tools** — https://www.bing.com/webmasters
   - Add the site, import from Search Console in one click. Bing also powers
     DuckDuckGo and ChatGPT search.

3. **Get the first backlinks** (authority is the real ranking bottleneck):
   - Product Hunt launch (assets exist in the repo).
   - "Show HN" on Hacker News + posts on r/webdev, r/SideProject, dev.to —
     tell the build story, link the site. Engineers are the audience for a
     portfolio piece anyway.
   - A few niche communities (r/Meditation, r/Anxiety — read their rules
     first; lead with value, not a naked link).

4. **Verify shares look right**: paste a technique-page URL into Telegram or
   https://www.opengraph.xyz — you should now see the page-specific title,
   description, and preview image, not the generic homepage one.

## Realistic expectations

- Indexing: days to a few weeks after GSC submission.
- Ranking for competitive terms ("box breathing") — dominated by Calm/
  Healthline/WebMD; a new domain won't crack those for months, if ever.
- Ranking for long-tail terms ("3 minute morning breathing ritual",
  "fight or flight false alarm breathing") — achievable much sooner; that's
  why the content pages target those.
- Treat organic search as a slow compounding channel. The fast wins are the
  launch/backlink pushes in step 3.
