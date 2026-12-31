// Renders a /ru/… or /es/… guide from seo/i18n. Any other address is a 404.
import { useLocation } from 'react-router-dom';
import GuideLayout, { type GuideProps } from '../../components/GuideLayout';
import { localizePath, splitLang } from '../../../seo/localePaths.mjs';
import NotFoundPage from '../NotFoundPage';

export default function LocalizedGuide({ guides }: { guides: Record<string, GuideProps> }) {
  const { lang, base } = splitLang(useLocation().pathname);
  const guide = guides[base];
  if (!guide) return <NotFoundPage />;
  return (
    <GuideLayout
      {...guide}
      lang={lang}
      seo={{ ...guide.seo, canonical: localizePath(lang, base) }}
      related={guide.related.map(r => ({ ...r, href: localizePath(lang, r.href) }))}
    />
  );
}
