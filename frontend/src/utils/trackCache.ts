// The track list comes from Jamendo, which limits requests per visitor and per
// month. Keeping it for a few hours means moving around the site costs one
// request instead of one per page load.

const PREFIX = 'breathe_tracks_';
export const TRACKS_FRESH_MS = 6 * 60 * 60 * 1000;

type Store = Pick<Storage, 'getItem' | 'setItem'>;

// Reading window.localStorage throws when the browser blocks site data.
export function browserStore(): Store | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export interface CachedTracks<T> {
  tracks: T[];
  fresh: boolean;
}

export function readTracks<T>(store: Store | null, tag: string, now = Date.now()): CachedTracks<T> | null {
  if (!store) return null;
  try {
    const saved = JSON.parse(store.getItem(PREFIX + tag) || 'null');
    if (!saved || !Array.isArray(saved.tracks) || saved.tracks.length === 0) return null;
    const age = now - saved.savedAt;
    return { tracks: saved.tracks, fresh: age >= 0 && age < TRACKS_FRESH_MS };
  } catch {
    return null;
  }
}

export function saveTracks<T>(store: Store | null, tag: string, tracks: T[], now = Date.now()): void {
  // Jamendo answers 200 with an empty list when it refuses a request.
  if (!store || tracks.length === 0) return;
  try {
    store.setItem(PREFIX + tag, JSON.stringify({ savedAt: now, tracks }));
  } catch {
    // Storage is full or blocked: the next visit simply asks Jamendo again.
  }
}
