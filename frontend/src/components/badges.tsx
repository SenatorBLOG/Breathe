// Every badge the server can award (api/services/achievementService.js), with its icon.
// Titles and descriptions are in the locale files under badges.<id>.
import React from 'react';
import {
  Dumbbell, Flame, Moon, Smile, Sparkles, Star, Sunrise, Target, Trophy, Waves, Wind, Zap,
} from 'lucide-react';

export const BADGES: { id: string; icon: React.ReactNode }[] = [
  { id: 'first_breath', icon: <Wind     size={20} color="#7AC4FF" /> },
  { id: 'sessions_5',   icon: <Star     size={20} color="#FFD700" /> },
  { id: 'sessions_10',  icon: <Target   size={20} color="#4A9EFF" /> },
  { id: 'sessions_50',  icon: <Dumbbell size={20} color="#A78BFA" /> },
  { id: 'sessions_100', icon: <Trophy   size={20} color="#F59E0B" /> },
  { id: 'streak_3',     icon: <Flame    size={20} color="#F97316" /> },
  { id: 'streak_7',     icon: <Zap      size={20} color="#FACC15" /> },
  { id: 'streak_30',    icon: <Sparkles size={20} color="#C084FC" /> },
  { id: 'long_session', icon: <Waves    size={20} color="#38BDF8" /> },
  { id: 'early_bird',   icon: <Sunrise  size={20} color="#FB923C" /> },
  { id: 'night_owl',    icon: <Moon     size={20} color="#818CF8" /> },
  { id: 'mood_boost',   icon: <Smile    size={20} color="#34D399" /> },
];

export const badgeIcon = (id: string) => BADGES.find(b => b.id === id)?.icon ?? <Star size={20} color="#FFD700" />;
