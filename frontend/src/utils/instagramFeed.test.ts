import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BUNDLED_POSTS, actionFor, captionTitle, mergeFeed, ringOffset, type ApiPost } from './instagramFeed';
import en from '../locales/en/translation.json';
import ru from '../locales/ru/translation.json';
import es from '../locales/es/translation.json';

const live = (over: Partial<ApiPost>): ApiPost => ({
  id: '9', kind: 'reel', caption: '', permalink: 'https://www.instagram.com/reel/NEW/', publishedAt: '2027-01-03T00:00:00Z',
  slides: [{ image: 'https://cdn/x.jpg', video: null }], ...over,
});

describe('bundled posts', () => {
  it('have every file and a title in all three languages', () => {
    for (const p of BUNDLED_POSTS) {
      for (const s of p.slides) for (const f of [s.image, s.video]) if (f) expect(fs.existsSync(`public${f}`), f).toBe(true);
      for (const l of [en, ru, es]) expect((l.instagram.posts as Record<string, string>)[p.titleKey!], p.id).toBeTruthy();
    }
  });
});

describe('mergeFeed', () => {
  it('keeps the bundled posts when the account is not connected', () => {
    expect(mergeFeed([])).toBe(BUNDLED_POSTS);
  });
  it('follows the live order and keeps local files for known posts', () => {
    const box = BUNDLED_POSTS.find((p) => p.id === 'box')!;
    const feed = mergeFeed([live({ caption: 'Sleep #478breathing' }), live({ permalink: box.permalink.replace('/reel/', '/p/') })]);
    expect(feed).toHaveLength(2);
    expect(feed[0].action).toMatchObject({ presetName: '4-7-8 Breathing' });
    expect(feed[1].slides).toEqual(box.slides);
  });
});

it('names the technique of a live post in all three languages', () => {
  for (const tag of ['boxbreathing', '478breathing', 'coherentbreathing', 'bellybreathing', 'physiologicalsigh']) {
    const key = mergeFeed([live({ caption: `Try this. #${tag}` })])[0].techniqueKey!;
    for (const l of [en, ru, es]) {
      const name = key.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown>)?.[k], l);
      expect(typeof name, `${tag} ${key}`).toBe('string');
    }
  }
  expect(mergeFeed([live({ caption: 'News' })])[0].techniqueKey).toBeUndefined();
});

it('picks the exercise from the hashtags', () => {
  expect(actionFor('calm #BoxBreathing #calm')).toMatchObject({ type: 'practice', presetName: 'Box Breathing' });
  expect(actionFor('no tags')).toEqual({ type: 'page', to: '/breathing' });
});

it('makes a short title from a caption', () => {
  expect(captionTitle('\n#calm\nStressed? Try box breathing.')).toBe('Stressed?');
  expect(captionTitle('a'.repeat(200)).length).toBeLessThanOrEqual(90);
});

it('goes the short way round the ring', () => {
  expect([0, 1, 2, 3].map((i) => ringOffset(i, 0, 4))).toEqual([0, 1, 2, -1]);
  expect([0, 1].map((i) => ringOffset(i, 1, 2))).toEqual([1, 0]);
});
