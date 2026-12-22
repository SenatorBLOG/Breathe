# Breathe — one brand across web & Android

How the Breathe identity stays identical on every surface: the website, the installable PWA (what becomes the Android app), and the Play Store listing. Written so brand and product can never drift apart again.

> **Key fact:** there is **no separate Android codebase** today. The "Android app" is the installable PWA defined by `frontend/public/site.webmanifest`. A Play Store app would be a thin TWA wrapper (Bubblewrap/PWABuilder) around the same site. So "making web and Android converge" is not two apps agreeing — it is **one web app, wired correctly**, plus a manifest + icon set that the wrapper inherits automatically.

## 1. The shared language (identical on all surfaces)

| Element | Value | Source of truth |
|---|---|---|
| Mark | open breath ring + centre orb, flat, no gloss | `brand/breathe-mark.svg` |
| Primary | Breath Blue `#3A82F7` | app Ocean theme `accent` |
| Light | Sky `#7AC4FF` | app Ocean theme `accentLight` |
| Deep | `#1A5FCC` | app Ocean theme gradient stop |
| Navy (chrome) | `#010814` | manifest `theme_color` / `<meta>` |
| Navy (art/bg) | `#020617` | painted `pageBg` |
| Display type | Sora 600 | Google Fonts |
| Body type | Hanken Grotesk 400–500 | Google Fonts |

The blue is pulled **from the live app's night/Ocean theme**, so the marketing brand and the running product are literally the same palette. Day (Celestial/gold) and Nature (green) remain as in-app alternate *themes* — the brand chrome (icon, store, social) is always Ocean blue.

## 2. Single source of truth for tokens (so it can't drift)

Today the same colours are hand-copied across **five** places that already disagree (e.g. the night page background exists as `#010814`, `#020617` and `#0a0f1f` in different files). Fix: one typed tokens file that **generates** every other surface.

```
frontend/src/theme/tokens.ts         ← the only place a hex is written
      │
      ├─ import → useThemeStyles.ts → ~87 components (unchanged)
      │
  scripts/build-tokens.mjs (prebuild)
      ├─→ frontend/src/theme/tokens.generated.css   (CSS vars per [data-theme])
      ├─→ frontend/public/site.webmanifest           (theme_color / background_color)
      ├─→ frontend/index.html                        (<meta theme-color>, critical CSS)
      └─→ frontend/public/tokens.json                (portable → TWA / design-system card)
```

- **Why TS, not JSON, as the root:** the app already consumes colours in TS (inline styles + composed gradient strings); JSON is *emitted* for the non-JS surfaces (manifest, TWA, the standalone brand card).
- **`brand` export** = the Ocean theme, and is what the manifest + Play wrapper always read, so the installable/Android chrome can never diverge from the app.
- A **CI drift-guard** fails the build if `site.webmanifest`, the `index.html` meta, and `tokens.ts` disagree.

**Phased, zero-risk migration** (no big-bang):
1. **Phase 0 — extract, no pixel change.** Lift the current `STYLES` object verbatim into `tokens.ts`; make `useThemeStyles` a thin adapter; add the generator. (Keep `night.pageBg` = `#010814` for this phase so there is literally no diff.)
2. **Phase 1 — reconcile the drift** (one reviewed change): settle night bg on `#020617` (what `theme.css` already paints via `!important`), fold the dead shadcn `.dark` tokens onto the same primitives.
3. **Phase 2 — migrate components** one file at a time: convert the ~8 files that hardcode hex in Tailwind arbitrary classes (`bg-[#010814]` → `var(--c-page-bg)`), **deleting the matching `theme.css` override in the same commit** (those overrides match on the literal hex string — rename without deleting and the day/nature themes silently break).
4. **Phase 3 — Android/Play**: feed `tokens.json` into the TWA manifest + a native `colors.xml`.

### Risk flags (do not skip)
- `theme.css` recolors day/nature by **string-matching the literal hex** in classNames (`*[class*="bg-[#010814]"]`) and the button by sniffing the inline gradient string (`button[style*="1A5FCC"]`). Both break the instant a value is centralised unless the matching selector is removed in the same change.
- `!important` page-bg rules in `theme.css` outrank the token — changing `tokens.ts` alone won't move the body background until Phase 1 reconciles `theme.css`.
- Theme keys `night`/`day`/`nature` are load-bearing (localStorage, API `user.theme`, the pre-paint script in `index.html`). Map the Ocean/Celestial/Nature **labels** only (in `THEME_META`); never rename the keys.

## 3. Wiring the brand onto the live surfaces (gated on approval)

Prerequisite (DONE): the `brand/` folder is now the blue brand — icons, maskables and both marketing graphics regenerated from the blue `breathe-app-icon.svg`; teal is gone.

Then, per surface — every touchpoint currently still shows the **old glossy orb**:

**Web (favicon + social)**
- Add `frontend/public/favicon.svg` = `breathe-app-icon.svg`; in `index.html` add `<link rel="icon" type="image/svg+xml" href="/favicon.svg">`, bump `favicon.ico?v=4`→`v=5`.
- Swap `favicon.ico`, `apple-touch-icon.png`, `icons/icon-{16,32}.png` for blue.
- Replace `og-image.jpg` with `marketing/breathe-og.png` (keep the `.jpg` name → no HTML change).
- JSON-LD `logo` (`/icons/icon-512.png`) fixes itself once the file is swapped.

**Installable PWA / Android**
- Replace `icons/icon-{16,32,192,256,512}.png` + the `.webp` push icons with blue exports.
- Point the two `maskable` manifest entries at `icon-maskable-{192,512}.png` (full-bleed, no transparent corners).
- Keep `theme_color`/`background_color` = `#010814`. Blue status-bar chrome would clash with the dark UI — blue is the icon/accent only.
- **In-app NavBar logo** (`NavBar.tsx:86-98`) is the one place the brand shows *inside* the app: replace the gradient circle with the flat `breathe-mark.svg`, coloured `ts.accent` so it stays theme-aware, drop the glow.
- Service-worker + push notification icons already point at `/icons/icon-192.*` — the file swap fixes them; bump the SW version so clients refetch.

**Play Store (new track — nothing scaffolded yet)**
- Wrap with **Bubblewrap** from `https://breatheonline.app/site.webmanifest` — it inherits the blue icons + colours automatically.
- Add `frontend/public/.well-known/assetlinks.json` (package name + Play signing SHA-256). The `.well-known/` folder already deploys (`ard.json`, `security.txt`).
- Listing assets from this folder: icon 512 = `icons/breathe-icon-512.png`; feature graphic = `marketing/breathe-feature-graphic.png`; adaptive icon = `icons/breathe-icon-maskable-512.png`; phone screenshots (1080×1920, night/blue theme) — still to capture.

## 4. Status

- **Done:** blue brand source (mark, icon, maskables, OG, feature graphic, tokens doc); this plan.
- **Next (needs your OK — touches the live app):** Section 3 web+PWA wiring, then the tokens single-source refactor (Section 2), then the Play track.
- **Still to make:** themed photography/video, line-icon set, Play screenshots.
