// components/BetaBanner.tsx
//
// Dismissible "become a tester" announcement + inline email signup. Posts to
// /api/testers/apply. Shown on the home page (and reusable elsewhere). Flat,
// on-brand blue; no gradient. Controlled by BETA_SIGNUP_ENABLED.
import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { useThemeStyles } from '../hooks/useThemeStyles';
import api from '../api';
import { BETA_SIGNUP_ENABLED } from '../config/features';

const DISMISS_KEY = 'breathe_beta_dismissed';
const DONE_KEY    = 'breathe_beta_joined';

export default function BetaBanner({ source = 'home-banner' }: { source?: string }) {
  const { t, i18n } = useTranslation();
  const ts = useThemeStyles();
  const [hidden, setHidden]   = useState(true);
  const [email, setEmail]     = useState('');
  const [loading, setLoading] = useState(false);
  const [joined, setJoined]   = useState(false);

  useEffect(() => {
    if (!BETA_SIGNUP_ENABLED) return;
    setJoined(localStorage.getItem(DONE_KEY) === '1');
    setHidden(localStorage.getItem(DISMISS_KEY) === '1');
  }, []);

  if (!BETA_SIGNUP_ENABLED || hidden) return null;

  const dismiss = () => { localStorage.setItem(DISMISS_KEY, '1'); setHidden(true); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) {
      toast.error(t('beta.invalidEmail', 'Please enter a valid email.'));
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/testers/apply', {
        email: email.trim(),
        source,
        language: (i18n.language || 'en').slice(0, 2),
      });
      localStorage.setItem(DONE_KEY, '1');
      setJoined(true);
      toast.success(data?.message || t('beta.thanks', "You're on the tester list — thank you!"));
    } catch {
      toast.error(t('beta.error', 'Something went wrong. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full px-4 pt-4">
      <div
        className="relative max-w-6xl mx-auto rounded-2xl px-5 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center gap-4"
        style={{ background: ts.cardBg, border: `1px solid ${ts.accent}40` }}
        role="region"
        aria-label={t('beta.title', 'Join the Breathe beta testers')}
      >
        {/* dismiss */}
        <button
          onClick={dismiss}
          aria-label={t('beta.close', 'Dismiss')}
          className="absolute top-2.5 right-2.5 p-1 rounded-md transition-colors"
          style={{ color: ts.textMuted }}
          onMouseEnter={e => (e.currentTarget.style.color = ts.textPrimary)}
          onMouseLeave={e => (e.currentTarget.style.color = ts.textMuted)}
        >
          <X size={16} />
        </button>

        {/* mark + copy */}
        <div className="flex items-start gap-3 flex-1 min-w-0 pr-6">
          <span
            className="mt-1 w-2.5 h-2.5 rounded-full flex-shrink-0"
            style={{ background: ts.accent, boxShadow: `0 0 10px ${ts.accent}` }}
          />
          <div className="min-w-0">
            <p className="t-body font-semibold leading-snug" style={{ color: ts.textPrimary }}>
              {t('beta.title', 'Help shape Breathe — become a tester')}
            </p>
            <p className="t-caption leading-snug mt-0.5" style={{ color: ts.textMuted }}>
              {t('beta.subtitle', 'Try new features early and tell us what works. No spam — just the occasional invite to test.')}
            </p>
          </div>
        </div>

        {/* action */}
        {joined ? (
          <p className="t-caption font-medium flex-shrink-0" style={{ color: ts.accentLight }}>
            ✓ {t('beta.joinedShort', "You're on the list — thank you!")}
          </p>
        ) : (
          <form onSubmit={submit} className="flex flex-col xs:flex-row gap-2 w-full sm:w-auto flex-shrink-0">
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder={t('beta.emailPlaceholder', 'you@email.com')}
              aria-label={t('beta.emailPlaceholder', 'you@email.com')}
              className="px-4 py-2 rounded-full t-caption outline-none w-full sm:w-56"
              style={{ background: ts.pageBg, color: ts.textPrimary, border: `1px solid ${ts.border}` }}
            />
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-full t-caption font-medium text-white whitespace-nowrap transition-transform hover:scale-[1.03] disabled:opacity-60"
              style={{ background: ts.btnGradient, boxShadow: ts.btnShadow }}
            >
              {loading ? t('beta.joining', 'Joining…') : t('beta.cta', 'Become a tester')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
