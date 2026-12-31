// App.tsx
import { useTranslation } from 'react-i18next';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect, useLayoutEffect, Suspense } from 'react';
import i18n from './i18n';
import { splitLang } from '../seo/localePaths.mjs';
// Wraps React.lazy with a one-time reload on chunk-load failure — see the
// helper for why (stale content-hashed chunks after a redeploy).
import { lazyWithReload as lazy } from './utils/lazyWithReload';
import { AnimatePresence, motion } from 'framer-motion';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

// Following a link to /ru/… or /es/… switches the interface to that language.
function LanguageFromPath() {
  const { pathname } = useLocation();
  // Only a new address may do this: reacting to a language change as well would
  // undo the reader's own choice of another language.
  useLayoutEffect(() => {
    const { lang } = splitLang(pathname);
    if (lang !== 'en' && !i18n.language.startsWith(lang)) i18n.changeLanguage(lang);
  }, [pathname]);
  return null;
}

// Eagerly load the home page — it's the landing page and must render fast
import HomePage from './pages/HomePage.tsx';

// All other pages are lazy-loaded — they only download when the route is visited
const BreathingPage        = lazy(() => import('./pages/BreathingPage'));
const LoginPage            = lazy(() => import('./pages/LoginPage'));
const SignUpPage           = lazy(() => import('./pages/SignUpPage'));
const StatsPage            = lazy(() => import('./pages/StatsPage'));
const NewSessionPage       = lazy(() => import('./pages/NewSessionPage'));
const CommunityPage        = lazy(() => import('./pages/CommunityPage'));
const CommunityPostPage    = lazy(() => import('./pages/CommunityPostPage'));
const NewsFeedPage         = lazy(() => import('./pages/NewsFeedPage'));
const NewsItemPage         = lazy(() => import('./pages/NewsItemPage'));
const FAQPage              = lazy(() => import('./pages/FaqPage'));
const LearnPage            = lazy(() => import('./pages/LearnPage'));
const MeditationPage       = lazy(() => import('./pages/MeditationPage'));
const BeginnersMeditationPage = lazy(() => import('./pages/meditation/BeginnersMeditationPage'));
const MeditationAnxietyPage   = lazy(() => import('./pages/meditation/MeditationAnxietyPage'));
const SleepMeditationPage     = lazy(() => import('./pages/meditation/SleepMeditationPage'));
const QuickMeditationPage     = lazy(() => import('./pages/meditation/QuickMeditationPage'));
const FocusMeditationPage     = lazy(() => import('./pages/meditation/FocusMeditationPage'));
const MorningMeditationPage   = lazy(() => import('./pages/meditation/MorningMeditationPage'));
const StressMeditationPage    = lazy(() => import('./pages/meditation/StressMeditationPage'));
const SupportPage          = lazy(() => import('./pages/SupportPage'));
const BoxBreathingPage     = lazy(() => import('./pages/techniques/BoxBreathingPage'));
const Breathing478Page     = lazy(() => import('./pages/techniques/Breathing478Page'));
const WimHofPage           = lazy(() => import('./pages/techniques/WimHofPage'));
const BreathingAnxietyPage = lazy(() => import('./pages/techniques/BreathingAnxietyPage'));
const CoherentBreathingPage = lazy(() => import('./pages/techniques/CoherentBreathingPage'));
const PhysiologicalSighPage = lazy(() => import('./pages/techniques/PhysiologicalSighPage'));
const BellyBreathingPage   = lazy(() => import('./pages/techniques/BellyBreathingPage'));
const PublicSpeakingPage   = lazy(() => import('./pages/techniques/PublicSpeakingPage'));
const BloodPressurePage    = lazy(() => import('./pages/techniques/BloodPressurePage'));
const KidsBreathingPage    = lazy(() => import('./pages/techniques/KidsBreathingPage'));
const RunningBreathingPage = lazy(() => import('./pages/techniques/RunningBreathingPage'));
const FocusBreathingPage   = lazy(() => import('./pages/techniques/FocusBreathingPage'));
const AlternateNostrilPage = lazy(() => import('./pages/techniques/AlternateNostrilPage'));
const NoseVsMouthPage      = lazy(() => import('./pages/techniques/NoseVsMouthPage'));
const BoxVs478Page         = lazy(() => import('./pages/techniques/BoxVs478Page'));
const RacingThoughtsPage   = lazy(() => import('./pages/techniques/RacingThoughtsPage'));
const BreathHoldPage       = lazy(() => import('./pages/techniques/BreathHoldPage'));
const PursedLipPage        = lazy(() => import('./pages/techniques/PursedLipPage'));
const DeskResetPage        = lazy(() => import('./pages/techniques/DeskResetPage'));
const ButeykoPage          = lazy(() => import('./pages/techniques/ButeykoPage'));
const DuringMeditationPage = lazy(() => import('./pages/techniques/DuringMeditationPage'));
const VagusNervePage       = lazy(() => import('./pages/science/VagusNervePage'));
const AngerPage            = lazy(() => import('./pages/techniques/AngerPage'));
const NauseaPage           = lazy(() => import('./pages/techniques/NauseaPage'));
const CravingsPage         = lazy(() => import('./pages/techniques/CravingsPage'));
const SingingBreathPage    = lazy(() => import('./pages/techniques/SingingBreathPage'));
const ColdExposurePage     = lazy(() => import('./pages/techniques/ColdExposurePage'));
const ProfilePage          = lazy(() => import('./pages/ProfilePage'));
const DataConsentPage      = lazy(() => import('./pages/DataConsentPage'));
const OnboardingPage       = lazy(() => import('./pages/OnboardingPage'));
const GlobePage            = lazy(() => import('./pages/GlobePage'));
const SleepApneaPage       = lazy(() => import('./pages/sleep/SleepApneaPage'));
const WhySleepPage         = lazy(() => import('./pages/sleep/WhySleepPage'));
const BreathworkSleepPage  = lazy(() => import('./pages/sleep/BreathworkSleepPage'));
const SleepStoryPage       = lazy(() => import('./pages/sleep/SleepStoryPage'));
const SlowBreathingPage    = lazy(() => import('./pages/science/SlowBreathingPage'));
const FightOrFlightPage    = lazy(() => import('./pages/science/FightOrFlightPage'));
const MorningRitualPage    = lazy(() => import('./pages/techniques/MorningRitualPage'));
const PrivacyPolicyPage    = lazy(() => import('./pages/PrivacyPolicyPage'));
const ForgotPasswordPage   = lazy(() => import('./pages/ForgotPasswordPage'));
const TermsPage            = lazy(() => import('./pages/TermsPage'));
const LeaderboardPage      = lazy(() => import('./pages/LeaderboardPage'));
const RuGuidePage          = lazy(() => import('./pages/localized/RuGuidePage'));
const EsGuidePage          = lazy(() => import('./pages/localized/EsGuidePage'));
const NotFoundPage         = lazy(() => import('./pages/NotFoundPage'));
const MusicLibrary         = lazy(() => import('./components/AudioPlayer/MusicLibrary').then(m => ({ default: m.MusicLibrary })));

