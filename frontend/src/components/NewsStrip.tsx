// components/NewsStrip.tsx
//
// Compact "Latest" strip for the home page: the 3 newest published news items.
// Renders nothing until the bot has published something, so it never shows an
// empty shell. Controlled by NEWS_FEED_ENABLED.
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useThemeStyles } from '../hooks/useThemeStyles';
import api from '../api';
import { NEWS_FEED_ENABLED } from '../config/features';

export interface NewsCard {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  tags?: string[];
  publishedAt?: string;
}

export default function NewsStrip() {
  const { t, i18n } = useTranslation();
  const ts = useThemeStyles();
  const [items, setItems] = useState<NewsCard[]>([]);

  useEffect(() => {
    if (!NEWS_FEED_ENABLED) return;
    let alive = true;
    api.get('/news', { params: { limit: 3 } })
      .then(({ data }) => { if (alive) setItems(data?.items || []); })
      .catch(() => { /* feed is best-effort on the home page */ });
    return () => { alive = false; };
  }, []);

  if (!NEWS_FEED_ENABLED || items.length === 0) return null;

  const fmtDate = (d?: string) =>
    d ? new Date(d).toLocaleDateString(i18n.language || 'en', { month: 'short', day: 'numeric' }) : '';

  return (
    <section className="w-full px-4 py-12 sm:py-16">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-end justify-between mb-6 gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-light" style={{ color: ts.textPrimary }}>
              {t('news.latestTitle', 'Latest from Breathe')}
            </h2>
            <p className="t-caption mt-1" style={{ color: ts.textMuted }}>
              {t('news.latestSubtitle', 'Fresh reads on breathing, sleep and the science of calm.')}
            </p>
          </div>
          <Link
            to="/news"
            className="t-caption font-medium whitespace-nowrap transition-opacity hover:opacity-80"
            style={{ color: ts.accentLight }}
          >
            {t('news.viewAll', 'View all')} →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {items.map(it => (
            <Link
              key={it._id}
              to={`/news/${it.slug}`}
              className="flex flex-col rounded-2xl p-5 transition-all hover:-translate-y-0.5"
              style={{ background: ts.cardBg, border: `1px solid ${ts.border}` }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = ts.borderHover)}
              onMouseLeave={e => (e.currentTarget.style.borderColor = ts.border)}
            >
              <span
                className="self-start t-label uppercase tracking-wider px-2 py-0.5 rounded-full mb-3"
                style={{ color: ts.accentLight, border: `1px solid ${ts.accent}40` }}
              >
                {t(`news.category.${it.category}`, it.category)}
              </span>
              <h3 className="t-body font-semibold leading-snug mb-2" style={{ color: ts.textPrimary }}>
                {it.title}
              </h3>
              <p className="t-caption leading-relaxed line-clamp-3 flex-1" style={{ color: ts.textMuted }}>
                {it.excerpt}
              </p>
              <span className="t-label mt-3" style={{ color: ts.textDim }}>
                {fmtDate(it.publishedAt)}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
