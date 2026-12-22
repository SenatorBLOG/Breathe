import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  challengeTitle, challengeSubtitle, badgeLabel, challengeTag, presetText, KNOWN_CHALLENGE_SLUGS,
} from './challengeText';

const energy = {
  slug: 'energy-21',
  title: 'Energy Boost — 21 Days',
  subtitle: 'Supercharge your body with oxygen and fire',
  badge: { label: 'Energizer' },
};

describe('challenge texts', () => {
  it('shows Russian and Spanish titles, subtitles and badges', () => {
    expect(challengeTitle(energy, 'ru')).toBe('Заряд энергии — 21 день');
    expect(challengeTitle(energy, 'es-ES')).toBe('Impulso de energía — 21 días');
    expect(challengeSubtitle(energy, 'ru')).toBe('Наполните тело кислородом и огнём');
    expect(badgeLabel(energy.slug, energy.badge.label, 'es')).toBe('Pura energía');
  });

  it('keeps the server English for English and for unknown challenges', () => {
    expect(challengeTitle(energy, 'en')).toBe(energy.title);
    expect(badgeLabel(energy.slug, 'Energizer', 'en-US')).toBe('Energizer');
    const fresh = { slug: 'new-30', title: 'Brand New — 30 Days', subtitle: 'Soon' };
    expect(challengeTitle(fresh, 'ru')).toBe('Brand New — 30 Days');
    expect(challengeSubtitle(fresh, 'es')).toBe('Soon');
    expect(challengeTitle(null, 'ru')).toBe('');
  });

  it('translates tags and the breathing rhythm', () => {
    expect(challengeTag('stress', 'ru')).toBe('стресс');
    expect(challengeTag('advanced', 'es')).toBe('avanzado');
    expect(challengeTag('focus', 'en')).toBe('focus');
    expect(challengeTag('unknown-tag', 'ru')).toBe('unknown-tag');
    const box = { inhale: 4, hold: 4, exhale: 4, pause: 4 };
    expect(presetText(box, 'en')).toBe('4s in · 4s hold · 4s out · 4s pause');
    expect(presetText({ inhale: 2, hold: 0, exhale: 2, pause: 0 }, 'ru')).toBe('2 с вдох · 2 с выдох');
    expect(presetText(box, 'es')).toBe('4 s inhalar · 4 s retener · 4 s exhalar · 4 s pausa');
    expect(presetText(undefined, 'ru')).toBeNull();
  });

  it('has a translation for every challenge the server seeds', () => {
    const seedFile = fileURLToPath(new URL('../../../api/models/Challenge.js', import.meta.url));
    const slugs = [...readFileSync(seedFile, 'utf8').matchAll(/slug:\s*'([^']+)'/g)].map(m => m[1]);
    expect(slugs.length).toBeGreaterThan(0);
    expect(KNOWN_CHALLENGE_SLUGS.slice().sort()).toEqual(slugs.slice().sort());
  });
});
