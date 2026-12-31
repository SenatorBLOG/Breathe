import { FaInstagram } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { useThemeStyles } from '../hooks/useThemeStyles';
import { INSTAGRAM_URL } from '../config/social';

export default function InstagramCard({ className = '' }: { className?: string }) {
  const { t } = useTranslation();
  const ts = useThemeStyles();

  return (
    <div
      className={`rounded-2xl p-5 border flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left ${className}`}
      style={{ backgroundColor: ts.cardBg, borderColor: ts.border }}
    >
      <FaInstagram size={24} className="flex-shrink-0" style={{ color: ts.accent }} aria-hidden="true" />
      <div className="flex-1">
        <p className="t-body font-medium" style={{ color: ts.textSecondary }}>{t('instagram.title')}</p>
        <p className="t-caption mt-0.5 leading-relaxed" style={{ color: ts.textMuted }}>{t('instagram.desc')}</p>
      </div>
      <a
        href={INSTAGRAM_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="px-4 py-2 rounded-xl t-caption transition-all flex-shrink-0"
        style={{ color: ts.textSecondary, border: `1px solid ${ts.border}` }}
      >
        {t('instagram.open')}
      </a>
    </div>
  );
}
