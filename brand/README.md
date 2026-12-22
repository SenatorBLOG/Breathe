# Breathe — brand assets

The marketing / promotional brand for Breathe. Flat, modern, one accent (Breath Blue), no gradients or gloss. The palette is taken straight from the live app's Ocean (night) theme, so the brand and the product read as one. This folder is the source; the full, browsable brand system (tokens, brand book, cover) lives here:

**Brand system:** https://claude.ai/artifact/JByCZ8zrJa7WQh3hegwP35

## The mark

An open breath ring with a centre orb — the in-app breathing animation distilled to one flat symbol. Gap at the top = breath entering. Single-ink, scales to 16px.

## Tokens

Pulled from `frontend/src/hooks/useThemeStyles.ts` (Ocean/night theme) so brand == product.

| Token | Light | Dark | Use |
|---|---|---|---|
| Ink | `#0A1526` | `#EEF5FF` | Text, the mark on light |
| Breath Blue | `#3A82F7` | `#3A82F7` | The one accent (`accent`) |
| Blue Deep | `#1A5FCC` | `#1A5FCC` | Accent text, pressed, deep stop (`btnGradient`) |
| Sky | `#7AC4FF` | `#7AC4FF` | Light blue — secondary / highlights (`accentLight`) |
| Mist | `#D6E8FF` | `#0E2545` | Soft tint |
| Navy | `#F5F8FF` | `#020617` | Page background (`pageBg`) |
| Slate | `#51708F` | `#7AABCC` | Secondary text |

> Note: the app serves `#010814` as the PWA `theme_color`/`background_color` and `<meta theme-color>` (navy chrome); `#020617` is the painted page background. Both are "the brand navy" — use `#020617` for art backgrounds, `#010814` for app/manifest chrome.

**Type:** Sora (display + wordmark, 600) · Hanken Grotesk (body, 400–500). Both on Google Fonts.

## Files

```
breathe-mark.svg          ring + orb, single ink (currentColor)
breathe-wordmark.svg      lowercase "breathe" in Sora
breathe-lockup.svg        mark + wordmark (default signature)
breathe-app-icon.svg      white mark on a blue tile — favicon/PWA/store/avatar
icons/breathe-icon-*.png            rasterised app icon: 16, 32, 48, 180, 192, 512, 1024
icons/breathe-icon-maskable-*.png   full-bleed Android maskable: 192, 512 (no rounded corners)
marketing/breathe-og.png            1200×630 social / OG hero (light)
marketing/breathe-feature-graphic.png  1024×500 Play Store feature graphic (dark navy)
```

All PNGs are the **blue** brand (`#3A82F7`). The maskable variants fill the full square (mark inside the 80% safe zone) for Android adaptive icons — the regular tiles have rounded corners and would show transparent corners inside a launcher mask.

## How to apply (proposed — not yet wired in)

Nothing in the live app has been changed yet. See `BRAND_SYSTEM.md` in this folder for the full web ↔ PWA ↔ Play convergence plan. In short, when approved:

- **Favicon / browser icon:** add `breathe-app-icon.svg` as `frontend/public/favicon.svg`; swap `icons/icon-{16,32}.png`, `favicon.ico`, `apple-touch-icon.png` for the blue equivalents.
- **PWA icons:** replace `frontend/public/icons/icon-{16,32,192,256,512}.png` with the blue exports; point the two `maskable` manifest entries at the new `icon-maskable-{192,512}.png`.
- **Manifest colours:** keep `theme_color`/`background_color` = `#010814` (navy chrome) — blue is the icon/accent, not the dark-UI chrome.
- **OG / social image:** replace `frontend/public/og-image.jpg` with `marketing/breathe-og.png`.
- **In-app NavBar logo:** swap the CSS gradient circle for the flat `breathe-mark.svg`, coloured with the theme accent (`ts.accent`).
- **GitHub repo:** add `marketing/breathe-og.png` to the README header.

## Still to do

- Photography / video (ocean · celestial · nature) in this one style — to generate and curate together.
- Icon set (sleep, stress, focus + the three themes) as single-ink line icons.
- Play Store screenshots (night/blue theme, 1080×1920) — none exist yet.
- TWA wrap (Bubblewrap) + `.well-known/assetlinks.json` when the Play listing is built.
