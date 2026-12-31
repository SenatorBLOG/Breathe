// src/components/UserProgressStrip.tsx
import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useThemeStyles } from '../hooks/useThemeStyles';
import { AuthContext } from './contexts/AuthContext';
import { formatMinutes } from '../utils/sessionStats';

// ── Types ─────────────────────────────────────────────────────────────────────
interface Session {
  sessionDate: string;
  sessionLength?: number | null;
}

// ── Milestones in minutes ─────────────────────────────────────────────────────
const MILESTONES = [60, 300, 600, 1500, 3000, 6000, 12000, 30000]; // 1h 5h 10h 25h 50h 100h 200h 500h

function getNextMilestone(mins: number) {
  const next = MILESTONES.find(m => m > mins) ?? MILESTONES[MILESTONES.length - 1];
  const prev = MILESTONES[MILESTONES.indexOf(next) - 1] ?? 0;
  const pct  = Math.min(100, ((mins - prev) / (next - prev)) * 100);
  const left = next - mins;
  return { next, pct, left };
}

// ── Main component ────────────────────────────────────────────────────────────
export default function UserProgressStrip({ sessions = [] }: { sessions?: Session[] }) {
  const ts = useThemeStyles();
  const { t } = useTranslation();
  const { isAuthenticated } = useContext(AuthContext);
  // ── Not logged in: teaser ────────────────────────────────────────────────
  if (!isAuthenticated) {
    return (
      <div
        style={{
          margin: '0 auto',
          maxWidth: 900,
          width: '100%',
          padding: '0 16px',
        }}
      >
        <Link to="/login" style={{ textDecoration: 'none' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            padding: '14px 24px',
            borderRadius: 16,
            background: ts.cardBg,
            border: `1px solid ${ts.border}`,
            cursor: 'pointer',
            transition: 'border-color 0.2s',
            willChange: 'border-color',
          }}>
            <span style={{ fontSize: 20 }}>🔥</span>
            <span style={{ fontSize: 13, color: ts.textMuted }}>
              {t('progressStrip.signInPrompt')}
            </span>
            <span style={{ fontSize: 13, color: ts.accent, fontWeight: 600, marginLeft: 'auto', whiteSpace: 'nowrap' }}>
              {t('progressStrip.signIn')} →
            </span>
          </div>
        </Link>
      </div>
    );
  }

  const totalMins = Math.round(sessions.reduce((s, x) => s + (x.sessionLength ?? 0), 0));
  const milestone = getNextMilestone(totalMins);
  const formatMins = (mins: number) => formatMinutes(mins, t('charts.h'), t('charts.m'));

  // Colors
  const milestoneColor = ts.accent;

  return (
    <div style={{ margin: '0 auto', maxWidth: 900, width: '100%', padding: '0 16px' }}>

      {/* Totals and the next milestone */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>

        {/* ── Card 2: Total time ── */}
        <div style={{
          padding: '16px 18px',
          borderRadius: 18,
          background: ts.cardBg,
          border: `1px solid ${ts.accent}33`,
          boxShadow: `0 0 24px ${ts.accent}0d`,
          display: 'flex', flexDirection: 'column', justifyContent: 'center',
          backdropFilter: 'blur(12px)',
        }}>
          <div style={{ fontSize: 11, color: ts.textMuted, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 6 }}>
            {t('progressStrip.totalPractice')}
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, color: ts.accentLight, lineHeight: 1, marginBottom: 4 }}>
            {formatMins(totalMins)}
          </div>
          <div style={{ fontSize: 11, color: ts.textMuted }}>
            {t('charts.sessionCount', { count: sessions.length })}
          </div>
        </div>

        {/* ── Card 3: Next milestone ── */}
        <div style={{
          padding: '16px 18px',
          borderRadius: 18,
          background: ts.cardBg,
          border: `1px solid ${milestoneColor}25`,
          boxShadow: `0 0 24px ${milestoneColor}0d`,
          display: 'flex', flexDirection: 'column', justifyContent: 'center',
          backdropFilter: 'blur(12px)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <div style={{ fontSize: 11, color: ts.textMuted, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              {t('progressStrip.nextMilestone')}
            </div>
            <div style={{ fontSize: 11, fontWeight: 700, color: milestoneColor }}>
              🏆 {formatMins(milestone.next)}
            </div>
          </div>

          {/* Progress bar */}
          <div style={{
            height: 6, borderRadius: 99,
            background: ts.cardBgHover,
            overflow: 'hidden', marginBottom: 6,
          }}>
            <div style={{
              height: '100%',
              width: `${milestone.pct}%`,
              borderRadius: 99,
              background: `linear-gradient(90deg, ${milestoneColor}66, ${milestoneColor})`,
              boxShadow: `0 0 10px ${milestoneColor}66`,
              transition: 'width 1s cubic-bezier(0.4,0,0.2,1)',
            }} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 11, color: ts.textMuted }}>
              {t('progressStrip.done', { time: formatMins(totalMins) })}
            </span>
            <span style={{ fontSize: 11, color: milestoneColor, fontWeight: 600 }}>
              {t('progressStrip.toGo', { time: formatMins(Math.max(0, milestone.left)) })}
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}
