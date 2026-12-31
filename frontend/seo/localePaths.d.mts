export const SITE: string;
export const LANGS: string[];
export const LOCALIZED_PATHS: string[];
export function splitLang(path: string): { lang: 'en' | 'ru' | 'es'; base: string };
export function localizePath(lang: string, path: string): string;
export function alternates(path: string): { hreflang: string; href: string }[];
