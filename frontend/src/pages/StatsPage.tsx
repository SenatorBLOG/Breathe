// src/pages/StatsPage.tsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Activity, ArrowRight, Brain, Heart, Moon, Sparkles, Watch } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import WeeklyActivityChart from '../components/charts/WeeklyActivityChart';
import AnnualProgressChart from '../components/charts/AnnualProgressChart';
import StatsCards from '../components/charts/StatsCards';
import MoodTrackingGrid from '../components/charts/MoodTrackingGrid';
import MonthlyActivityChart from '../components/charts/MonthlyActivityChart';
import HRVCorrelation from '../components/charts/HRVCorrelation';
import PracticeCalendar from '../components/progress/PracticeCalendar';
import MoodShiftRows from '../components/progress/MoodShiftRows';
import StartTechnique from '../components/progress/StartTechnique';
import WeekStrip from '../components/progress/WeekStrip';
import { badgeIcon } from '../components/badges';
import NavBar from '../components/NavBar';
import ThemeBackground from '../components/ThemeBackground';
import Footer from '../components/Footer';
import PageSEO from '../components/PageSEO';
import api from '../api';
import { useHealthData } from '../hooks/useHealthData';
import { useSessions } from '../hooks/useSessions';
import { useThemeStyles } from '../hooks/useThemeStyles';
import { currentStreak, formatMinutes, hasSessionOn } from '../utils/sessionStats';
import {
  bestGroup, comparePeriods, longestStreak, moodByDayPart, moodByTechnique, nextBadges, suggestTechnique,
  type PracticeSession,
} from '../utils/insights';
import type { TechniqueId } from '../utils/techniques';

// The detailed charts need something to draw.
const CHARTS_FROM = 5;

interface NLPInsights {
  totalAnalyzed: number;
  avgScore: number | null;
  topThemes: { theme: string; count: number }[];
  sentimentDist: { positive: number; neutral: number; negative: number };
  timeline: { date: string; score: number; sentiment: string; oneLineSummary: string }[];
}

// ─── Chart wrapper card ───────────────────────────────────────────────────────
function ChartCard({ title, sub, children, className = '' }: {
  title: string; sub?: string; children: React.ReactNode; className?: string;
}) {
  const ts = useThemeStyles();
  return (
    <div className={`flex flex-col gap-3 rounded-2xl p-5 transition-all duration-300 ${className}`}
      style={{
        backgroundColor: ts.cardBg,
        border: `1px solid ${ts.border}`,
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = ts.borderHover; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = ts.border; }}
    >
      <div>
        <h3 className="t-body font-medium" style={{ color: ts.textPrimary }}>{title}</h3>
        {sub && <p className="t-label mt-0.5" style={{ color: ts.textMuted }}>{sub}</p>}
      </div>
      <div className="w-full min-w-0">{children}</div>
    </div>
  );
}

