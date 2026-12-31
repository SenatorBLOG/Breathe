import { describe, expect, it } from 'vitest';
import { readTracks, saveTracks, TRACKS_FRESH_MS } from './trackCache';

const memory = () => {
  const data: Record<string, string> = {};
  return {
    getItem: (k: string) => data[k] ?? null,
    setItem: (k: string, v: string) => { data[k] = v; },
  };
};

describe('trackCache', () => {
  it('returns saved tracks as fresh within the window, per tag', () => {
    const store = memory();
    saveTracks(store, 'meditation', [{ id: '1' }], 1000);
    expect(readTracks(store, 'meditation', 2000)).toEqual({ tracks: [{ id: '1' }], fresh: true });
    expect(readTracks(store, 'ambient', 2000)).toBeNull();
  });

  it('keeps old tracks as a stale fallback', () => {
    const store = memory();
    saveTracks(store, 'meditation', [{ id: '1' }], 1000);
    expect(readTracks(store, 'meditation', 1000 + TRACKS_FRESH_MS)?.fresh).toBe(false);
  });

  it('never saves an empty list over a good one', () => {
    const store = memory();
    saveTracks(store, 'meditation', [{ id: '1' }], 1000);
    saveTracks(store, 'meditation', [], 2000);
    expect(readTracks(store, 'meditation', 3000)?.tracks).toHaveLength(1);
  });

  it('survives broken or blocked storage', () => {
    expect(readTracks({ getItem: () => '{oops', setItem: () => {} }, 'meditation')).toBeNull();
    expect(readTracks(null, 'meditation')).toBeNull();
    const blocked = { getItem: () => { throw new Error('no'); }, setItem: () => { throw new Error('no'); } };
    expect(readTracks(blocked, 'meditation')).toBeNull();
    expect(() => saveTracks(blocked, 'meditation', [{ id: '1' }])).not.toThrow();
  });
});
