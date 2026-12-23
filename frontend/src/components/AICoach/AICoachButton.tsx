// src/components/AICoach/AICoachButton.tsx
import React, { Suspense, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useThemeStyles } from "../../hooks/useThemeStyles";
import { AI_COACH_ENABLED } from "../../config/features";
// lazyWithReload (not plain React.lazy) so a stale chunk after a new deploy
// triggers one clean reload instead of a silently broken modal — same policy
// as every route in App.tsx.
import { lazyWithReload as lazy } from '../../utils/lazyWithReload';

// Lazy for the same reason as in SoulOrb: the chat UI must not weigh down
// the initial bundle of every page that renders this button.
const AICoachModal = lazy(() => import('./AICoachModal'));

const ModalFallback = () => (
  <div className="flex justify-center py-8" aria-busy="true">
    <span className="t-caption animate-pulse text-white/60">…</span>
  </div>
);

interface AICoachButtonProps {
  variant?: 'orb' | 'floating';
}

export default function AICoachButton({ variant = 'floating' }: AICoachButtonProps) {
  const ts = useThemeStyles();
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  // Coach disabled (no GEMINI_API_KEY in prod) → render no entry point at all.
  if (!AI_COACH_ENABLED) return null;

  // ── Вариант для главной (под сферой) ───────────────────────────────────────
  if (variant === 'orb') {
    return (
      <div className="flex flex-col items-center w-full animate-in fade-in zoom-in-90 duration-700 delay-500 fill-mode-both">
        <style>{`
          @keyframes coachHintBounce {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-5px); }
          }
          .coach-hint-btn { animation: coachHintBounce 3s ease-in-out infinite; }
        `}</style>

        {/* Соединительная линия от сферы */}
        {!open && (
          <div className="w-px h-6 bg-gradient-to-b from-transparent via-current to-transparent opacity-20" 
               style={{ color: ts.accent }} />
        )}

        {!open && (
          <button 
            onClick={() => setOpen(true)}
            className="coach-hint-btn flex items-center gap-2.5 px-6 py-2.5 rounded-full t-caption text-white font-bold uppercase tracking-[0.15em] transition-all hover:scale-105 active:scale-95 shadow-xl"
            style={{
              background: `linear-gradient(135deg, ${ts.accent}, ${ts.accentLight})`,
              boxShadow: `0 10px 30px ${ts.accent}40`
            }}
          >
            <Sparkles size={12} />
            {t('coach.askButton')}
          </button>
        )}

        {open && (
          <div className="w-full max-w-sm mt-4">
            <Suspense fallback={<ModalFallback />}>
              <AICoachModal onClose={() => setOpen(false)} />
            </Suspense>
          </div>
        )}
      </div>
    );
  }

  // ── Плавающий вариант (для остальных страниц) ──────────────────────────────
  return (
    <>
      {/*
        pulseGlow previously animated box-shadow, which forces Paint on every
        frame. Replaced with filter:drop-shadow (GPU-composited) + opacity so
        the browser never leaves the Composite step.

        Background uses btnGradient (starts #1A5FCC) instead of accent
        (#3A82F7) — white text on #1A5FCC achieves 5.7:1 contrast ratio,
        satisfying WCAG AA (requires 4.5:1 for normal text).
      */}
      <style>{`
        @keyframes pulseGlow {
          0%, 100% { filter: drop-shadow(0 6px 12px ${ts.accent}44); transform: scale(1);    opacity: 1;    }
          50%      { filter: drop-shadow(0 8px 24px  ${ts.accent}88); transform: scale(1.03); opacity: 0.95; }
        }
        .animate-pulse-glow { animation: pulseGlow 4s ease-in-out infinite; will-change: transform, filter, opacity; }
      `}</style>

      <button
        onClick={() => setOpen(true)}
        aria-label={t('coach.openButton')}
        className="fixed bottom-24 right-6 z-40 flex items-center justify-center w-14 h-14 sm:w-auto sm:px-5 rounded-2xl sm:rounded-full text-white shadow-2xl transition-all hover:-translate-y-1 active:scale-90 animate-pulse-glow"
        style={{ background: ts.btnGradient }}
      >
        <Sparkles size={20} className="sm:mr-2" />
        <span className="hidden sm:inline t-caption font-bold uppercase tracking-wider">{t('coach.shortLabel')}</span>
      </button>

      {open && (
        <div 
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4 sm:p-6 animate-in fade-in duration-300"
          style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(10px)' }}
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <div className="w-full max-w-md shadow-2xl relative">
            {/* Кнопка закрытия для мобилок сверху модалки */}
            <button
              onClick={() => setOpen(false)}
              className="absolute -top-12 right-0 p-2 text-white/50 hover:text-white sm:hidden"
              aria-label={t('common.close', 'Close')}
            >
              {t('common.close', 'Close')}
            </button>
            <Suspense fallback={<ModalFallback />}>
              <AICoachModal onClose={() => setOpen(false)} />
            </Suspense>
          </div>
        </div>
      )}
    </>
  );
}