import { HelmetProvider } from 'react-helmet-async';
import { ThemeProvider } from './contexts/ThemeContext';
import ErrorBoundary from './components/ErrorBoundary';
import PageLoader from './components/PageLoader';
import AICoachButton from './components/AICoach/AICoachButton';
import ScrollToTopButton from './components/ScrollToTopButton';
import PWAInstallBanner from './components/PWAInstallBanner';
import OfflineIndicator from './components/OfflineIndicator';
import ChallengeNudge from './components/ChallengeNudge';
import OnboardingTour from './components/OnboardingTour';
import CookieConsent from './components/CookieConsent';
import { Toaster } from 'sonner';
import './index.css';
import { GlobalAudioPlayer } from './components/AudioPlayer/GlobalAudioPlayer';
import { MusicProvider } from './components/contexts/MusicContext';
import { AuthProvider } from './components/contexts/AuthContext';

// ─── Page transition wrapper ─────────────────────────────────────────────────
const pageVariants = {
  initial:  { opacity: 0 },
  animate:  { opacity: 1, transition: { duration: 0.22, ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number] } },
  exit:     { opacity: 0, transition: { duration: 0.16, ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number] } },
};

function PageWrapper({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {children}
    </motion.div>
  );
}

// ─── Animated routes — needs location key for AnimatePresence ────────────────
function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        <Route path="/"             element={<PageWrapper><HomePage /></PageWrapper>} />
        <Route path="/home-page"    element={<Navigate to="/" replace />} />
        <Route path="/breathing"    element={<PageWrapper><BreathingPage /></PageWrapper>} />
        <Route path="/sessions"     element={<Navigate to="/profile?tab=sessions" replace />} />
        <Route path="/sessions/new" element={<PageWrapper><NewSessionPage /></PageWrapper>} />
        <Route path="/statistics"   element={<PageWrapper><StatsPage /></PageWrapper>} />
        <Route path="/faq"           element={<PageWrapper><FAQPage /></PageWrapper>} />
        <Route path="/learn"         element={<PageWrapper><LearnPage /></PageWrapper>} />
        <Route path="/meditation"    element={<PageWrapper><MeditationPage /></PageWrapper>} />
        <Route path="/meditation/beginners" element={<PageWrapper><BeginnersMeditationPage /></PageWrapper>} />
        <Route path="/meditation/anxiety"   element={<PageWrapper><MeditationAnxietyPage /></PageWrapper>} />
        <Route path="/meditation/sleep"     element={<PageWrapper><SleepMeditationPage /></PageWrapper>} />
        <Route path="/meditation/quick"     element={<PageWrapper><QuickMeditationPage /></PageWrapper>} />
        <Route path="/meditation/focus"     element={<PageWrapper><FocusMeditationPage /></PageWrapper>} />
        <Route path="/meditation/morning"   element={<PageWrapper><MorningMeditationPage /></PageWrapper>} />
        <Route path="/meditation/stress"    element={<PageWrapper><StressMeditationPage /></PageWrapper>} />
        <Route path="/meditate"      element={<Navigate to="/meditation" replace />} />
        <Route path="/guides"        element={<Navigate to="/learn" replace />} />
        <Route path="/explore"       element={<Navigate to="/learn" replace />} />
        <Route path="/community"          element={<PageWrapper><CommunityPage /></PageWrapper>} />
        <Route path="/community/post/:id" element={<PageWrapper><CommunityPostPage /></PageWrapper>} />
        <Route path="/news"               element={<PageWrapper><NewsFeedPage /></PageWrapper>} />
        <Route path="/news/:slug"         element={<PageWrapper><NewsItemPage /></PageWrapper>} />
        <Route path="/login"         element={<PageWrapper><LoginPage /></PageWrapper>} />
        <Route path="/signup"        element={<PageWrapper><SignUpPage /></PageWrapper>} />
        <Route path="/support"      element={<PageWrapper><SupportPage /></PageWrapper>} />
        <Route path="/breathing/box-breathing" element={<PageWrapper><BoxBreathingPage /></PageWrapper>} />
        <Route path="/breathing/coherent"      element={<PageWrapper><CoherentBreathingPage /></PageWrapper>} />
        <Route path="/breathing/physiological-sigh" element={<PageWrapper><PhysiologicalSighPage /></PageWrapper>} />
        <Route path="/breathing/belly-breathing" element={<PageWrapper><BellyBreathingPage /></PageWrapper>} />
        <Route path="/breathing/public-speaking" element={<PageWrapper><PublicSpeakingPage /></PageWrapper>} />
        <Route path="/breathing/high-blood-pressure" element={<PageWrapper><BloodPressurePage /></PageWrapper>} />
        <Route path="/breathing/for-kids"  element={<PageWrapper><KidsBreathingPage /></PageWrapper>} />
        <Route path="/breathing/running"   element={<PageWrapper><RunningBreathingPage /></PageWrapper>} />
        <Route path="/breathing/focus"     element={<PageWrapper><FocusBreathingPage /></PageWrapper>} />
        <Route path="/breathing/alternate-nostril"  element={<PageWrapper><AlternateNostrilPage /></PageWrapper>} />
        <Route path="/breathing/nose-vs-mouth"      element={<PageWrapper><NoseVsMouthPage /></PageWrapper>} />
        <Route path="/breathing/box-vs-4-7-8"       element={<PageWrapper><BoxVs478Page /></PageWrapper>} />
        <Route path="/breathing/racing-thoughts"    element={<PageWrapper><RacingThoughtsPage /></PageWrapper>} />
        <Route path="/breathing/breath-hold"        element={<PageWrapper><BreathHoldPage /></PageWrapper>} />
        <Route path="/breathing/pursed-lip"         element={<PageWrapper><PursedLipPage /></PageWrapper>} />
        <Route path="/breathing/desk-reset"         element={<PageWrapper><DeskResetPage /></PageWrapper>} />
        <Route path="/breathing/buteyko"            element={<PageWrapper><ButeykoPage /></PageWrapper>} />
        <Route path="/breathing/during-meditation"  element={<PageWrapper><DuringMeditationPage /></PageWrapper>} />
        <Route path="/science/vagus-nerve"          element={<PageWrapper><VagusNervePage /></PageWrapper>} />
        <Route path="/breathing/anger"              element={<PageWrapper><AngerPage /></PageWrapper>} />
        <Route path="/breathing/nausea"             element={<PageWrapper><NauseaPage /></PageWrapper>} />
        <Route path="/breathing/cravings"           element={<PageWrapper><CravingsPage /></PageWrapper>} />
        <Route path="/breathing/for-singing"        element={<PageWrapper><SingingBreathPage /></PageWrapper>} />
        <Route path="/breathing/cold-exposure"      element={<PageWrapper><ColdExposurePage /></PageWrapper>} />
        <Route path="/breathing/4-7-8"         element={<PageWrapper><Breathing478Page /></PageWrapper>} />
        <Route path="/breathing/wim-hof"        element={<PageWrapper><WimHofPage /></PageWrapper>} />
        <Route path="/breathing/anxiety"        element={<PageWrapper><BreathingAnxietyPage /></PageWrapper>} />
        <Route path="/profile"               element={<PageWrapper><ProfilePage /></PageWrapper>} />
        <Route path="/data-consent"           element={<PageWrapper><DataConsentPage /></PageWrapper>} />
        <Route path="/music-library" element={<PageWrapper><MusicLibrary /></PageWrapper>} />
        <Route path="/sounds"        element={<Navigate to="/music-library" replace />} />
        <Route path="/onboarding"   element={<PageWrapper><OnboardingPage /></PageWrapper>} />
        <Route path="/globe"         element={<PageWrapper><GlobePage /></PageWrapper>} />
        <Route path="/sleep/what-is-sleep-apnea"        element={<PageWrapper><SleepApneaPage /></PageWrapper>} />
        <Route path="/sleep/why-sleep-is-important"    element={<PageWrapper><WhySleepPage /></PageWrapper>} />
        <Route path="/sleep/breathwork-for-deep-sleep" element={<PageWrapper><BreathworkSleepPage /></PageWrapper>} />
        <Route path="/sleep/story"                   element={<PageWrapper><SleepStoryPage /></PageWrapper>} />
        <Route path="/science/slow-breathing"          element={<PageWrapper><SlowBreathingPage /></PageWrapper>} />
        <Route path="/science/fight-or-flight"         element={<PageWrapper><FightOrFlightPage /></PageWrapper>} />
        <Route path="/breathing/morning-ritual"        element={<PageWrapper><MorningRitualPage /></PageWrapper>} />
        <Route path="/privacy"                         element={<PageWrapper><PrivacyPolicyPage /></PageWrapper>} />
        <Route path="/challenges"                      element={<Navigate to="/profile" replace />} />
        <Route path="/leaderboard"                     element={<PageWrapper><LeaderboardPage /></PageWrapper>} />
        {/* Auth-flow placeholders — full reset-by-email pipeline is on the roadmap */}
        <Route path="/forgot-password" element={<PageWrapper><ForgotPasswordPage /></PageWrapper>} />
        <Route path="/reset-password"  element={<PageWrapper><ForgotPasswordPage /></PageWrapper>} />
        <Route path="/verify-email"    element={<Navigate to="/login" replace />} />
        <Route path="/terms"           element={<PageWrapper><TermsPage /></PageWrapper>} />
        <Route path="/tos"             element={<Navigate to="/terms" replace />} />
        {/* Pages with their own address in Russian and Spanish: seo/localePaths.mjs */}
        <Route path="/ru"   element={<PageWrapper><HomePage /></PageWrapper>} />
        <Route path="/es"   element={<PageWrapper><HomePage /></PageWrapper>} />
        <Route path="/ru/*" element={<PageWrapper><RuGuidePage /></PageWrapper>} />
        <Route path="/es/*" element={<PageWrapper><EsGuidePage /></PageWrapper>} />
        {/* Aliases for URLs users might type from menu labels */}
        <Route path="/contact"   element={<Navigate to="/support" replace />} />
        <Route path="/meditate"  element={<Navigate to="/breathing" replace />} />
        <Route path="/account"   element={<Navigate to="/profile" replace />} />
        <Route path="/settings"  element={<Navigate to="/profile" replace />} />
        <Route path="*"              element={<PageWrapper><NotFoundPage /></PageWrapper>} />
      </Routes>
    </AnimatePresence>
  );
}

