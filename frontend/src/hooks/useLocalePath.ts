import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { localizePath } from '../../seo/localePaths.mjs';

/** Points a link at the reader's language when that page is translated. */
export function useLocalePath() {
  const { i18n } = useTranslation();
  const lang = i18n.language || 'en';
  return useCallback((path: string) => localizePath(lang, path), [lang]);
}
