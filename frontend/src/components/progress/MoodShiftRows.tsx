import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useThemeStyles } from '../../hooks/useThemeStyles';
import { MIN_RATED, type MoodGroup } from '../../utils/insights';

const at = (mood: number) => `${((mood - 1) / 9) * 100}%`;
const signed = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n).toFixed(1)}`;

/** One row per group: mood before (ring) and after (dot) on the same 1–10 line. */
export default function MoodShiftRows({ groups, labelOf, bestId }: {
  groups: MoodGroup[]; labelOf: (id: string) => string; bestId?: string;
}) {
  const ts = useThemeStyles();
  const { t } = useTranslation();
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-4">
      {groups.some(g => g.shift !== null) && <p className="flex items-center gap-4 t-caption" style={{ color: ts.textMuted }}>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full" style={{ border: `2px solid ${ts.accent}` }} />{t('progressPage.before')}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: ts.accent }} />{t('progressPage.after')}
        </span>
        <span className="ml-auto">{t('progressPage.scale')}</span>
      </p>}
      <ul className="flex flex-col gap-4">
        {groups.map(g => {
          const detail = g.shift === null
            ? t('progressPage.moreRatings', { count: MIN_RATED - g.rated })
            : t('progressPage.moodFromTo', { before: g.before!.toFixed(1), after: g.after!.toFixed(1), count: g.rated });
          return (
            <li key={g.id} onMouseEnter={() => setOpen(g.id)} onMouseLeave={() => setOpen(null)} onClick={() => setOpen(g.id)}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="t-body" style={{ color: ts.textPrimary, fontWeight: g.id === bestId ? 600 : 400 }}>{labelOf(g.id)}</span>
                {g.shift !== null && (
                  <span className="t-body font-medium tabular-nums" style={{ color: ts.textPrimary }}>{signed(g.shift)}</span>
                )}
              </div>
              {g.shift !== null && <div className="relative h-5 mx-1.5" aria-hidden="true">
                <span className="absolute left-0 right-0 top-1/2 h-px" style={{ background: ts.border }} />
                <span className="absolute top-1/2 h-0.5 -translate-y-1/2" style={{
                  left: at(Math.min(g.before!, g.after!)), width: `${(Math.abs(g.shift) / 9) * 100}%`, background: ts.accent,
                }} />
                <span className="absolute top-1/2 w-3 h-3 rounded-full -translate-x-1/2 -translate-y-1/2"
                  style={{ left: at(g.before!), border: `2px solid ${ts.accent}`, background: ts.pageBg }} />
                <span className="absolute top-1/2 w-3 h-3 rounded-full -translate-x-1/2 -translate-y-1/2"
                  style={{ left: at(g.after!), background: ts.accent, boxShadow: `0 0 0 2px ${ts.pageBg}` }} />
              </div>}
              <p className="t-caption" style={{ color: open === g.id ? ts.textPrimary : ts.textMuted }}>
                {t('charts.sessionCount', { count: g.sessions })} · {detail}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
