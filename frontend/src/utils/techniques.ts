// The techniques a session can be saved with. The ids are shared with the Android app
// (BREATH_PRESETS there), so one history works on both.

export interface BreathPattern { inhale: number; hold: number; exhale: number; pause: number }

export type TechniqueId =
  'box' | '4-7-8' | 'coherent' | 'belly' | 'wimhof' | 'alternate' | 'deep' | 'energy' | 'morning' | 'balanced';

/** What the player starts with for each technique. */
export const PATTERNS: Record<TechniqueId, BreathPattern> = {
  'box':       { inhale: 4, hold: 4, exhale: 4, pause: 4 },
  '4-7-8':     { inhale: 4, hold: 7, exhale: 8, pause: 1 },
  'coherent':  { inhale: 5, hold: 0, exhale: 5, pause: 1 },
  'belly':     { inhale: 4, hold: 0, exhale: 6, pause: 2 },
  'wimhof':    { inhale: 2, hold: 1, exhale: 2, pause: 1 },
  'alternate': { inhale: 4, hold: 4, exhale: 4, pause: 2 },
  'deep':      { inhale: 4, hold: 0, exhale: 8, pause: 1 },
  'energy':    { inhale: 6, hold: 0, exhale: 2, pause: 1 },
  'morning':   { inhale: 4, hold: 4, exhale: 4, pause: 0 },
  'balanced':  { inhale: 4, hold: 2, exhale: 5, pause: 3 }, // the player's default rhythm
};

const keyOf = (p: BreathPattern) => `${p.inhale}_${p.hold}_${p.exhale}_${p.pause}`;

const BY_PATTERN = new Map<string, TechniqueId>([
  ...(Object.entries(PATTERNS) as [TechniqueId, BreathPattern][]).map(([id, p]) => [keyOf(p), id] as const),
  ['4_2_6_2', 'coherent'], // the "Calm" preset, which the coach calls coherent breathing
  ['4_0_6_1', 'belly'],
]);

/** The value stored with a session. A rhythm without a name is kept as custom_4_0_6_3. */
export function techniqueForPattern(p: BreathPattern): string {
  const id = BY_PATTERN.get(keyOf(p));
  // The app does not know "balanced", but it does show every custom_ rhythm.
  return id && id !== 'balanced' ? id : `custom_${keyOf(p)}`;
}

const ALIASES: Record<string, TechniqueId> = {
  'box-breathing': 'box', 'wim-hof': 'wimhof', 'sleep478': '4-7-8', 'morning-ritual': 'morning',
};

/** A known technique, 'custom' for the user's own rhythms, or null when it was not recorded. */
export function normalizeTechnique(raw?: string | null): TechniqueId | 'custom' | null {
  if (!raw) return null;
  if (Object.keys(PATTERNS).includes(raw)) return raw as TechniqueId;
  if (Object.keys(ALIASES).includes(raw)) return ALIASES[raw];
  if (raw.startsWith('custom_')) return BY_PATTERN.get(raw.slice('custom_'.length)) ?? 'custom';
  return null;
}
