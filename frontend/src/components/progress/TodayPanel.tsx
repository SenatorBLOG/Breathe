import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../contexts/AuthContext';
import SoulOrb from '../AICoach/SoulOrb';
import UserProgressStrip from '../UserProgressStrip';
import StartTechnique from './StartTechnique';
import WeekStrip from './WeekStrip';
import { useSessions } from '../../hooks/useSessions';
import { useThemeStyles } from '../../hooks/useThemeStyles';
import { currentStreak, hasSessionOn } from '../../utils/sessionStats';
import { dayPart, suggestTechnique } from '../../utils/insights';
import { PATTERNS } from '../../utils/techniques';

/** The top of the home page for someone who is signed in: their day instead of the sales pitch. */
export default function TodayPanel() {
  const ts = useThemeStyles();
  const { t } = useTranslation();
  const { user } = useContext(AuthContext);
  const { sessions, status, reload } = useSessions();

  const name = user?.nickname || user?.name?.split(' ')[0];
  const greeting = t(`progressPage.greeting.${dayPart(new Date())}`);
  const streak = currentStreak(sessions);
  const doneToday = hasSessionOn(sessions);
  const suggestion = suggestTechnique(sessions);
  const p = PATTERNS[suggestion.technique];

  const line = status === 'error' ? t('progressPage.loadError')
    : status === 'loading' ? ' '
    : !sessions.length ? t('progressPage.todayFirst')
    : doneToday ? t('progressPage.todayDone', { count: streak })
    : streak > 0 ? t('progressPage.todayKeep', { count: streak })
    : t('progressPage.todayRestart');

  return (
    <>
      <section className="max-w-5xl mx-auto w-full px-4 sm:px-6 pt-10 sm:pt-16 pb-8 grid md:grid-cols-[1fr_auto] gap-10 items-center">
        <div className="flex flex-col gap-7 min-w-0">
          <div>
            <h1 className="text-3xl sm:text-5xl font-light leading-tight" style={{ color: ts.textPrimary }}>
              {name ? `${greeting}, ${name}` : greeting}
            </h1>
            <p className="t-body sm:text-lg mt-3 max-w-xl" style={{ color: ts.textMuted }}>{line}</p>
          </div>

          {status === 'error'
            ? <button onClick={reload} className="self-start px-5 py-2.5 rounded-full t-body" style={{ color: ts.textPrimary, border: `1px solid ${ts.borderHover}` }}>{t('progressPage.retry')}</button>
            : sessions.length > 0 && <WeekStrip sessions={sessions} />}

          {status !== 'loading' && (
            <div className="flex flex-col gap-4">
              <div>
                <p className="t-heading" style={{ color: ts.textPrimary }}>
                  {t(`progressPage.technique.${suggestion.technique}`)}
                  <span className="t-body font-normal tabular-nums ml-3" style={{ color: ts.textMuted }}>
                    {[p.inhale, p.hold, p.exhale, p.pause].join('-')}
                  </span>
                </p>
                <p className="t-body mt-1" style={{ color: ts.textMuted }}>{t(`progressPage.reason.${suggestion.reason}`)}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <StartTechnique id={suggestion.technique}>{t('progressPage.start')}</StartTechnique>
                {sessions.length > 0 && (
                  <Link to="/statistics" className="px-6 py-3 rounded-full t-body" style={{ color: ts.textPrimary, border: `1px solid ${ts.borderHover}` }}>
                    {t('progressPage.seeProgress')}
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
        <div className="flex justify-center"><SoulOrb /></div>
      </section>
      {sessions.length > 0 && <div className="pb-6"><UserProgressStrip sessions={sessions} /></div>}
    </>
  );
}
