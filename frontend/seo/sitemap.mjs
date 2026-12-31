// seo/sitemap.mjs
//
// Build-time sitemap generator. The sitemap is derived from the SAME source of
// truth as the prerender shells (ROUTE_META in routeMeta.mjs).
//
// Why this replaced the old hand-maintained public/sitemap.xml: that file drifted
// from routeMeta.mjs — e.g. /news had a prerendered shell but was never added to
// the sitemap, so Google had no sitemap signal for it. Generating from ROUTE_META
// means every content route that ships a shell is automatically in the sitemap,
// and the two can never fall out of sync again.
//
// lastmod is intentionally omitted: we can't track per-page modification time
// accurately, and stamping every URL with the build date on each deploy is a
// false freshness signal that Google learns to ignore. Google's own guidance is
// to omit lastmod rather than fake it. changefreq/priority are advisory only.
import fs from 'node:fs';
import path from 'node:path';
import { ROUTE_META } from './routeMeta.mjs';
import { SITE, alternates, splitLang } from './localePaths.mjs';


// Every route in ROUTE_META is public and indexable. Left out on purpose:
// account pages, noindex pages, redirects, and dynamic pages (/news/:slug has
// its own sitemap in the API).
const OWN = {
  '/': ['1.0', 'weekly'],
  '/community': ['0.85', 'daily'],
  '/globe': ['0.70', 'weekly'],
  '/music-library': ['0.70', 'monthly'],
  '/support': ['0.50', 'monthly'],
  '/privacy': ['0.30', 'yearly'],
  '/terms': ['0.30', 'yearly'],
  '/breathing': ['0.90', 'weekly'],
  '/learn': ['0.90', 'weekly'],
  '/meditation': ['0.90', 'weekly'],
  '/news': ['0.80', 'daily'],
  '/faq': ['0.70', 'monthly'],
};

export function buildSitemapXml() {
  const urls = Object.keys(ROUTE_META).map((route) => {
    const [priority, changefreq] = OWN[splitLang(route).base] ?? ['0.80', 'monthly'];
    const langs = alternates(route)
      .map((a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${a.href}"/>\n`)
      .join('');
    return `  <url>\n    <loc>${SITE}${route}</loc>\n${langs}    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
}

// Writes build/sitemap.xml and returns the number of URLs written.
export function writeSitemap(outDir) {
  const xml = buildSitemapXml();
  fs.writeFileSync(path.join(outDir, 'sitemap.xml'), xml, 'utf8');
  return (xml.match(/<url>/g) || []).length;
}
