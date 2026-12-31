import { useTranslation } from 'react-i18next';
import { useThemeStyles } from '../../hooks/useThemeStyles';
import { minutesPerDay } from '../../utils/sessionStats';
import type { PracticeSession } from '../../utils/insights';

/** The last seven days: a filled circle is a day with practice, today has a ring. */
export default function WeekStrip({ sessions }: { sessions: PracticeSession[] }) {
  const ts = useThemeStyles();
  const { t, i18n } = useTranslation();
  const days = minutesPerDay(sessions, 7);
  return (
    <ol className="flex justify-between gap-1 w-full max-w-sm">
      {days.map(({ date, minutes }, i) => {
        const today = i === 6, done = minutes > 0;
        const value = done ? t('progressPage.minutes', { count: Math.max(1, Math.round(minutes)) }) : t('progressPage.noPractice');
        return (
          <li key={date.getTime()} className="flex flex-col items-center gap-1.5"
            aria-label={`${date.toLocaleDateString(i18n.language, { weekday: 'long' })}: ${value}`}>
            <span className="w-9 h-9 rounded-full flex items-center justify-center t-caption font-medium tabular-nums"
              style={{
                background: done ? ts.btnGradient : 'transparent',
                color: done ? '#fff' : ts.textMuted,
                border: done ? 'none' : `1px ${today ? 'solid' : 'dashed'} ${today ? ts.accent : ts.border}`,
                outline: done && today ? `2px solid ${ts.accentLight}` : 'none', outlineOffset: 2,
              }}>
              {done ? Math.max(1, Math.round(minutes)) : ''}
            </span>
            <span className="t-caption" style={{ color: today ? ts.textPrimary : ts.textMuted }}>
              {today ? t('progressPage.today') : date.toLocaleDateString(i18n.language, { weekday: 'short' }).replace('.', '')}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
