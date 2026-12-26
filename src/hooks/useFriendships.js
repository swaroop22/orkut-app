import { useCallback, useEffect, useState } from 'react';
import { supabaseService } from '../services/supabaseService';

const EMPTY = { key: null, friends: [], incoming: [], outgoing: [], error: '' };

/**
 * One member's friends. The database only includes pending requests
 * when the viewer is one of the two people involved.
 */
export function useFriendships(memberId, viewerId) {
  const [state, setState] = useState(EMPTY);
  const [version, setVersion] = useState(0);
  const key = `${memberId}:${viewerId}`;

  useEffect(() => {
    if (!memberId) return undefined;
    let cancelled = false;
    supabaseService.getFriendships(memberId).then(
      (lists) => {
        if (!cancelled) setState({ key, ...lists, error: '' });
      },
      () => {
        if (!cancelled) setState({ ...EMPTY, key, error: 'Friends could not be loaded.' });
      }
    );
    return () => {
      cancelled = true;
    };
  }, [memberId, key, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  // Pick up requests that arrived while the member was in another window
  useEffect(() => {
    window.addEventListener('focus', reload);
    return () => window.removeEventListener('focus', reload);
  }, [reload]);

  const current = state.key === key ? state : EMPTY;
  return { ...current, isLoading: current.key === null, reload };
}
