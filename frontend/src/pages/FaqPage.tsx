// src/pages/FAQPage.tsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import NavBar from '../components/NavBar';
import ThemeBackground from '../components/ThemeBackground';
import PageSEO from '../components/PageSEO';
import Footer from '../components/Footer';
import { ChevronDown, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useThemeStyles } from '../hooks/useThemeStyles';

// ─── Types ────────────────────────────────────────────────────────────────────
interface FAQItem {
  q: string;
  a: string;
}

// Questions and answers live in the locale files under faq.categories.<id>.
const CATEGORIES = [
  { id: 'basics',     icon: '🌱' },
  { id: 'techniques', icon: '🌊' },
  { id: 'science',    icon: '🧠' },
  { id: 'account',    icon: '👤' },
  { id: 'community',  icon: '🌍' },
];

// ─── Accordion item ───────────────────────────────────────────────────────────
function AccordionItem({ item, index }: { item: FAQItem; index: number }) {
  const ts = useThemeStyles();
  const [open, setOpen] = useState(false);

  return (
    <div
      className="rounded-xl border transition-all duration-300 overflow-hidden"
      style={{
        backgroundColor: open ? ts.cardBgHover : ts.cardBg,
        borderColor: open ? ts.borderHover : ts.border,
      }}
    >
      <h3>
      <button
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
        aria-expanded={open}
        onClick={() => setOpen(v => !v)}
      >
        <div className="flex items-center gap-3">
          <span className="t-label font-mono tabular-nums flex-shrink-0" style={{ color: ts.textDim }}>
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className={`t-body leading-snug transition-colors ${open ? '' : ''}`} style={{ color: open ? ts.textPrimary : ts.textSecondary }}>
            {item.q}
          </span>
        </div>
        <ChevronDown
          size={14}
          className={`flex-shrink-0 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
          style={{ color: open ? ts.accent : ts.textDim }}
        />
      </button>
      </h3>

      <div
        className="overflow-hidden transition-all duration-300 ease-out"
        style={{
          maxHeight: open ? 600 : 0,
          opacity: open ? 1 : 0,
        }}
      >
        <div className="px-5 pb-5 pt-0">
          <div className="ml-7 pl-3 border-l" style={{ borderColor: ts.border }}>
            <p className="t-body leading-relaxed" style={{ color: ts.textMuted }}>{item.a}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Ad slot ──────────────────────────────────────────────────────────────────
import AdSlot from '../components/AdSlot';
import InstagramCard from '../components/InstagramCard';

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function FAQPage() {
  const { t } = useTranslation();
  const ts = useThemeStyles();
  const [activeCategory, setActiveCategory] = useState('basics');
  const [search, setSearch] = useState('');

  const faq = CATEGORIES.map(c => ({
    ...c,
    label: t(`faq.categories.${c.id}.label`),
    items: t(`faq.categories.${c.id}.items`, { returnObjects: true }) as FAQItem[],
  }));
  const currentCat = faq.find(c => c.id === activeCategory) ?? faq[0];

  const filtered = search.trim().length > 1
    ? faq.flatMap(cat =>
        cat.items
          .filter(item =>
            item.q.toLowerCase().includes(search.toLowerCase()) ||
            item.a.toLowerCase().includes(search.toLowerCase())
          )
          .map(item => ({ ...item, catLabel: cat.label, catIcon: cat.icon }))
      )
    : null;

  return (
    <div className="relative flex flex-col min-h-screen font-montserrat">
      <PageSEO
        title="FAQ — Breathing Exercises & Breathwork Questions Answered"
        description="Answers to common questions about breathing exercises, breathwork techniques, and how Breathe works. Learn about Box Breathing, 4-7-8, Wim Hof, and more."
        canonical="/faq"
      />
      <ThemeBackground />

      <div className="relative z-10 flex flex-col min-h-screen">
        <NavBar />

        {/* Top ad */}
        <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 pt-4">
          <AdSlot className="h-12" />
        </div>

        {/* Hero */}
        <header className="max-w-4xl mx-auto w-full px-4 sm:px-6 pt-8 pb-4 text-center flex flex-col items-center gap-4">
          <span className="t-label tracking-[0.3em] uppercase border px-4 py-1.5 rounded-full"
            style={{
              color: ts.textMuted,
              borderColor: ts.border,
            }}>
            {t('faq.badge')}
          </span>
          <h1 className="text-2xl sm:text-4xl font-light tracking-wide" style={{ color: ts.textPrimary }}>
            {t('faq.title')}
          </h1>
          <p className="t-body max-w-md leading-relaxed" style={{ color: ts.textMuted }}>
            {t('faq.subtitle')}
          </p>

          {/* Search */}
          <div className="relative w-full max-w-md mt-2">
            <Search size={13} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: ts.textDim }} />
            <input
              type="search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={t("faq.search")}
              className="w-full rounded-2xl pl-10 pr-4 py-3 t-body placeholder-[#2A4060] outline-none focus:border-[#2A5499] transition-colors"
              style={{
                backgroundColor: ts.cardBg,
                border: `1px solid ${ts.border}`,
                color: ts.textSecondary,
              }}
            />
            {search && (
              <button onClick={() => setSearch('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 transition-colors t-caption"
                style={{ color: ts.textMuted }}>
                ✕
              </button>
            )}
          </div>
        </header>

        {/* Body */}
        <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 pb-20 pt-4">

          {filtered ? (
            <div className="flex flex-col gap-3">
              <p className="t-caption mb-1" style={{ color: ts.textMuted }}>
                {t('faq.searchResults', { count: filtered.length, term: search })}
              </p>
              {filtered.length === 0 ? (
                <div className="text-center py-16">
                  <p className="text-4xl mb-4 opacity-30">🔍</p>
                  <p className="t-body" style={{ color: ts.textMuted }}>{t('faq.noResults')}</p>
                  <p className="t-caption mt-1" style={{ color: ts.textDim }}>
                    {t('faq.tryDifferent')} <button onClick={() => setSearch('')} className="text-[#4A9EFF] hover:underline">{t('faq.browseCategories')}</button>.
                  </p>
                </div>
              ) : filtered.map((item, i) => (
                <div key={i}>
                  <p className="t-label uppercase tracking-widest mb-1.5 pl-1" style={{ color: ts.textDim }}>
                    {item.catIcon} {item.catLabel}
                  </p>
                  <AccordionItem item={item} index={i} />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-1 sm:gap-5">
              {/* Category sidebar */}
              <aside className="hidden sm:flex flex-col gap-1.5 w-44 flex-shrink-0 pt-1">
                {faq.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left transition-all t-caption border"
                    style={{
                      backgroundColor: activeCategory === cat.id ? ts.cardBgHover : ts.cardBg,
                      borderColor: activeCategory === cat.id ? ts.borderHover : 'transparent',
                      color: activeCategory === cat.id ? ts.textSecondary : ts.textMuted,
                    }}
                  >
                    <span className={activeCategory === cat.id ? '' : 'opacity-50'}>{cat.icon}</span>
                    {cat.label}
                  </button>
                ))}

                <AdSlot className="h-40 mt-4" />
              </aside>

              {/* Mobile category pills */}
              <div className="sm:hidden flex gap-1.5 overflow-x-auto pb-2 flex-nowrap w-full mb-2">
                {faq.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl t-label border transition-all"
                    style={{
                      backgroundColor: activeCategory === cat.id ? ts.cardBgHover : ts.cardBg,
                      borderColor: activeCategory === cat.id ? ts.borderHover : ts.border,
                      color: activeCategory === cat.id ? ts.accentLight : ts.textMuted,
                    }}
                  >
                    {cat.icon} {cat.label}
                  </button>
                ))}
              </div>

              {/* Questions */}
              <div className="flex-1 min-w-0 flex flex-col gap-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="t-heading">{currentCat.icon}</span>
                  <h2 className="t-body font-medium" style={{ color: ts.textPrimary }}>
                    {currentCat.label}
                  </h2>
                  <span className="t-label px-2 py-0.5 rounded-full border" style={{
                    color: ts.textDim,
                    backgroundColor: ts.cardBg,
                    borderColor: ts.border,
                  }}>
                    {t('faq.questionCount', { count: currentCat.items.length })}
                  </span>
                </div>

                {/* Every category stays in the page, so search engines see all answers. */}
                {faq.map(cat => (
                  <div key={cat.id} hidden={cat.id !== currentCat.id} className={cat.id === currentCat.id ? 'flex flex-col gap-3' : undefined}>
                    {cat.items.map((item, i) => <AccordionItem key={i} item={item} index={i} />)}
                  </div>
                ))}

                {/* Bottom CTA */}
                <div className="mt-4 rounded-2xl p-5 border flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left"
                  style={{
                    backgroundColor: ts.cardBg,
                    borderColor: ts.border,
                  }}>
                  <div className="flex-1">
                    <p className="t-body font-medium" style={{ color: ts.textSecondary }}>
                      {t("faq.stillQuestions")}
                    </p>
                    <p className="t-caption mt-0.5 leading-relaxed" style={{ color: ts.textMuted }}>
                      {t('faq.cantFind')}
                    </p>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <Link to="/community"
                      className="px-4 py-2 rounded-xl t-caption transition-all"
                      style={{
                        color: ts.textSecondary,
                        border: `1px solid ${ts.border}`,
                      }}>
                      {t("faq.askCommunity")}
                    </Link>
                    <Link to="/support"
                      className="px-4 py-2 rounded-xl t-caption text-white font-medium transition-all hover:shadow-[0_0_16px_rgba(58,130,247,0.35)]"
                      style={{ background: ts.btnGradient }}>
                      {t("faq.contactUs")}
                    </Link>
                  </div>
                </div>
                <InstagramCard />
              </div>
            </div>
          )}
        </main>

        {/* Bottom ad */}
        <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 pb-8">
          <AdSlot className="h-12" />
        </div>

        <Footer />
      </div>
    </div>
  );
}