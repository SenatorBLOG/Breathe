// src/components/ExploreTabs.tsx
//
// Secondary tab bar that unites the three "Explore" surfaces — the guide
// library (/learn), the community feed (/community) and the news feed (/news) —
// under one navigation experience. Rendered directly beneath <NavBar /> on each
// of those three index pages. The underlying routes are unchanged, so SEO,
// prerender shells, canonicals, sitemap and external links all stay valid.
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Users, Newspaper } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useThemeStyles } from '../hooks/useThemeStyles';

const TABS = [
  { key: 'guides',    to: '/learn',     Icon: BookOpen  },
  { key: 'community', to: '/community', Icon: Users     },
  { key: 'news',      to: '/news',      Icon: Newspaper },
] as const;

export default function ExploreTabs() {
  const { t } = useTranslation();
  const ts = useThemeStyles();
  const { pathname } = useLocation();

  const isActive = (to: string) => pathname === to || pathname.startsWith(`${to}/`);

  return (
    <div
      className="sticky top-14 sm:top-16 z-40 w-full"
      style={{
        background: `${ts.navBg}B0`,
        backdropFilter: 'blur(12px)',
        borderBottom: `1px solid ${ts.border}`,
      }}
    >
      <nav
        aria-label={t('nav.explore', 'Explore')}
        className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center gap-1 sm:gap-2 overflow-x-auto scrollbar-hide"
      >
        {TABS.map(({ key, to, Icon }) => {
          const active = isActive(to);
          return (
            <Link
              key={key}
              to={to}
              aria-current={active ? 'page' : undefined}
              className="relative flex items-center gap-2 px-3 sm:px-4 py-3 t-body tracking-wide whitespace-nowrap transition-colors duration-200"
              style={{ color: active ? ts.accentLight : ts.textSecondary }}
              onMouseEnter={e => { if (!active) e.currentTarget.style.color = ts.textPrimary; }}
              onMouseLeave={e => { if (!active) e.currentTarget.style.color = ts.textSecondary; }}
            >
              <Icon size={15} className="flex-shrink-0" />
              {t(`explore.tabs.${key}`, key)}
              <span
                className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full transition-all duration-300"
                style={{
                  background: active ? ts.accent : 'transparent',
                  boxShadow: active ? `0 0 10px ${ts.accent}80` : 'none',
                }}
              />
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
