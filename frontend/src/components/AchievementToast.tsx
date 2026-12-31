// src/components/AchievementToast.tsx
// Call showAchievements(unlocked) after a session is saved.
import React from 'react';
import { toast } from 'sonner';
import { THEME_STYLES, useThemeStyles } from '../hooks/useThemeStyles';
import { badgeIcon } from './badges';
import i18n from '../i18n';

interface Achievement { id: string; title?: string; desc?: string; }

// The server sends English; a badge this version does not know yet keeps that text.
const titleOf = (a: Achievement) => i18n.t(`badges.${a.id}.title`, { defaultValue: a.title ?? a.id });
const descOf = (a: Achievement) => i18n.t(`badges.${a.id}.desc`, { defaultValue: a.desc ?? '' });

export function showAchievements(list: Achievement[], theme: 'night' | 'day' | 'nature' = 'night') {
  const ts = THEME_STYLES[theme];
  list.forEach((a, i) => {
    setTimeout(() => {
      toast.custom(() => (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '14px 18px', borderRadius: 16,
          background: ts.cardBgHover,
          border: `1px solid ${ts.borderHover}`,
          boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
          minWidth: 260,
        }}>
          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36 }}>{badgeIcon(a.id)}</span>
          <div>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: ts.textMuted }}>
              {i18n.t('achievement.unlocked')}
            </p>
            <p style={{ margin: '2px 0 0', fontSize: 14, color: ts.textPrimary, fontWeight: 600 }}>
              {titleOf(a)}
            </p>
            <p style={{ margin: '1px 0 0', fontSize: 11, color: ts.textDim }}>
              {descOf(a)}
            </p>
          </div>
        </div>
      ), { duration: 4000 });
    }, i * 800);
  });
}

// ── Badge component for ProfilePage display ───────────────────────────────────
export function AchievementBadge({ achievement, earned, earnedAt }: {
  achievement: Achievement;
  earned: boolean;
  earnedAt?: string;
}) {
  const ts = useThemeStyles();
  return (
    <div title={descOf(achievement)} style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      gap: 4, padding: '12px 6px', borderRadius: 14,
      background: earned ? `${ts.accent}1A` : 'transparent',
      border: `1px ${earned ? 'solid' : 'dashed'} ${earned ? ts.borderHover : ts.border}`,
    }}>
      <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, filter: earned ? 'none' : 'grayscale(1)', opacity: earned ? 1 : 0.55 }}>
        {badgeIcon(achievement.id)}
      </span>
      <span style={{ fontSize: 12, fontWeight: 600, color: earned ? ts.textPrimary : ts.textMuted, textAlign: 'center', lineHeight: 1.25 }}>
        {titleOf(achievement)}
      </span>
      <span style={{ fontSize: 11, color: ts.textMuted, textAlign: 'center', lineHeight: 1.3 }}>
        {earned && earnedAt
          ? new Date(earnedAt).toLocaleDateString(i18n.language, { month: 'short', day: 'numeric' })
          : descOf(achievement)}
      </span>
    </div>
  );
}