function Notifications() {
  const { t } = useTranslation();
  return <Toaster richColors position="top-center" closeButton containerAriaLabel={t('common.notifications')} />;
}

function SkipLink({ className }: { className: string }) {
  const { t } = useTranslation();
  return <a href="#main" className={className}>{t('nav.skip')}</a>;
}

export default function App() {
  return (
    <HelmetProvider>
    <Router>
      <ThemeProvider>
      <AuthProvider>
        <MusicProvider>
          <ErrorBoundary>
          <div className="min-h-screen">
            <ScrollToTop />
            <LanguageFromPath />
            {/* Skip link — first focusable element so keyboard users can
                bypass the whole header/navigation. WCAG 2.4.1 Bypass Blocks. */}
            <SkipLink
              className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[1000] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-black focus:text-white focus:shadow-2xl"
            />
            <Suspense fallback={<PageLoader />}>
              {/* `id="main"` is the skip-link target. tabIndex=-1 lets focus
                  land here without making it part of normal tab order. */}
              <div id="main" tabIndex={-1}>
                <AnimatedRoutes />
              </div>
            </Suspense>
            <AICoachButton variant="floating" />
            <ScrollToTopButton />
            <GlobalAudioPlayer />
            <PWAInstallBanner />
            <OfflineIndicator />
            <ChallengeNudge />
            <OnboardingTour />
            <CookieConsent />
            {/* Toast notifications — `richColors` keeps semantic colour
                contrast, and sonner already emits aria-live="polite" plus
                role="status" on each toast for screen-reader users. */}
            <Notifications />
          </div>
          </ErrorBoundary>
        </MusicProvider>
      </AuthProvider>
      </ThemeProvider>
    </Router>
    </HelmetProvider>
  );
}
