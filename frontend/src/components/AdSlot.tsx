// src/components/AdSlot.tsx
// Single shared ad slot used across the site.
//   - ADS_ENABLED off          -> renders nothing (no empty boxes).
//   - real AdSense configured  -> renders a Google AdSense <ins> unit.
//   - otherwise (or house=true) -> renders the first-party "built by" house card.
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Github, Linkedin, ArrowUpRight } from 'lucide-react';
import { useThemeStyles } from '../hooks/useThemeStyles';
import { ADS_ENABLED } from '../config/features';
import { ADSENSE_CLIENT, ADSENSE_SLOT, adsenseReady, HOUSE_AD } from '../config/ads';

declare global {
  interface Window { adsbygoogle?: Record<string, unknown>[]; }
}

interface AdSlotProps {
  /** Legacy label from the old placeholders; kept for call-site compatibility. */
  label?: string;
  className?: string;
  /** Taller default height when no className is given. */
  tall?: boolean;
  /** Force the first-party house card even when AdSense is live. */
  house?: boolean;
}

export default function AdSlot({ className = '', tall = false, house = false }: AdSlotProps) {
  const ts = useThemeStyles();
  const { t } = useTranslation();
  const sizeCls = className || (tall ? 'h-40 sm:h-48' : 'h-20 sm:h-24');
  const showRealAd = ADS_ENABLED && !house && adsenseReady;

  useEffect(() => {
    if (!showRealAd) return;
    // The AdSense loader lives in index.html; just request a fill for this unit.
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* loader not ready yet — the unit fills once adsbygoogle.js loads. */
    }
  }, [showRealAd]);

  if (!ADS_ENABLED) return null;

  if (showRealAd) {
    return (
      <div className={`overflow-hidden rounded-xl ${sizeCls}`}>
        <ins
          className="adsbygoogle"
          style={{ display: 'block', width: '100%', height: '100%' }}
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={ADSENSE_SLOT}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    );
  }

  // First-party house card: neutral brand strip by default, richer maker card
  // on a slot marked `house`.
  const heading = house ? t('house.builder', { name: HOUSE_AD.builderName }) : HOUSE_AD.title;
  const sub = t(house ? 'house.role' : 'house.tagline');
  const links = [
    HOUSE_AD.github && { href: HOUSE_AD.github, label: 'GitHub', Icon: Github },
    house && HOUSE_AD.linkedin && { href: HOUSE_AD.linkedin, label: 'LinkedIn', Icon: Linkedin },
    house && HOUSE_AD.portfolio && { href: HOUSE_AD.portfolio, label: t('house.portfolio'), Icon: ArrowUpRight },
  ].filter(Boolean) as { href: string; label: string; Icon: typeof Github }[];

  // The slot sizes are fixed heights made for ads. Text in three languages can
  // need more room on a phone, so here the height is only a minimum.
  const fixedHeight = sizeCls.match(/(?:^|\s)h-(\d+)/)?.[1];

  return (
    <div
      className={`flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-xl px-4 py-2 ${sizeCls}`}
      style={{ ...(fixedHeight && { height: 'auto', minHeight: `${Number(fixedHeight) / 4}rem` }), border: `1px solid ${ts.border}`, backgroundColor: `${ts.cardBg}80` }}
      aria-label={t('house.about')}
    >
      <span className="t-caption font-medium" style={{ color: ts.textPrimary }}>
        {heading}
      </span>
      <span className="t-caption" style={{ color: ts.textMuted }}>
        {sub}
      </span>
      {links.map(({ href, label, Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg t-caption transition-all hover:scale-105"
          style={{ color: ts.accent, border: `1px solid ${ts.border}` }}
        >
          <Icon size={13} />
          {label}
        </a>
      ))}
    </div>
  );
}
