// The guest's look at what an account gives: the real progress components with example data,
// on cards that turn like a carousel. Drawn live, so it follows the visitor's theme and language.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useThemeStyles } from '../hooks/useThemeStyles';
import { bestGroup, dayPart, moodByDayPart, moodByTechnique, suggestTechnique } from '../utils/insights';
import { currentStreak } from '../utils/sessionStats';
import { sampleSessions } from '../utils/sampleSessions';
import { AchievementBadge } from './AchievementToast';
import MoodShiftRows from './progress/MoodShiftRows';
import PracticeCalendar from './progress/PracticeCalendar';
import WeekStrip from './progress/WeekStrip';

const SLIDES = ['calendar', 'technique', 'time', 'badges', 'today'] as const;
type Slide = typeof SLIDES[number];
const COUNT = SLIDES.length;
const TURN_MS = 5000;
const SWIPE_PX = 40;

const SAMPLE_BADGES: [string, boolean][] = [
  ['first_breath', true], ['streak_7', true], ['mood_boost', true],
  ['sessions_50', true], ['streak_30', false], ['sessions_100', false],
];

/** Steps from the front card the short way round: -2..2. */
const stepsAway = (i: number, front: number) => ((i - front + COUNT + 2) % COUNT) - 2;

export default function AccountPreview() {
  const ts = useThemeStyles();
  const { t } = useTranslation();
  const sessions = useMemo(() => sampleSessions(), []);
  const [front, setFront] = useState(0);
  const [turning, setTurning] = useState(true);  // turns by itself until touched, once round at most
  const [paused, setPaused] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const swipeFrom = useRef<number | null>(null);
  const swiped = useRef(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setTurning(false);
    if (!stage.current) return;
    const watch = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.5 });
    watch.observe(stage.current);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (!turning || paused || !onScreen) return;
    const timer = setTimeout(() => {
      const next = (front + 1) % COUNT;
      setFront(next);
      if (next === 0) setTurning(false);
    }, TURN_MS);
    return () => clearTimeout(timer);
  }, [front, turning, paused, onScreen]);

  const show = useCallback((i: number) => { setTurning(false); setFront((i + COUNT) % COUNT); }, []);

  const techniqueName = (id: string) => t(`progressPage.technique.${id}`);
  const content = useMemo<Record<Slide, React.ReactNode>>(() => {
    const techniques = moodByTechnique(sessions), parts = moodByDayPart(sessions);
    const suggestion = suggestTechnique(sessions);
    return {
      calendar: <PracticeCalendar sessions={sessions} />,
      technique: <MoodShiftRows groups={techniques} labelOf={techniqueName} bestId={bestGroup(techniques)?.id} />,
      time: <MoodShiftRows groups={parts} labelOf={id => t(`progressPage.part.${id}`)} bestId={bestGroup(parts)?.id} />,
      badges: (
        <div className="grid grid-cols-3 gap-2">
          {SAMPLE_BADGES.map(([id, earned]) => <AchievementBadge key={id} achievement={{ id }} earned={earned} />)}
        </div>
      ),
      today: (
        <div className="flex flex-col gap-6">
          <div>
            <p className="text-2xl sm:text-3xl font-light" style={{ color: ts.textPrimary }}>{t(`progressPage.greeting.${dayPart(new Date())}`)}</p>
            <p className="t-body mt-1" style={{ color: ts.textMuted }}>{t('progressPage.todayDone', { count: currentStreak(sessions) })}</p>
          </div>
          <WeekStrip sessions={sessions} />
          <div>
            <p className="t-heading" style={{ color: ts.textPrimary }}>{techniqueName(suggestion.technique)}</p>
            <p className="t-body mt-1" style={{ color: ts.textMuted }}>{t(`progressPage.reason.${suggestion.reason}`)}</p>
          </div>
        </div>
      ),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- techniqueName only wraps t
  }, [sessions, t, ts]);

  const arrow = (step: number, label: string, icon: React.ReactNode) => (
    <button type="button" aria-label={label} onClick={() => show(front + step)}
      className="w-11 h-11 rounded-full flex items-center justify-center transition-transform active:scale-95"
      style={{ color: ts.textPrimary, border: `1px solid ${ts.borderHover}`, background: ts.cardBg }}>
      {icon}
    </button>
  );

  return (
    <section aria-labelledby="account-preview-title" className="w-full py-14 sm:py-20 overflow-hidden">
      <div className="max-w-2xl mx-auto px-4 text-center">
        <h2 id="account-preview-title" className="text-3xl sm:text-4xl font-light leading-tight" style={{ color: ts.textPrimary }}>
          {t('accountPreview.title')}
        </h2>
        <p className="t-body sm:text-lg mt-4" style={{ color: ts.textMuted }}>{t('accountPreview.text')}</p>
      </div>

      <div ref={stage} role="group" aria-roledescription={t('accountPreview.carousel')} aria-label={t('accountPreview.title')}
        className="mt-10"
        onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
        onKeyDown={e => {
          if (e.key === 'ArrowRight') show(front + 1);
          if (e.key === 'ArrowLeft') show(front - 1);
        }}>
        <div className="grid justify-center px-4" style={{ perspective: 1400, touchAction: 'pan-y' }}
          onPointerDown={e => { swipeFrom.current = e.clientX; swiped.current = false; }}
          onPointerCancel={() => { swipeFrom.current = null; }}
          onPointerUp={e => {
            const moved = swipeFrom.current === null ? 0 : e.clientX - swipeFrom.current;
            swipeFrom.current = null;
            swiped.current = Math.abs(moved) > SWIPE_PX;
            if (swiped.current) show(front + (moved < 0 ? 1 : -1));
          }}>
          {SLIDES.map((id, i) => {
            const d = stepsAway(i, front), away = Math.abs(d);
            return (
              <div key={id} role="group" aria-roledescription={t('accountPreview.slide')} aria-label={`${i + 1} / ${COUNT}`} aria-hidden={away > 0}
                onClick={() => { if (away === 1 && !swiped.current) show(i); }} // a mouse swipe ends with a click too
                className="account-card rounded-3xl w-[min(35rem,calc(100vw-2rem))]"
                style={{
                  gridArea: '1 / 1', background: ts.pageBg, border: `1px solid ${away ? ts.border : ts.borderHover}`,
                  transform: `translateX(${d * 62}%) translateZ(${away * -220}px) rotateY(${d * -32}deg)`,
                  opacity: away === 0 ? 1 : away === 1 ? 0.5 : 0,
                  zIndex: 3 - away, cursor: away === 1 ? 'pointer' : 'default',
                  pointerEvents: away > 1 ? 'none' : 'auto',
                }}>
                {/* Only the front card can be used; React 18 has no typed `inert` yet. */}
                <div {...(away ? { inert: '' } : {})} className="h-full p-5 sm:p-8 flex flex-col gap-6 rounded-3xl select-none" style={{ background: ts.cardBg }}>
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="text-xl sm:text-2xl font-medium leading-snug" style={{ color: ts.textPrimary }}>{t(`accountPreview.${id}.title`)}</h3>
                      <span className="t-caption px-2.5 py-1 rounded-full flex-shrink-0" style={{ color: ts.textMuted, border: `1px solid ${ts.border}` }}>
                        {t('accountPreview.example')}
                      </span>
                    </div>
                    <p className="t-body mt-2" style={{ color: ts.textMuted }}>{t(`accountPreview.${id}.text`)}</p>
                  </div>
                  <div className="flex-1 flex flex-col justify-center">{content[id]}</div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-center gap-5 mt-7">
          {arrow(-1, t('accountPreview.previous'), <ChevronLeft size={20} />)}
          <div className="flex items-center">
            {SLIDES.map((id, i) => (
              <button key={id} type="button" onClick={() => show(i)} aria-label={t(`accountPreview.${id}.title`)} aria-current={i === front}
                className="h-11 px-1.5 flex items-center">
                <span className="block h-2 rounded-full transition-all duration-300"
                  style={{ width: i === front ? 24 : 8, background: i === front ? ts.accent : ts.textDim }} />
              </button>
            ))}
          </div>
          {arrow(1, t('accountPreview.next'), <ChevronRight size={20} />)}
        </div>
      </div>

      <div className="flex flex-col items-center gap-4 mt-9 px-4 text-center">
        <Link to="/signup" className="px-10 py-4 rounded-full t-body font-medium text-white transition-transform active:scale-95"
          style={{ background: ts.btnGradient, boxShadow: ts.btnShadow }}>
          {t('accountPreview.cta')}
        </Link>
        <p className="t-body" style={{ color: ts.textMuted }}>
          {t('accountPreview.free')}{' '}
          <Link to="/login" className="underline underline-offset-4" style={{ color: ts.textPrimary }}>{t('accountPreview.login')}</Link>
        </p>
      </div>
    </section>
  );
}
