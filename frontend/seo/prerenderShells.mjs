// seo/prerenderShells.mjs
//
// Vite plugin: after the bundle is written, generate a dedicated static
// index.html for every content route in routeMeta.mjs. Each shell carries
// the route's real <title>, description, canonical, Open Graph / Twitter
// tags, and JSON-LD in <head>, plus a crawler-visible <noscript> content
// block. Vercel serves these static files directly (filesystem beats the SPA
// rewrite), so crawlers — including the many that never run JS — finally see
// per-page metadata and content instead of one generic empty shell.
//
// The text itself comes from the app: seo/renderPages.mjs renders the pages in
// Node, no headless browser. If that ever fails, the short text from
// routeMeta.mjs is used and the build still succeeds.
import fs from 'node:fs';
import path from 'node:path';
import { ROUTE_META } from './routeMeta.mjs';
import { writeSitemap } from './sitemap.mjs';
import { renderPages } from './renderPages.mjs';
import { SITE, alternates } from './localePaths.mjs';

const OG_LOCALE = { en: 'en_US', ru: 'ru_RU', es: 'es_ES' };

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function fullTitle(title) {
  return title.includes('Breathe') ? title : `${title} | Breathe`;
}

function buildHead(template, route, meta) {
  const url = `${SITE}${route}`;
  const title = esc(fullTitle(meta.title));
  const desc = esc(meta.description);
  let html = template;

  // <title>
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`);
  // meta description
  html = html.replace(
    /<meta name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${desc}" />`,
  );
  // OG + Twitter — rewrite url/title/description to this page
  html = html
    .replace(/(<meta property="og:url"\s+content=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta property="og:title"\s+content=")[^"]*(")/, `$1${title}$2`)
    .replace(/(<meta property="og:description"\s+content=")[^"]*(")/, `$1${desc}$2`)
    .replace(/(<meta name="twitter:url"\s+content=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta name="twitter:title"\s+content=")[^"]*(")/, `$1${title}$2`)
    .replace(/(<meta name="twitter:description"\s+content=")[^"]*(")/, `$1${desc}$2`);

  // Canonical (index.html has none) + per-page JSON-LD, injected before </head>
  const jsonLd = (meta.jsonLd || [])
    .map((obj) => `<script type="application/ld+json">${JSON.stringify(obj)}</script>`)
    .join('\n    ');
  const langs = alternates(route)
    .map((a) => `<link rel="alternate" hreflang="${a.hreflang}" href="${a.href}" />\n    `)
    .join('');
  html = html.replace('</head>', () => `<link rel="canonical" href="${url}" />\n    ${langs}${jsonLd}\n  </head>`);

  // Language of the page
  const lang = meta.lang ?? 'en';
  if (lang !== 'en') {
    html = html
      .replace('<html lang="en">', `<html lang="${lang}">`)
      .replace(/(<meta property="og:locale"\s+content=")[^"]*(")/, `$1${OG_LOCALE[lang]}$2`)
      .replace(`<meta property="og:locale:alternate" content="${OG_LOCALE[lang]}" />`, '<meta property="og:locale:alternate" content="en_US" />');
  }

  // data-rh lets PageSEO replace these tags in the browser instead of adding
  // a second copy next to them.
  html = html
    .replace(/<meta (?=(?:name="(?:description|twitter:title|twitter:description)"|property="og:(?:url|title|description|locale|locale:alternate)"))/g, '<meta data-rh="true" ')
    .replace(/<link (?=rel="(?:canonical|alternate)")/g, '<link data-rh="true" ');

  return html;
}

const ABOUT = {
  en: 'Breathe is a free guided breathing and meditation web app: no download, works in your browser. Turn on JavaScript for the guided session.',
  ru: 'Breathe — бесплатный сайт с дыхательными упражнениями и медитацией. Работает в браузере, скачивать ничего не нужно. Для занятия с подсказками включите JavaScript.',
  es: 'Breathe es una web gratuita de respiración guiada y meditación. Funciona en el navegador, sin descargas. Activa JavaScript para la sesión guiada.',
};

function buildNoscript(meta, text) {
  // Shown only without JavaScript, and read by crawlers that do not run it.
  const links = (meta.links || [])
    .map(([label, href]) => `<a href="${esc(href)}">${esc(label)}</a>`)
    .join(' · ');
  // Some pages keep their heading outside <main>.
  const body = text?.includes('<h1>') ? text : `<h1>${esc(meta.h1)}</h1><p>${esc(meta.intro)}</p>${text ?? ''}`;
  return `<noscript>
      <style>.ns{max-width:680px;margin:0 auto;padding:48px 24px;color:#B8D9FF;font:16px/1.7 ui-sans-serif,system-ui,sans-serif;background:#010814}.ns h1,.ns h2,.ns h3{color:#fff;font-weight:500;line-height:1.3;margin:28px 0 8px}.ns p{margin:8px 0}.ns a{color:#7AC4FF}</style>
      <div class="ns">
        ${body}
        <p>${links}</p>
        <p>${ABOUT[meta.lang ?? 'en']} <a href="https://www.instagram.com/breatheonline.app/">Instagram</a></p>
      </div>
    </noscript>`;
}

export function prerenderShells() {
  return {
    name: 'prerender-seo-shells',
    apply: 'build',
    enforce: 'post',
    async closeBundle() {
      const outDir = path.resolve(process.cwd(), 'build');
      const templatePath = path.join(outDir, 'index.html');
      if (!fs.existsSync(templatePath)) {
        this.warn?.('prerender-seo-shells: build/index.html not found, skipping');
        return;
      }
      const template = fs.readFileSync(templatePath, 'utf8');

      // Addresses without a file of their own (/news/:slug, /community/post/:id)
      // get the untouched template through the rewrite in vercel.json. Giving
      // them the home page would also give them its canonical link.
      fs.writeFileSync(path.join(outDir, 'app.html'), template, 'utf8');

      let texts = {};
      try {
        texts = await renderPages(Object.keys(ROUTE_META));
      } catch (e) {
        this.warn?.(`prerender-seo-shells: pages not rendered, using short texts (${e.message})`);
      }

      let written = 0;
      for (const [route, meta] of Object.entries(ROUTE_META)) {
        let html = buildHead(template, route, meta);
        // Replace the BODY noscript (the "needs JavaScript" block — it opens
        // with a <style>), not the earlier font-fallback <noscript><link>.
        const bodyNoscript = /<noscript>\s*<style>[\s\S]*?<\/noscript>/;
        if (!bodyNoscript.test(html)) {
          throw new Error(`prerender-seo-shells: body <noscript> not found for ${route}`);
        }
        html = html.replace(bodyNoscript, () => buildNoscript(meta, texts[route]));

        const dir = path.join(outDir, route.replace(/^\//, ''));
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
        written++;
      }
      // Generate sitemap.xml from the same source of truth (ROUTE_META) so it
      // can never drift from the shells that actually ship. Overwrites the
      // Vite-copied public copy if one exists.
      const sitemapUrls = writeSitemap(outDir);

      // eslint-disable-next-line no-console
      console.log(
        `\n  prerender-seo-shells: wrote ${written} static pages (${Object.keys(texts).length} with full text) + sitemap.xml (${sitemapUrls} urls)`,
      );
    },
  };
}
