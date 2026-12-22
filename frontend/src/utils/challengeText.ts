// Challenge titles, subtitles and badge names arrive from the server in English
// (api/models/Challenge.js). This keeps the Russian and Spanish versions, keyed by
// slug; the Android app uses the same wording (utils/Translations.kt).
// A challenge this file doesn't know yet is shown in the server's English.

type Lang = 'ru' | 'es';
interface Texts { title: string; subtitle: string; badge: string }

const CHALLENGE_TEXT: Record<string, Record<Lang, Texts>> = {
  'box-7': {
    ru: { title: 'Квадратное дыхание — 7 дней', subtitle: 'Фокус и спокойствие за одну неделю', badge: 'Знаток квадрата' },
    es: { title: 'Respiración cuadrada — 7 días', subtitle: 'Gane enfoque y calma en una semana', badge: 'Aprendiz del cuadrado' },
  },
  'morning-7': {
    ru: { title: 'Утренний ритуал — 7 дней', subtitle: 'Начинайте каждый день осознанно и бодро', badge: 'Ранняя пташка' },
    es: { title: 'Ritual matutino — 7 días', subtitle: 'Empiece cada día con intención y energía', badge: 'Madrugador' },
  },
  'sleep-7': {
    ru: { title: 'Перезагрузка сна — 7 дней', subtitle: 'Новый вечерний ритуал для глубокого отдыха', badge: 'Крепкий сон' },
    es: { title: 'Reinicio del sueño — 7 días', subtitle: 'Renueve su rutina nocturna para un descanso profundo', badge: 'Sueño profundo' },
  },
  'box-21': {
    ru: { title: 'Квадратное дыхание — 21 день', subtitle: 'Закрепите привычку к фокусу навсегда', badge: 'Мастер квадрата' },
    es: { title: 'Respiración cuadrada — 21 días', subtitle: 'Afiance el hábito del enfoque para siempre', badge: 'Maestro del cuadrado' },
  },
  'anxiety-21': {
    ru: { title: 'Прощай, тревога — 21 день', subtitle: 'Перестройте реакцию на стресс в самом корне', badge: 'Спокойный ум' },
    es: { title: 'Adiós, ansiedad — 21 días', subtitle: 'Reprograme su respuesta al estrés desde la raíz', badge: 'Mente en calma' },
  },
  'energy-21': {
    ru: { title: 'Заряд энергии — 21 день', subtitle: 'Наполните тело кислородом и огнём', badge: 'Сгусток энергии' },
    es: { title: 'Impulso de energía — 21 días', subtitle: 'Llene su cuerpo de oxígeno y fuego', badge: 'Pura energía' },
  },
};

export const KNOWN_CHALLENGE_SLUGS = Object.keys(CHALLENGE_TEXT);

function lookup(slug: string | undefined, lang: string): Texts | undefined {
  if (!slug) return undefined;
  const code = lang.slice(0, 2);
  if (code !== 'ru' && code !== 'es') return undefined;
  return CHALLENGE_TEXT[slug]?.[code];
}

interface ChallengeLike { slug?: string; title?: string; subtitle?: string; badge?: { label?: string } | null }

export const challengeTitle = (c: ChallengeLike | null | undefined, lang: string): string =>
  lookup(c?.slug, lang)?.title ?? c?.title ?? '';

export const challengeSubtitle = (c: ChallengeLike | null | undefined, lang: string): string =>
  lookup(c?.slug, lang)?.subtitle ?? c?.subtitle ?? '';

/** Badge name for a challenge; `serverLabel` is the English label stored with it. */
export const badgeLabel = (slug: string | undefined, serverLabel: string | undefined, lang: string): string =>
  lookup(slug, lang)?.badge ?? serverLabel ?? '';

const TAG_TEXT: Record<string, Record<Lang, string>> = {
  focus:        { ru: 'фокус',       es: 'enfoque' },
  stress:       { ru: 'стресс',      es: 'estrés' },
  anxiety:      { ru: 'тревога',     es: 'ansiedad' },
  sleep:        { ru: 'сон',         es: 'sueño' },
  energy:       { ru: 'энергия',     es: 'energía' },
  morning:      { ru: 'утро',        es: 'mañana' },
  beginner:     { ru: 'новичок',     es: 'principiante' },
  intermediate: { ru: 'средний',     es: 'intermedio' },
  advanced:     { ru: 'продвинутый', es: 'avanzado' },
};

export const challengeTag = (tag: string, lang: string): string => {
  const code = lang.slice(0, 2);
  return code === 'ru' || code === 'es' ? TAG_TEXT[tag]?.[code] ?? tag : tag;
};

const PHASE_TEXT: Record<'en' | Lang, [string, string, string, string, string]> = {
  //    unit  inhale     hold       exhale     pause
  en: ['s',  'in',      'hold',    'out',     'pause'],
  ru: [' с', 'вдох',    'задержка', 'выдох',  'пауза'],
  es: [' s', 'inhalar', 'retener', 'exhalar', 'pausa'],
};

interface Preset { inhale?: number; hold?: number; exhale?: number; pause?: number }

/** "4s in · 4s hold · 4s out", in the page language; null when there is no preset. */
export function presetText(p: Preset | undefined, lang: string): string | null {
  if (!p) return null;
  const code = lang.slice(0, 2);
  const [unit, inhale, hold, exhale, pause] = PHASE_TEXT[code === 'ru' || code === 'es' ? code : 'en'];
  const parts: string[] = [];
  if (p.inhale) parts.push(`${p.inhale}${unit} ${inhale}`);
  if (p.hold)   parts.push(`${p.hold}${unit} ${hold}`);
  if (p.exhale) parts.push(`${p.exhale}${unit} ${exhale}`);
  if (p.pause)  parts.push(`${p.pause}${unit} ${pause}`);
  return parts.length ? parts.join(' · ') : null;
}
