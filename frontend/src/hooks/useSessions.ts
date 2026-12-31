import { useCallback, useEffect, useState } from 'react';
import api from '../api';
import type { PracticeSession } from '../utils/insights';

/** The signed-in user's sessions. 'error' is kept apart from an empty list, so nobody reads a bad connection as lost progress. */
export function useSessions(enabled = true) {
  const [sessions, setSessions] = useState<PracticeSession[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  const load = useCallback(() => {
    if (!enabled) return;
    setStatus('loading');
    api.get('/sessions')
      .then(r => { setSessions(Array.isArray(r.data) ? r.data : []); setStatus('ready'); })
      .catch(() => setStatus('error'));
  }, [enabled]);

  useEffect(load, [load]);
  return { sessions, status, reload: load };
}
