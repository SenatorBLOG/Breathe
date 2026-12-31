import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useThemeStyles } from '../../hooks/useThemeStyles';
import { practiceCalendar, type CalendarDay, type PracticeSession } from '../../utils/insights';

const MAX_WEEKS = 26, MIN_CELL = 19, LABELS = 30, TOP = 20;

/** Dot size as a share of the cell: the longer the practice, the bigger the breath. */
const sizeOf = (minutes: number) => minutes <= 0 ? 0.16 : minutes <= 5 ? 0.42 : minutes <= 10 ? 0.58 : minutes <= 20 ? 0.74 : 0.9;

/** Every day of the last months as a dot that grows with the minutes practised. */
export default function PracticeCalendar({ sessions }: { sessions: PracticeSession[] }) {
  const ts = useThemeStyles();
  const { t, i18n } = useTranslation();
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [picked, setPicked] = useState<CalendarDay | null>(null);

  useEffect(() => {
    if (!box.current) return;
    const watch = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);

  const weeks = Math.max(4, Math.min(MAX_WEEKS, Math.floor((width - LABELS) / MIN_CELL)));
  const cell = Math.min(32, (width - LABELS) / weeks);
  const columns = useMemo(() => practiceCalendar(sessions, weeks), [sessions, weeks]);
  const active = columns.flat().filter(d => d.sessions > 0).length;

  const monthLabel = (w: number) => {
    const first = columns[w][0].date;
    if (w > 0 && columns[w - 1][0].date.getMonth() === first.getMonth()) return null;
    if (w === 0 && columns[1]?.[0].date.getMonth() !== first.getMonth()) return null; // no room for two
    return first.toLocaleDateString(i18n.language, { month: 'short' }).replace('.', '');
  };
  const describe = (d: CalendarDay) => {
    const day = d.date.toLocaleDateString(i18n.language, { weekday: 'long', day: 'numeric', month: 'long' });
    if (!d.sessions) return `${day}: ${t('progressPage.noPractice')}`;
    return `${day}: ${t('progressPage.minutes', { count: Math.max(1, Math.round(d.minutes)) })}, ${t('charts.sessionCount', { count: d.sessions })}`;
  };
  const summary = t('progressPage.calendarSummary', { count: active, weeks });

  return (
    <div ref={box} className="w-full min-w-0">
      {width > 0 && (
        <svg width={LABELS + weeks * cell} height={TOP + 7 * cell} role="img" aria-label={summary}
          onMouseLeave={() => setPicked(null)} style={{ display: 'block', maxWidth: '100%' }}>
          {[0, 2, 4, 6].map(d => (
            <text key={d} x={0} y={TOP + d * cell + cell / 2} dominantBaseline="central" fontSize={11} fill={ts.textMuted}>
              {columns[0][d].date.toLocaleDateString(i18n.language, { weekday: 'short' }).replace('.', '')}
            </text>
          ))}
          {columns.map((week, w) => (
            <g key={week[0].date.getTime()}>
              {monthLabel(w) && <text x={LABELS + w * cell + 2} y={11} fontSize={11} fill={ts.textMuted}>{monthLabel(w)}</text>}
              {week.map((day, d) => !day.future && (
                <g key={d} onMouseEnter={() => setPicked(day)} onClick={() => setPicked(day)}>
                  <rect x={LABELS + w * cell} y={TOP + d * cell} width={cell} height={cell} fill="transparent" />
                  <circle cx={LABELS + w * cell + cell / 2} cy={TOP + d * cell + cell / 2} r={(cell * sizeOf(day.minutes)) / 2}
                    fill={day.sessions ? ts.accent : ts.textDim} fillOpacity={day.sessions ? 1 : 0.45}
                    stroke={picked === day ? ts.textPrimary : 'none'} strokeWidth={2} />
                </g>
              ))}
            </g>
          ))}
        </svg>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 mt-3">
        <p aria-live="polite" className="t-caption" style={{ color: picked ? ts.textPrimary : ts.textMuted }}>{picked ? describe(picked) : summary}</p>
        <p className="flex items-center gap-2 t-caption" style={{ color: ts.textMuted }} aria-hidden="true">
          {[5, 10, 20, 30].map((m, i) => (
            <span key={m} className="inline-flex items-center gap-1.5">
              <span className="rounded-full inline-block" style={{ width: 18 * sizeOf(m), height: 18 * sizeOf(m), background: ts.accent }} />
              {i === 3 ? '20+' : `≤${m}`}
            </span>
          ))}
          {t('charts.min')}
        </p>
      </div>
    </div>
  );
}
