// pages/NewsItemPage.tsx — a single /news/:slug article.
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import NavBar from '../components/NavBar';
import Footer from '../components/Footer';
import ThemeBackground from '../components/ThemeBackground';
import PageSEO from '../components/PageSEO';
import { useThemeStyles } from '../hooks/useThemeStyles';
import api from '../api';

interface NewsFull {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  category: string;
  tags?: string[];
  sourceName?: string;
  sourceUrl?: string;
  publishedAt?: string;
}

export default function NewsItemPage() {
  const { slug } = useParams();
  const { t, i18n } = useTranslation();
  const ts = useThemeStyles();
  const [item, setItem]     = useState<NewsFull | null>(null);
  const [status, setStatus] = useState<'loading' | 'ok' | 'notfound'>('loading');

  useEffect(() => {
    let alive = true;
    setStatus('loading');
    api.get(`/news/${slug}`)
      .then(({ data }) => { if (alive) { setItem(data.item); setStatus('ok'); } })
      .catch(() => { if (alive) setStatus('notfound'); });
    return () => { alive = false; };
  }, [slug]);

  const fmtDate = (d?: string) =>
    d ? new Date(d).toLocaleDateString(i18n.language || 'en', { year: 'numeric', month: 'long', day: 'numeric' }) : '';

  const paragraphs = (item?.body || '')
    .split(/\n{2,}/)
    .map(p => p.replace(/\s*\n\s*/g, ' ').trim())
    .filter(Boolean);

  return (
    <div className="relative w-full min-h-screen font-montserrat overflow-x-hidden">
      <PageSEO
        title={item ? `${item.title} — Breathe` : t('news.heading', 'News & Insights')}
        description={item?.excerpt || t('news.pageDescription', 'Fresh, original reads on breathing, meditation, sleep and the science of stress.')}
        canonical={`/news/${slug}`}
        noIndex={status === 'notfound'}
      />
      <ThemeBackground />

      <div className="relative z-10 flex flex-col min-h-screen">
        <NavBar />
        <main className="flex-1">
          <article className="max-w-2xl mx-auto px-4 pt-14 pb-20">
            <Link to="/news" className="t-caption font-medium" style={{ color: ts.accentLight }}>
              ← {t('news.backToNews', 'All news')}
            </Link>

            {status === 'loading' && (
              <p className="mt-10 t-body" style={{ color: ts.textMuted }}>{t('news.loading', 'Loading…')}</p>
            )}

            {status === 'notfound' && (
              <div className="mt-10">
                <h1 className="text-2xl font-light" style={{ color: ts.textPrimary }}>
                  {t('news.notFound', 'This post was not found')}
                </h1>
                <Link to="/news" className="inline-block mt-4 t-body font-medium" style={{ color: ts.accentLight }}>
                  {t('news.backToNews', 'All news')} →
                </Link>
              </div>
            )}

            {status === 'ok' && item && (
              <>
                <div className="flex items-center gap-2 mt-6 mb-4">
                  <span
                    className="t-label uppercase tracking-wider px-2 py-0.5 rounded-full"
                    style={{ color: ts.accentLight, border: `1px solid ${ts.accent}40` }}
                  >
                    {t(`news.category.${item.category}`, item.category)}
                  </span>
                  <span className="t-label" style={{ color: ts.textDim }}>{fmtDate(item.publishedAt)}</span>
                </div>

                <h1 className="text-3xl sm:text-4xl font-light leading-tight mb-6" style={{ color: ts.textPrimary }}>
                  {item.title}
                </h1>

                <div className="space-y-5">
                  {paragraphs.map((p, i) => (
                    <p key={i} className="text-base leading-relaxed" style={{ color: ts.textSecondary }}>
                      {p}
                    </p>
                  ))}
                </div>

                {item.sourceName && (
                  <p className="mt-10 pt-6 t-caption" style={{ color: ts.textDim, borderTop: `1px solid ${ts.border}` }}>
                    {t('news.inspiredBy', 'Inspired by reporting from')}{' '}
                    {item.sourceUrl ? (
                      <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer nofollow"
                         style={{ color: ts.accentLight }}>
                        {item.sourceName}
                      </a>
                    ) : (
                      <span style={{ color: ts.textMuted }}>{item.sourceName}</span>
                    )}
                    . {t('news.originalNote', 'Written in our own words.')}
                  </p>
                )}

                <div className="mt-10">
                  <Link
                    to="/breathing"
                    className="inline-block px-6 py-3 rounded-full t-body font-medium text-white transition-transform hover:scale-[1.03]"
                    style={{ background: ts.btnGradient, boxShadow: ts.btnShadow }}
                  >
                    {t('news.tryBreathing', 'Try a guided breath')} →
                  </Link>
                </div>
              </>
            )}
          </article>
        </main>
        <Footer />
      </div>
    </div>
  );
}
