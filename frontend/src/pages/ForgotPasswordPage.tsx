// src/pages/ForgotPasswordPage.tsx
//
// /forgot-password asks for an email and sends a reset link.
// /reset-password?token=… (the link in that email) sets the new password.
import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mail, ArrowLeft, KeyRound } from 'lucide-react';
import NavBar from '../components/NavBar';
import Footer from '../components/Footer';
import ThemeBackground from '../components/ThemeBackground';
import PageSEO from '../components/PageSEO';
import { useThemeStyles } from '../hooks/useThemeStyles';
import api from '../api';

export default function ForgotPasswordPage() {
  const ts = useThemeStyles();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const token = useSearchParams()[0].get('token');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inputStyle = { backgroundColor: ts.cardBg, border: `1px solid ${ts.border}`, color: ts.textSecondary };

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (token) {
        await api.post('/auth/reset-password', { token, password });
        setDone(true);
        setTimeout(() => navigate('/login'), 2500);
      } else {
        await api.post('/auth/forgot-password', { email });
        setDone(true);
      }
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      setError(
        token && status === 400
          ? password.length < 8
            ? t('forgotPassword.tooShort', 'The password needs at least 8 characters.')
            : t('forgotPassword.linkInvalid', 'This link is invalid or has expired. Ask for a new one.')
          : !token && status === 503
            ? t('forgotPassword.unavailable', 'Password reset by email is not available right now. Write to support@breatheonline.app from your account email and we will help.')
            : t('forgotPassword.failed', 'Something went wrong. Try again in a minute.'),
      );
    } finally {
      setBusy(false);
    }
  }

  const title = token ? t('forgotPassword.newTitle', 'Choose a new password') : t('forgotPassword.title', 'Forgot your password?');
  const body = done
    ? token
      ? t('forgotPassword.changed', 'Password changed. Taking you to sign in…')
      : t('forgotPassword.sent', 'If an account uses this email, a link to reset the password is on its way. Check your inbox and spam folder.')
    : token
      ? t('forgotPassword.newBody', 'At least 8 characters. The link works once, for one hour.')
      : t('forgotPassword.body', "Enter the email of your account and we'll send you a link to choose a new password.");

  return (
    <div className="relative min-h-screen font-montserrat flex flex-col">
      <PageSEO
        title={t('forgotPassword.seoTitle', 'Forgot Password | Breathe')}
        description={t('forgotPassword.seoDesc', 'Reset your Breathe account password.')}
        canonical="/forgot-password"
        noIndex
      />
      <ThemeBackground />

      <div className="relative z-10 flex flex-col flex-1">
        <NavBar />

        <main className="flex-1 flex items-center justify-center px-4 py-12">
          <form
            onSubmit={submit}
            className="w-full max-w-md rounded-2xl p-6 sm:p-8 flex flex-col gap-5"
            style={{ background: ts.cardBg, border: `1px solid ${ts.border}` }}
          >
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center"
              style={{ background: `${ts.accent}22`, border: `1px solid ${ts.accent}44` }}
            >
              {token ? <KeyRound size={20} style={{ color: ts.accentLight }} /> : <Mail size={20} style={{ color: ts.accentLight }} />}
            </div>

            <div className="flex flex-col gap-2">
              <h1 className="text-2xl font-medium" style={{ color: ts.textPrimary }}>{title}</h1>
              <p className="t-body leading-relaxed" style={{ color: ts.textMuted }} role={done ? 'status' : undefined}>{body}</p>
            </div>

            {!done && (
              <>
                {token ? (
                  <input
                    type="password" autoComplete="new-password" minLength={8} required
                    value={password} onChange={e => setPassword(e.target.value)}
                    placeholder={t('forgotPassword.newPlaceholder', 'New password')}
                    aria-label={t('forgotPassword.newPlaceholder', 'New password')}
                    className="w-full rounded-xl px-4 py-3 t-body outline-none transition-colors" style={inputStyle}
                  />
                ) : (
                  <input
                    type="email" autoComplete="email" inputMode="email" required
                    value={email} onChange={e => setEmail(e.target.value)}
                    placeholder={t('auth.emailPlaceholder')}
                    aria-label={t('auth.emailPlaceholder')}
                    className="w-full rounded-xl px-4 py-3 t-body outline-none transition-colors" style={inputStyle}
                  />
                )}
                {error && <p className="t-caption" role="alert" style={{ color: '#FF8A8A' }}>{error}</p>}
                <button
                  type="submit" disabled={busy}
                  className="w-full text-center px-5 py-3 rounded-xl t-body font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                  style={{ background: ts.btnGradient }}
                >
                  {token ? t('forgotPassword.save', 'Save password') : t('forgotPassword.send', 'Send reset link')}
                </button>
              </>
            )}

            <Link
              to="/login"
              className="flex items-center justify-center gap-1.5 t-caption transition-opacity hover:opacity-70"
              style={{ color: ts.textMuted }}
            >
              <ArrowLeft size={12} />
              {t('forgotPassword.backToLogin', 'Back to sign in')}
            </Link>
          </form>
        </main>

        <Footer />
      </div>
    </div>
  );
}
