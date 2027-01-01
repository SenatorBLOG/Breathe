// Which pages have their own address in Russian and Spanish (/ru/…, /es/…).
// Used by the app (links, language switch, <link hreflang>) and by the build
// (static pages, sitemap), so all of them always agree.
export const SITE = 'https://breatheonline.app';
export const LANGS = ['en', 'ru', 'es'];

/** English addresses that also exist under /ru and /es. */
export const LOCALIZED_PATHS = [
  '/',
  '/meditation',
  '/breathing/box-breathing',
  '/breathing/4-7-8',
  '/breathing/anxiety',
  '/breathing/belly-breathing',
  '/breathing/focus',
  '/sleep/breathwork-for-deep-sleep',
];

const clean = (path) => (path.length > 1 ? path.replace(/\/+$/, '') : path) || '/';

/** '/ru/meditation' → { lang: 'ru', base: '/meditation' } */
export function splitLang(path) {
  const m = /^\/(ru|es)(\/.*)?$/.exec(clean(path));
  return m ? { lang: m[1], base: m[2] || '/' } : { lang: 'en', base: clean(path) };
}

/** The address of a page in this language, or the same path if it has no translation. */
export function localizePath(lang, path) {
  const { base } = splitLang(path);
  const code = (lang || 'en').slice(0, 2);
  if (!LOCALIZED_PATHS.includes(base) || !['ru', 'es'].includes(code)) return base;
  return base === '/' ? `/${code}` : `/${code}${base}`;
}

/** hreflang links for a page. Empty when it exists in English only. */
export function alternates(path) {
  const { base } = splitLang(path);
  if (!LOCALIZED_PATHS.includes(base)) return [];
  return [
    ...LANGS.map((l) => ({ hreflang: l, href: SITE + localizePath(l, base) })),
    { hreflang: 'x-default', href: SITE + base },
  ];
}
