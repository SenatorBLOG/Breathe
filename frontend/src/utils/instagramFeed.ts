// The Instagram posts shown on the home page.
//
// The list bundled here always works. When the API has the account connected,
// its list decides what is shown and in which order, and posts we know keep the
// local files and the translated title.
export type PostKind = 'reel' | 'carousel' | 'photo';

export interface Slide { image: string | null; video: string | null }

/** What the button under a post opens on the site. */
export type PostAction =
  | { type: 'practice'; preset: { inhale: number; hold: number; exhale: number; pause: number }; presetName: string }
  | { type: 'page'; to: string };

export interface FeedPost {
  id: string;
  kind: PostKind;
  permalink: string;
  publishedAt: string;
  slides: Slide[];
  /** Translation key, for posts bundled with the site. */
  titleKey?: string;
  /** Translation key of the technique, for live posts: their captions are only in English. */
  techniqueKey?: string;
  caption?: string;
  action: PostAction;
}

export interface ApiPost {
  id: string;
  kind: PostKind;
  caption: string;
  permalink: string;
  publishedAt: string;
  slides: Slide[];
}

const BOX: PostAction = { type: 'practice', presetName: 'Box Breathing', preset: { inhale: 4, hold: 4, exhale: 4, pause: 4 } };
const SLEEP: PostAction = { type: 'practice', presetName: '4-7-8 Breathing', preset: { inhale: 4, hold: 7, exhale: 8, pause: 1 } };
const COHERENT: PostAction = { type: 'practice', presetName: 'Coherent Breathing', preset: { inhale: 5, hold: 0, exhale: 5, pause: 1 } };
const BELLY: PostAction = { type: 'practice', presetName: 'Belly Breathing', preset: { inhale: 4, hold: 0, exhale: 6, pause: 2 } };
const SIGH: PostAction = { type: 'page', to: '/breathing/physiological-sigh' };
const START: PostAction = { type: 'page', to: '/breathing' };

const images = (name: string, count: number): Slide[] =>
  Array.from({ length: count }, (_, i) => ({ image: `/instagram/${name}-${i + 1}.webp`, video: null }));
const reel = (name: string): Slide[] => [{ image: `/instagram/${name}.webp`, video: `/instagram/${name}.mp4` }];

/** Newest first. Media comes from "Breathe Instagram/tools/make_site_media.py". */
export const BUNDLED_POSTS: FeedPost[] = [
  { id: 'progress', kind: 'carousel', permalink: 'https://www.instagram.com/p/DhqIF_DGWUF/', publishedAt: '2027-01-01T12:00:00Z', slides: images('progress', 5), titleKey: 'progress', action: { type: 'page', to: '/statistics' } },
  { id: 'sigh', kind: 'reel', permalink: 'https://www.instagram.com/reel/DhqHVRAo609/', publishedAt: '2027-01-01T12:00:00Z', slides: reel('physiological-sigh'), titleKey: 'sigh', action: SIGH },
  { id: 'tour', kind: 'carousel', permalink: 'https://www.instagram.com/p/DhntqPxmV6D/', publishedAt: '2026-12-31T12:00:00Z', slides: images('app-tour', 7), titleKey: 'tour', action: START },
  { id: 'box', kind: 'reel', permalink: 'https://www.instagram.com/reel/Dhnjd1BIp2S/', publishedAt: '2026-12-31T12:00:00Z', slides: reel('box-breathing'), titleKey: 'box', action: BOX },
];

const HASHTAG_TECHNIQUES: [RegExp, PostAction, string][] = [
  [/#boxbreathing\b/i, BOX, 'techniques.box'],
  [/#478breathing\b/i, SLEEP, 'techniques.sleep478'],
  [/#coherentbreathing\b/i, COHERENT, 'techniques.coherent'],
  [/#(bellybreathing|diaphragmaticbreathing)\b/i, BELLY, 'techniques.belly'],
  [/#physiologicalsigh\b/i, SIGH, 'instagram.posts.sigh'],
];

/** instagram.com/p/X and instagram.com/reel/X can name the same post. */
export function shortcode(permalink: string): string {
  return permalink.match(/\/(?:p|reel|tv)\/([^/?#]+)/)?.[1] ?? permalink;
}

const techniqueFor = (caption: string) => HASHTAG_TECHNIQUES.find(([tag]) => tag.test(caption));

export function actionFor(caption: string): PostAction {
  return techniqueFor(caption)?.[1] ?? START;
}

/** First sentence of a caption, without hashtags, short enough for a title. */
export function captionTitle(caption: string): string {
  const line = caption.split('\n').map((l) => l.replace(/#[\p{L}\p{N}_]+/gu, '').trim()).find(Boolean) ?? '';
  const sentence = line.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? line;
  return sentence.length > 90 ? `${sentence.slice(0, 87).trimEnd()}…` : sentence;
}

export function mergeFeed(live: ApiPost[], bundled: FeedPost[] = BUNDLED_POSTS): FeedPost[] {
  if (!live.length) return bundled;
  const known = new Map(bundled.map((p) => [shortcode(p.permalink), p]));
  return live.map((p) => {
    const local = known.get(shortcode(p.permalink));
    return local ? { ...local, publishedAt: p.publishedAt } : { ...p, action: actionFor(p.caption), techniqueKey: techniqueFor(p.caption)?.[2] };
  });
}

/** Position of a card relative to the open one, the short way round the ring. */
export function ringOffset(index: number, active: number, count: number): number {
  const d = (((index - active) % count) + count) % count;
  return d > count / 2 ? d - count : d;
}
