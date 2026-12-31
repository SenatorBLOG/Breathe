import { describe, expect, it } from 'vitest';
import { LOCALIZED_PATHS, alternates, localizePath, splitLang } from '../../seo/localePaths.mjs';
import ru from '../../seo/i18n/guides.ru.mjs';
import es from '../../seo/i18n/guides.es.mjs';
// @ts-expect-error — plain .mjs data, no type declarations
import { ROUTE_META } from '../../seo/routeMeta.mjs';
// @ts-expect-error — plain .mjs, no type declarations
import { buildSitemapXml } from '../../seo/sitemap.mjs';

const meta = ROUTE_META as Record<string, { title: string; description: string; links: [string, string][] }>;

describe('language addresses', () => {
  it('goes both ways', () => {
    for (const base of LOCALIZED_PATHS) {
      for (const lang of ['en', 'ru', 'es']) {
        expect(splitLang(localizePath(lang, base))).toEqual({ lang, base });
      }
    }
  });

  it('leaves pages without a translation alone', () => {
    expect(localizePath('ru', '/faq')).toBe('/faq');
    expect(alternates('/faq')).toEqual([]);
    expect(splitLang('/running')).toEqual({ lang: 'en', base: '/running' });
  });

  it('has a translated guide behind every address', () => {
    const guides = LOCALIZED_PATHS.filter(p => p !== '/').sort();
    expect(Object.keys(ru).sort()).toEqual(guides);
    expect(Object.keys(es).sort()).toEqual(guides);
  });
});

describe('static pages', () => {
  it('have their own title and description', () => {
    const all = Object.values(meta);
    expect(new Set(all.map(m => m.title)).size).toBe(all.length);
    expect(new Set(all.map(m => m.description)).size).toBe(all.length);
  });

  it('link only to pages that exist', () => {
    for (const [route, m] of Object.entries(meta)) {
      for (const [, href] of m.links ?? []) expect(meta[href], `${route} → ${href}`).toBeDefined();
    }
  });

  it('are all in the sitemap, with every language', () => {
    const xml = buildSitemapXml() as string;
    for (const route of Object.keys(meta)) expect(xml).toContain(`<loc>https://breatheonline.app${route}</loc>`);
    expect(xml.match(/hreflang="ru"/g)).toHaveLength(LOCALIZED_PATHS.length * 3);
  });
});
