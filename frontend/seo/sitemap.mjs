// seo/sitemap.mjs
//
// Build-time sitemap generator. The sitemap is derived from the SAME source of
// truth as the prerender shells (ROUTE_META in routeMeta.mjs) plus a small,
// explicit list of indexable app/legal routes that don't get a content shell.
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

const SITE = 'https://breatheonline.app';

// Indexable routes that are NOT content shells in ROUTE_META but still belong in
// the sitemap. Keep in sync with the public routes in src/App.tsx. Deliberately
// EXCLUDED: auth/account pages (/profile, /login, /signup, /onboarding, …),
// noindex pages, dynamic detail routes (/news/:slug has its own API sitemap;
// /community/post/:id is not individually listed), and every Navigate redirect.
const EXTRA_ROUTES = [
  { path: '/',              priority: '1.0',  changefreq: 'weekly'  },
  { path: '/community',     priority: '0.85', changefreq: 'daily'   },
  { path: '/globe',         priority: '0.70', changefreq: 'weekly'  },
  { path: '/music-library', priority: '0.70', changefreq: 'monthly' },
  { path: '/support',       priority: '0.50', changefreq: 'monthly' },
  { path: '/privacy',       priority: '0.30', changefreq: 'yearly'  },
  { path: '/terms',         priority: '0.30', changefreq: 'yearly'  },
];

// priority/changefreq for the content routes defined in ROUTE_META.
function contentMeta(route) {
  if (route === '/breathing' || route === '/learn' || route === '/meditation') return { priority: '0.90', changefreq: 'weekly' };
  if (route === '/news') return { priority: '0.80', changefreq: 'daily' };
  if (route === '/faq') return { priority: '0.70', changefreq: 'monthly' };
  // Guide pages: /breathing/*, /sleep/*, /science/*
  return { priority: '0.80', changefreq: 'monthly' };
}

export function buildSitemapXml() {
  const seen = new Set();
  const urls = [];
  const push = (loc, priority, changefreq) => {
    if (seen.has(loc)) return;
    seen.add(loc);
    urls.push(
      `  <url>\n    <loc>${SITE}${loc}</loc>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`,
    );
  };

  // App/legal routes first (home at the top), then every content shell.
  for (const r of EXTRA_ROUTES) push(r.path, r.priority, r.changefreq);
  for (const route of Object.keys(ROUTE_META)) {
    const m = contentMeta(route);
    push(route, m.priority, m.changefreq);
  }

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

// Writes build/sitemap.xml and returns the number of URLs written.
export function writeSitemap(outDir) {
  const xml = buildSitemapXml();
  fs.writeFileSync(path.join(outDir, 'sitemap.xml'), xml, 'utf8');
  return (xml.match(/<url>/g) || []).length;
}
