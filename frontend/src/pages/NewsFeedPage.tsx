// pages/NewsFeedPage.tsx — the /news feed: newest published items, paginated.
import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import NavBar from '../components/NavBar';
import ExploreTabs from '../components/ExploreTabs';
import Footer from '../components/Footer';
import ThemeBackground from '../components/ThemeBackground';
import PageSEO from '../components/PageSEO';
import { useThemeStyles } from '../hooks/useThemeStyles';
import api from '../api';
import type { NewsCard } from '../components/NewsStrip';

export default function NewsFeedPage() {
  const { t, i18n } = useTranslation();
  const ts = useThemeStyles();
  const [items, setItems]       = useState<NewsCard[]>([]);
  const [page, setPage]         = useState(1);
  const [hasMore, setHasMore]   = useState(false);
  const [loading, setLoading]   = useState(false);
  const [loaded, setLoaded]     = useState(false);

  const load = useCallback(async (p: number) => {
    setLoading(true);
    try {
      const { data } = await api.get('/news', { params: { page: p, limit: 12 } });
      setItems(prev => (p === 1 ? data.items : [...prev, ...data.items]));
      setHasMore(!!data.hasMore);
      setPage(p);
    } catch {
      /* leave whatever we have; empty state covers the no-items case */
    } finally {
      setLoading(false);
      setLoaded(true);
    }
  }, []);

  useEffect(() => { load(1); }, [load]);

  const fmtDate = (d?: string) =>
    d ? new Date(d).toLocaleDateString(i18n.language || 'en', { year: 'numeric', month: 'short', day: 'numeric' }) : '';

  return (
    <div className="relative w-full min-h-screen font-montserrat overflow-x-hidden">
      <PageSEO
        title={t('news.pageTitle', 'News & Insights — Breathe')}
        description={t('news.pageDescription', 'Fresh, original reads on breathing, meditation, sleep and the science of stress — from the Breathe team.')}
        canonical="/news"
      />
      <ThemeBackground />

      <div className="relative z-10 flex flex-col min-h-screen">
        <NavBar />
        <ExploreTabs />
        <main className="flex-1">
          <div className="max-w-5xl mx-auto px-4 pt-14 pb-20">
            <header className="text-center mb-10">
              <h1 className="text-4xl sm:text-5xl font-light" style={{ color: ts.textPrimary }}>
                {t('news.heading', 'News & Insights')}
              </h1>
              <p className="t-body mt-3 max-w-xl mx-auto" style={{ color: ts.textMuted }}>
                {t('news.subheading', 'Short, original takes on breathing, sleep, stress and the science of calm — updated regularly.')}
              </p>
            </header>

            {loaded && items.length === 0 ? (
              <div className="text-center py-16">
                <p className="t-body" style={{ color: ts.textMuted }}>
                  {t('news.empty', 'No posts yet — new reads are on the way. Check back soon.')}
                </p>
                <Link to="/learn" className="inline-block mt-4 t-body font-medium" style={{ color: ts.accentLight }}>
                  {t('news.exploreGuides', 'Explore the guides')} →
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {items.map(it => (
                  <Link
                    key={it._id}
                    to={`/news/${it.slug}`}
                    className="flex flex-col rounded-2xl p-6 transition-all hover:-translate-y-0.5"
                    style={{ background: ts.cardBg, border: `1px solid ${ts.border}` }}
                    onMouseEnter={e => (e.currentTarget.style.borderColor = ts.borderHover)}
                    onMouseLeave={e => (e.currentTarget.style.borderColor = ts.border)}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <span
                        className="t-label uppercase tracking-wider px-2 py-0.5 rounded-full"
                        style={{ color: ts.accentLight, border: `1px solid ${ts.accent}40` }}
                      >
                        {t(`news.category.${it.category}`, it.category)}
                      </span>
                      <span className="t-label" style={{ color: ts.textDim }}>{fmtDate(it.publishedAt)}</span>
                    </div>
                    <h2 className="text-lg font-semibold leading-snug mb-2" style={{ color: ts.textPrimary }}>
                      {it.title}
                    </h2>
                    <p className="t-caption leading-relaxed line-clamp-3" style={{ color: ts.textMuted }}>
                      {it.excerpt}
                    </p>
                  </Link>
                ))}
              </div>
            )}

            {hasMore && (
              <div className="text-center mt-10">
                <button
                  onClick={() => load(page + 1)}
                  disabled={loading}
                  className="px-6 py-2.5 rounded-full t-body font-medium transition-colors disabled:opacity-60"
                  style={{ color: ts.accentLight, border: `1px solid ${ts.border}` }}
                >
                  {loading ? t('news.loading', 'Loading…') : t('news.loadMore', 'Load more')}
                </button>
              </div>
            )}
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
