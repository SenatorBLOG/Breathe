// src/components/AdSlot.tsx
// Single shared ad slot used across the site.
//   - ADS_ENABLED off          -> renders nothing (no empty boxes).
//   - real AdSense configured  -> renders a Google AdSense <ins> unit.
//   - otherwise (or house=true) -> renders the first-party "built by" house card.
import { useEffect } from 'react';
import { Github, Linkedin, ArrowUpRight } from 'lucide-react';
import { useThemeStyles } from '../hooks/useThemeStyles';
import { ADS_ENABLED } from '../config/features';
import { ADSENSE_CLIENT, ADSENSE_SLOT, adsenseReady, HOUSE_AD } from '../config/ads';

declare global {
  interface Window { adsbygoogle?: Record<string, unknown>[]; }
}

let scriptInjected = false;
function ensureAdSenseScript() {
  if (scriptInjected || typeof document === 'undefined' || !ADSENSE_CLIENT) return;
  scriptInjected = true;
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
  s.crossOrigin = 'anonymous';
  document.head.appendChild(s);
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
  const sizeCls = className || (tall ? 'h-40 sm:h-48' : 'h-20 sm:h-24');
  const showRealAd = ADS_ENABLED && !house && adsenseReady;

  useEffect(() => {
    if (!showRealAd) return;
    ensureAdSenseScript();
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* AdSense not ready yet — the unit fills once the script loads. */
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
  const heading = house ? HOUSE_AD.builderName : HOUSE_AD.title;
  const sub = house ? HOUSE_AD.builderTagline : HOUSE_AD.tagline;
  const links = [
    HOUSE_AD.github && { href: HOUSE_AD.github, label: 'GitHub', Icon: Github },
    house && HOUSE_AD.linkedin && { href: HOUSE_AD.linkedin, label: 'LinkedIn', Icon: Linkedin },
    house && HOUSE_AD.portfolio && { href: HOUSE_AD.portfolio, label: 'Portfolio', Icon: ArrowUpRight },
  ].filter(Boolean) as { href: string; label: string; Icon: typeof Github }[];

  return (
    <div
      className={`flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-xl px-4 ${sizeCls}`}
      style={{ border: `1px solid ${ts.border}`, backgroundColor: `${ts.cardBg}80` }}
      aria-label="About Breathe"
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
