import guides from '../../../seo/i18n/guides.ru.mjs';
import LocalizedGuide from './LocalizedGuide';

export default function RuGuidePage() {
  return <LocalizedGuide guides={guides} />;
}
