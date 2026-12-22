# Explore hub — merging Learn + Community + News into one tab

Date: 2026-12-21
Status: awaiting approval

## Intent / why
The top nav carries 7–8 items; three of them — **Learn** (`/learn`), **Community**
(`/community`), **News** (`/news`) — are all "content/discovery" surfaces and read as
clutter. Mike wants them to be **one tab**: one nav entry, one experience, with the
three surfaces reachable as sub-tabs. The site should feel active (fresh news +
community) while keeping the SEO we just built on the guide library.

## Decisions (Mike, 2026-12-21)
- **Structure:** tab-hub. One nav entry → a page with a tab switcher
  `[Guides · Community · News]`. Each tab shows its current content unchanged.
- **Name:** "Explore" (EN) / "Обзор" (RU) / "Explorar" (ES).

## Goals
- Collapse three nav items into one ("Explore").
- Reachable in one click: guide library, community feed, news feed.
- Preserve the existing URLs `/learn`, `/community`, `/news` (and leaf pages
  `/news/:slug`, `/community/post/:id`) **exactly** — SEO, prerender shells,
  canonicals, sitemap and any external links stay valid.

## Non-goals / anti-goals
- NOT a single mixed/interleaved feed (would break the guide-library structure and
  the community compose/filter UX, and hurt SEO). Rejected by Mike.
- No change to what any of the three surfaces *does* — only the chrome that unites them.
- No backend change.

## Approach (chosen): shared secondary tab-bar, legacy URLs kept as tab URLs
Rather than move everything under new `/explore/*` URLs (which would force
routeMeta/prerender/canonical/sitemap rewrites + redirects = SEO risk), we keep the
three routes where they are and **wrap them in a shared tab bar**:

1. **New component `ExploreTabs.tsx`** — a sticky secondary bar that sits directly
   under `NavBar`. Three tabs: Guides → `/learn`, Community → `/community`,
   News → `/news`. Active tab derived from the current path. Theme-aware
   (`useThemeStyles`), i18n, horizontally scrollable on mobile. Visual language =
   the blue accent (`ts.accent` / `ts.accentLight`) underline/pill, matching the nav.
2. **Insert `<ExploreTabs />`** at the top of the body in `LearnPage`,
   `CommunityPage`, `NewsFeedPage` (right after `<NavBar />`). Each page keeps its
   own NavBar / ThemeBackground / Footer / PageSEO — minimal, low-risk.
3. **NavBar:** replace the three links (`Community`, `Learn`, `News`) — desktop and
   mobile — with one **Explore** link → `/learn`. "Explore" shows active when the
   path is any of `/learn`, `/community`, `/news`, `/news/:slug`, `/community/post/:id`.
4. **Route:** add `/explore` → `Navigate to="/learn" replace` so the name resolves if
   anyone hits it directly. All existing routes unchanged.
5. **i18n (en/ru/es):** add `nav.explore` and `explore.tabs.{guides,community,news}`.
   Old keys (`nav.learn/community/news`) stay — still used as page content / fallback.

### Builder's calls (my defaults, Mike can override)
- **Default landing** of "Explore" = **Guides** (`/learn`): the SEO anchor and the
  largest body of content. The other two tabs are one click away, so activity stays
  visible.
- **Tab order:** Guides · Community · News.
- **Leaf pages** (`/news/:slug`, `/community/post/:id`) do **not** show the tab bar
  (you're reading one item); the "Explore" nav item still highlights.
- Alternative considered for later: a small "Latest from Community & News" strip atop
  the Guides tab for extra freshness — left out of v1 to keep it clean.

### Rejected approaches
- **Mixed feed** — most "unified" but breaks guide-library SEO + community UX; high risk.
- **Nav dropdown only** — barely "one tab"; three separate pages remain.
- **New `/explore/*` URLs + redirects** — correct naming but forces SEO rewrites and
  Google re-crawl for no user benefit over keeping the current URLs.

## Files touched
- NEW `frontend/src/components/ExploreTabs.tsx`
- EDIT `frontend/src/pages/LearnPage.tsx`, `CommunityPage.tsx`, `NewsFeedPage.tsx`
  (insert `<ExploreTabs />`)
- EDIT `frontend/src/components/NavBar.tsx` (3 links → 1 "Explore", active-group logic)
- EDIT `frontend/src/App.tsx` (add `/explore` → redirect to `/learn`)
- EDIT `frontend/src/locales/{en,ru,es}/translation.json` (`nav.explore`, `explore.tabs.*`)

## Verification
- `npm run build` passes (tsc + vite + prerender; shell count unchanged — no new SEO route).
- Visual check on dev server: Explore shows in nav; tab bar switches between the three
  surfaces; active states correct; existing `/learn` `/community` `/news` still load;
  theme-aware in day + night.