function Panel({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  const ts = useThemeStyles();
  return (
    <section className="rounded-3xl p-5 sm:p-7 flex flex-col gap-5 min-w-0" style={{ backgroundColor: ts.cardBg, border: `1px solid ${ts.border}` }}>
      <div>
        <h2 className="t-heading" style={{ color: ts.textPrimary }}>{title}</h2>
        {sub && <p className="t-body mt-1" style={{ color: ts.textMuted }}>{sub}</p>}
      </div>
      {children}
    </section>
  );
}

// ─── Nobody has practised yet: an invitation, not a wall of zeros ─────────────
function FirstSession() {
  const ts = useThemeStyles();
  const { t } = useTranslation();
  const starts: { id: TechniqueId; goal: string }[] = [
    { id: 'belly', goal: 'calm' }, { id: '4-7-8', goal: 'sleep' }, { id: 'box', goal: 'focus' },
  ];
  return (
    <section className="rounded-3xl p-6 sm:p-10 flex flex-col gap-8" style={{ backgroundColor: ts.cardBg, border: `1px solid ${ts.border}` }}>
      <div className="max-w-xl">
        <h2 className="text-2xl sm:text-3xl font-light leading-snug" style={{ color: ts.textPrimary }}>{t('progressPage.first.title')}</h2>
        <p className="t-body mt-3" style={{ color: ts.textMuted }}>{t('progressPage.first.text')}</p>
      </div>
      <ul className="flex flex-col">
        {starts.map(({ id, goal }) => (
          <li key={id} className="flex flex-wrap items-center justify-between gap-3 py-4" style={{ borderTop: `1px solid ${ts.border}` }}>
            <div>
              <p className="t-subheading" style={{ color: ts.textPrimary }}>{t(`progressPage.first.${goal}`)}</p>
              <p className="t-body" style={{ color: ts.textMuted }}>{t(`progressPage.technique.${id}`)}</p>
            </div>
            <StartTechnique id={id} quiet>{t('progressPage.start')}</StartTechnique>
          </li>
        ))}
      </ul>
      <p className="t-body max-w-xl" style={{ color: ts.textMuted }}>{t('progressPage.first.tip')}</p>
    </section>
  );
}

// ─── Streak, this week and the last months ────────────────────────────────────
function PracticePanel({ sessions }: { sessions: PracticeSession[] }) {
  const ts = useThemeStyles();
  const { t } = useTranslation();
  const streak = currentStreak(sessions), longest = longestStreak(sessions), today = hasSessionOn(sessions);
  const suggestion = suggestTechnique(sessions);
  return (
    <section className="rounded-3xl p-5 sm:p-8 flex flex-col gap-8 min-w-0" style={{ backgroundColor: ts.cardBg, border: `1px solid ${ts.border}` }}>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div>
          <p className="text-4xl sm:text-5xl font-light tabular-nums" style={{ color: ts.textPrimary }}>{t('progressPage.streak', { count: streak })}</p>
          <p className="t-body mt-2" style={{ color: ts.textMuted }}>
            {t(today ? 'progressPage.streakToday' : streak > 0 ? 'progressPage.streakKeep' : 'progressPage.streakNone')}
            {longest > streak && ` ${t('progressPage.longest', { count: longest })}`}
          </p>
        </div>
        <WeekStrip sessions={sessions} />
      </div>
      <PracticeCalendar sessions={sessions} />
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <StartTechnique id={suggestion.technique}>
          {t('progressPage.startNamed', { technique: t(`progressPage.technique.${suggestion.technique}`) })}
        </StartTechnique>
        <p className="t-body flex-1 min-w-[14rem]" style={{ color: ts.textMuted }}>{t(`progressPage.reason.${suggestion.reason}`)}</p>
      </div>
    </section>
  );
}

// ─── What works for this person ───────────────────────────────────────────────
function WhatHelps({ sessions }: { sessions: PracticeSession[] }) {
  const { t } = useTranslation();
  const techniques = moodByTechnique(sessions), parts = moodByDayPart(sessions);
  const bestTechnique = bestGroup(techniques), bestPart = bestGroup(parts);
  const techniqueName = (id: string) => t(`progressPage.technique.${id}`);
  const partName = (id: string) => t(`progressPage.part.${id}`);
  return (
    <div className="grid lg:grid-cols-2 gap-5 items-start">
      <Panel title={t('progressPage.byTechnique')}
        sub={bestTechnique
          ? t('progressPage.bestTechnique', { technique: techniqueName(bestTechnique.id), shift: bestTechnique.shift!.toFixed(1) })
          : t(techniques.length ? 'progressPage.techniqueSoon' : 'progressPage.techniqueNone')}>
        {techniques.length > 0 && <MoodShiftRows groups={techniques} labelOf={techniqueName} bestId={bestTechnique?.id} />}
      </Panel>
      <Panel title={t('progressPage.byPart')}
        sub={bestPart
          ? t(`progressPage.bestPart.${bestPart.id}`, { shift: bestPart.shift!.toFixed(1) })
          : t('progressPage.partSoon')}>
        {parts.some(p => p.shift !== null) && <MoodShiftRows groups={parts} labelOf={partName} bestId={bestPart?.id} />}
      </Panel>
    </div>
  );
}

// ─── Last 30 days against the 30 before ───────────────────────────────────────
function LastMonth({ sessions }: { sessions: PracticeSession[] }) {
  const ts = useThemeStyles();
  const { t } = useTranslation();
  const { current, previous } = comparePeriods(sessions);
  const minutes = (n: number) => formatMinutes(n, t('charts.h'), t('charts.m'));
  const rows = [
    { label: t('progressPage.timePractised'), now: minutes(current.minutes), before: minutes(previous.minutes) },
    { label: t('charts.sessions'), now: String(current.sessions), before: String(previous.sessions) },
    { label: t('progressPage.daysPractised'), now: t('progressPage.ofDays', { days: current.days }), before: t('progressPage.ofDays', { days: previous.days }) },
  ];
  return (
    <Panel title={t('progressPage.last30')}>
      <dl className="flex flex-col">
        {rows.map((r, i) => (
          <div key={r.label} className="flex items-baseline justify-between gap-4 py-3" style={{ borderTop: i ? `1px solid ${ts.border}` : 'none' }}>
            <dt className="t-body" style={{ color: ts.textMuted }}>{r.label}</dt>
            <dd className="text-right">
              <span className="text-xl font-medium" style={{ color: ts.textPrimary }}>{r.now}</span>
              {previous.sessions > 0 && <span className="block t-caption" style={{ color: ts.textMuted }}>{t('progressPage.wasBefore', { value: r.before })}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}

function NextBadges({ sessions, earned }: { sessions: PracticeSession[]; earned: string[] }) {
  const ts = useThemeStyles();
  const { t } = useTranslation();
  const badges = nextBadges(sessions, earned);
  return (
    <Panel title={t('progressPage.nextBadges')}>
      {badges.length === 0 && <p className="t-body" style={{ color: ts.textMuted }}>{t('progressPage.allBadges')}</p>}
      <ul className="flex flex-col gap-5">
        {badges.map(b => (
          <li key={b.id} className="flex items-center gap-4">
            <span className="w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0" style={{ border: `1px solid ${ts.border}` }}>{badgeIcon(b.id)}</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between gap-3">
                <p className="t-body font-medium" style={{ color: ts.textPrimary }}>{t(`badges.${b.id}.title`)}</p>
                <p className="t-caption tabular-nums" style={{ color: ts.textMuted }}>{t('progressPage.ofGoal', { value: b.value, goal: b.goal })}</p>
              </div>
              <div className="h-1.5 rounded-full mt-1.5 overflow-hidden" style={{ background: `${ts.accent}2E` }}>
                <div className="h-full rounded-full" style={{ width: `${(b.value / b.goal) * 100}%`, background: ts.accent }} />
              </div>
              <p className="t-caption mt-1" style={{ color: ts.textMuted }}>{t(`badges.${b.id}.desc`)}</p>
            </div>
          </li>
        ))}
      </ul>
      <Link to="/profile#badges" className="t-body underline underline-offset-4 self-start" style={{ color: ts.textPrimary }}>{t('progressPage.seeBadges')}</Link>
    </Panel>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export function StatsSection() {
  const { t } = useTranslation();
  const ts = useThemeStyles();
  const { sessions, status, reload } = useSessions();
  const [nlp, setNlp] = useState<NLPInsights | null>(null);
  const [earned, setEarned] = useState<string[]>([]);
  const { data: health, loading: healthLoading } = useHealthData();

  useEffect(() => {
    // Both are extras: the page works without them.
    api.get('/nlp/insights').then(r => setNlp(r.data)).catch(() => {});
    api.get('/auth/me').then(r => setEarned((r.data?.achievements ?? []).map((a: { id: string }) => a.id))).catch(() => {});
  }, []);

  const totalMins = Math.round(sessions.reduce((sum, s) => sum + (Number(s.sessionLength) || 0), 0));

  return (
    <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 pt-10 pb-20 flex flex-col gap-5">
      <header className="mb-3">
        <h1 className="text-3xl sm:text-4xl font-light" style={{ color: ts.textPrimary }}>{t('stats.title')}</h1>
        {sessions.length > 0 && (
          <p className="t-body mt-2" style={{ color: ts.textMuted }}>
            {t('progressPage.total', { time: formatMinutes(totalMins, t('charts.h'), t('charts.m')), sessions: t('charts.sessionCount', { count: sessions.length }) })}
          </p>
        )}
      </header>

      {status === 'loading' && (
        <div className="flex flex-col gap-5 animate-pulse" aria-busy="true">
          <div className="h-96 rounded-3xl" style={{ background: ts.cardBg }} />
          <div className="h-60 rounded-3xl" style={{ background: ts.cardBg }} />
        </div>
      )}

      {status === 'error' && (
        <section className="rounded-3xl p-8 flex flex-col items-start gap-4" style={{ backgroundColor: ts.cardBg, border: `1px solid ${ts.border}` }}>
          <p className="t-subheading" style={{ color: ts.textPrimary }}>{t('progressPage.loadError')}</p>
          <button onClick={reload} className="px-6 py-3 rounded-full t-body font-medium text-white" style={{ background: ts.btnGradient }}>{t('progressPage.retry')}</button>
        </section>
      )}

      {status === 'ready' && sessions.length === 0 && <FirstSession />}

      {status === 'ready' && sessions.length > 0 && (
        <>
          <PracticePanel sessions={sessions} />
          <WhatHelps sessions={sessions} />
          <div className="grid lg:grid-cols-2 gap-5 items-start">
            <LastMonth sessions={sessions} />
            <NextBadges sessions={sessions} earned={earned} />
          </div>

          {/* Health data panel */}
          {health.sources.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {health.avgSleep7d && (
                <div className="flex flex-col gap-1.5 p-4 rounded-2xl"
                  style={{
                    backgroundColor: ts.cardBg,
                    border: `1px solid ${ts.border}`,
                  }}>
                  <div className="flex items-center gap-1.5">
                    <Moon size={12} style={{ color: ts.accent }} />
                    <p className="t-label" style={{ color: ts.textMuted }}>
                      {t('stats.avgSleep7d')}
                    </p>
                  </div>
                  <p className="t-heading font-medium tabular-nums" style={{ color: ts.textPrimary }}>
                    {Math.floor(health.avgSleep7d/60)}h{health.avgSleep7d%60}m
                  </p>
                  <p className="t-caption" style={{
                    color: health.sleepQuality === 'good' ? ts.accent : health.sleepQuality === 'fair' ? '#FFD97D' : '#FF8A8A'
                  }}>
                    {health.sleepQuality}
                  </p>
                </div>
              )}
              {health.avgHRV7d && (
                <div className="flex flex-col gap-1.5 p-4 rounded-2xl"
                  style={{
                    backgroundColor: ts.cardBg,
                    border: `1px solid ${ts.border}`,
                  }}>
                  <div className="flex items-center gap-1.5">
                    <Activity size={12} style={{ color: ts.accent }} />
                    <p className="t-label" style={{ color: ts.textMuted }}>
                      {t('stats.avgHRV7d')}
                    </p>
                  </div>
                  <p className="t-heading font-medium tabular-nums" style={{ color: ts.textPrimary }}>
                    {health.avgHRV7d}ms
                  </p>
                  <p className="t-caption" style={{ color: ts.textMuted }}>
                    {t('stats.heartRateVariability')}
                  </p>
                </div>
              )}
              {health.restingHR && (
                <div className="flex flex-col gap-1.5 p-4 rounded-2xl"
                  style={{
                    backgroundColor: ts.cardBg,
                    border: `1px solid ${ts.border}`,
                  }}>
                  <div className="flex items-center gap-1.5">
                    <Heart size={12} style={{ color: '#FF8A8A' }} />
                    <p className="t-label" style={{ color: ts.textMuted }}>
                      {t('stats.restingHR')}
                    </p>
                  </div>
                  <p className="t-heading font-medium tabular-nums" style={{ color: ts.textPrimary }}>
                    {health.restingHR} bpm
                  </p>
                  <p className="t-caption" style={{ color: ts.textMuted }}>
                    {t('stats.lastRecorded')}
                  </p>
                </div>
              )}
              {health.recoveryScore !== null && (
                <div className="flex flex-col gap-1.5 p-4 rounded-2xl"
                  style={{
                    backgroundColor: ts.cardBg,
                    border: `1px solid ${ts.border}`,
                  }}>
                  <div className="flex items-center gap-1.5">
                    <Sparkles size={12} style={{ color: ts.accent }} />
                    <p className="t-label" style={{ color: ts.textMuted }}>
                      {t('stats.recovery')}
                    </p>
                  </div>
                  <p className="t-heading font-medium tabular-nums" style={{ color: ts.textPrimary }}>
                    {health.recoveryScore}/100
                  </p>
                  <div className="h-1 rounded-full overflow-hidden" style={{ backgroundColor: ts.border }}>
                    <div className="h-full rounded-full transition-all"
                      style={{
                        width: `${health.recoveryScore}%`,
                        background: health.recoveryScore >= 75 ? ts.accent : health.recoveryScore >= 50 ? ts.accentLight : '#FF8A8A'
                      }} />
                  </div>
                </div>
              )}
              <div className="sm:col-span-4 flex items-center justify-between px-1">
                <p className="t-caption" style={{ color: ts.textMuted }}>
                  <Watch size={9} className="inline mr-1" />
                  {health.sources.map(s => s === 'health_connect' ? t('stats.healthConnect') : s === 'apple_health' ? t('stats.appleHealth') : s === 'google_fit' ? t('stats.googleFit') : t('stats.fitbit')).join(', ')}
                </p>
                <Link to="/profile?tab=devices" className="t-caption hover:underline" style={{ color: ts.accent }}>
                  {t('stats.manageIntegrations')}
                </Link>
              </div>
            </div>
          )}

          {/* Emotional Intelligence section */}
          {nlp && nlp.totalAnalyzed > 0 && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Brain size={12} style={{ color: ts.accent }} />
                  <p className="t-label" style={{ color: ts.textMuted }}>
                    {t('stats.emotionalIntelligence')}
                  </p>
                </div>
                <Link to="/journal" className="t-caption hover:underline flex items-center gap-1" style={{ color: ts.accent }}>
                  {t('stats.viewJournal')} <ArrowRight size={11} />
                </Link>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Score timeline chart */}
                {nlp.timeline.length > 1 && (
                  <ChartCard title={t('stats.emotionalScore')} sub={t('stats.emotionalScoreSub')}>
                    <ResponsiveContainer width="100%" height={140}>
                      <LineChart data={nlp.timeline.map(entry => ({
                        date: new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                        score: entry.score,
                      }))}>
                        <XAxis dataKey="date" tick={{ fontSize: 10, fill: ts.textMuted }} axisLine={false} tickLine={false} />
                        <YAxis domain={[-1, 1]} tick={{ fontSize: 10, fill: ts.textMuted }} axisLine={false} tickLine={false} width={28} />
                        <ReferenceLine y={0} stroke={ts.border} strokeDasharray="3 3" />
                        <Tooltip
                          contentStyle={{ backgroundColor: ts.cardBg, border: `1px solid ${ts.border}`, borderRadius: 12, fontSize: 11 }}
                          labelStyle={{ color: ts.textSecondary }}
                          itemStyle={{ color: ts.accent }}
                          formatter={(v: number) => [v.toFixed(2), t('sessions.card.score')]}
                        />
                        <Line
                          type="monotone" dataKey="score"
                          stroke={ts.accent} strokeWidth={2} dot={false}
                          activeDot={{ r: 4, fill: ts.accent }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </ChartCard>
                )}

                {/* Top themes + sentiment dist */}
                <div
                  className="flex flex-col gap-3 rounded-2xl p-5"
                  style={{ backgroundColor: ts.cardBg, border: `1px solid ${ts.border}` }}
                >
                  <div>
                    <h3 className="t-body font-medium" style={{ color: ts.textPrimary }}>{t('stats.recurringThemes')}</h3>
                    <p className="t-label mt-0.5" style={{ color: ts.textMuted }}>
                      {t('stats.basedOn', { count: nlp.totalAnalyzed })}
                    </p>
                  </div>

                  {nlp.topThemes.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {nlp.topThemes.map(({ theme, count }) => (
                        <span
                          key={theme}
                          className="t-caption px-2.5 py-1 rounded-full capitalize"
                          style={{ backgroundColor: `${ts.accent}18`, color: ts.accent }}
                        >
                          {theme} · {count}
                        </span>
                      ))}
                    </div>
                  )}

                  <div>
                    <p className="t-label mb-1.5" style={{ color: ts.textMuted }}>
                      {t('stats.sentimentSplit')}
                    </p>
                    <div className="flex h-2 rounded-full overflow-hidden gap-0.5">
                      {nlp.sentimentDist.positive > 0 && (
                        <div style={{ flex: nlp.sentimentDist.positive, background: ts.accent }} className="rounded-full" />
                      )}
                      {nlp.sentimentDist.neutral > 0 && (
                        <div style={{ flex: nlp.sentimentDist.neutral, background: '#7AAEC8' }} className="rounded-full" />
                      )}
                      {nlp.sentimentDist.negative > 0 && (
                        <div style={{ flex: nlp.sentimentDist.negative, background: '#FF8A8A' }} className="rounded-full" />
                      )}
                    </div>
                    <div className="flex gap-3 mt-1.5">
                      <span className="t-caption" style={{ color: ts.accent }}>{t('stats.sentimentPositive', { count: nlp.sentimentDist.positive })}</span>
                      <span className="t-caption" style={{ color: '#7AAEC8' }}>{t('stats.sentimentNeutral', { count: nlp.sentimentDist.neutral })}</span>
                      <span className="t-caption" style={{ color: '#FF8A8A' }}>{t('stats.sentimentDifficult', { count: nlp.sentimentDist.negative })}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {sessions.length < CHARTS_FROM ? (
            <p className="t-body mt-2" style={{ color: ts.textMuted }}>{t('progressPage.chartsSoon', { count: CHARTS_FROM - sessions.length })}</p>
          ) : (
            <>
              <h2 className="text-2xl font-light mt-8" style={{ color: ts.textPrimary }}>{t('progressPage.allCharts')}</h2>
              {/* Weekly + Annual charts */}
              <div className="grid grid-cols-1 gap-5">
                <ChartCard title={t("stats.weeklyActivity")} sub={t('stats.weeklyActivitySub')}>
                  <WeeklyActivityChart />
                </ChartCard>
                <ChartCard title={t("stats.annualProgress")} sub={t('stats.annualProgressSub')}>
                  <AnnualProgressChart />
                </ChartCard>
              </div>

              {/* Mood + Monthly side by side */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <ChartCard title={t("stats.moodTracking")} sub={t('stats.moodTrackingSub')}>
                  <MoodTrackingGrid />
                </ChartCard>
                <ChartCard title={t("stats.monthlyOverview")} sub={t('stats.monthlyOverviewSub')}>
                  <MonthlyActivityChart />
                </ChartCard>
              </div>
              {/* StatsCards */}
              <div className="rounded-2xl p-5"
                style={{
                  backgroundColor: ts.cardBg,
                  border: `1px solid ${ts.border}`,
                }}>
                <div className="mb-3">
                  <h3 className="t-body font-medium" style={{ color: ts.textPrimary }}>
                    {t('stats.keyMetrics')}
                  </h3>
                  <p className="t-label mt-0.5" style={{ color: ts.textMuted }}>
                    {t('stats.averagesAll')}
                  </p>
                </div>
                <StatsCards />
              </div>
            </>
          )}

          {healthLoading || health.sources.length > 0 ? (
            <ChartCard
              title={t('stats.hrvTitle')}
              sub={t('stats.hrvSub')}
            >
              <HRVCorrelation
                hrv={health.hrv}
                sessions={sessions}
                loadingHealth={healthLoading}
              />
            </ChartCard>
          ) : (
            <p className="t-body" style={{ color: ts.textMuted }}>
              {t('charts.connectSmartwatch')}.{' '}
              <Link to="/profile?tab=devices" className="underline underline-offset-4" style={{ color: ts.textPrimary }}>{t('progressPage.devices')}</Link>
            </p>
          )}
        </>
      )}
    </main>
  );
}

export default function StatsPage() {
  return (
    <div className="relative flex flex-col min-h-screen font-montserrat">
      <PageSEO
        title="Progress & Stats | Breathe"
        description="Explore your breathing journey — mood trends, calmness scores, weekly streaks, and detailed session analytics."
        canonical="/statistics"
        noIndex
      />
      <ThemeBackground />
      <div className="relative z-10 flex flex-col min-h-screen">
        <NavBar />
        <StatsSection />
        <Footer />
      </div>
    </div>
  );
}