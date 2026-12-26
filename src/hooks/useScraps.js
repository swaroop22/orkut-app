import { useCallback, useEffect, useState } from 'react';
import { supabaseService } from '../services/supabaseService';

const EMPTY = { key: null, items: [], total: 0, hasMore: false, error: '' };

/**
 * Loads one member's scrapbook and keeps it in step with the database.
 * Pass a null ownerId while the profile is still unknown.
 */
export function useScraps(ownerId, currentUserId) {
  const [state, setState] = useState(EMPTY);
  const [version, setVersion] = useState(0);
  // Includes the viewer, so private scraps disappear as soon as they sign out.
  const key = `${ownerId}:${currentUserId}`;

  useEffect(() => {
    if (!ownerId) return undefined;
    let cancelled = false;
    supabaseService.getScraps(ownerId).then(
      (page) => {
        if (!cancelled) setState({ key, ...page, error: '' });
      },
      () => {
        if (!cancelled) setState({ ...EMPTY, key, error: 'Scraps could not be loaded.' });
      }
    );
    return () => {
      cancelled = true;
    };
  }, [ownerId, key, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  const current = state.key === key ? state : EMPTY;

  const loadOlder = async () => {
    const page = await supabaseService.getScraps(ownerId, current.items.at(-1)?.createdAt);
    setState((prev) =>
      prev.key === key ? { ...prev, items: [...prev.items, ...page.items], hasMore: page.hasMore } : prev
    );
  };

  const addScrap = async (content, isPrivate = false) => {
    await supabaseService.sendScrap(currentUserId, ownerId, content, isPrivate);
    reload();
  };

  // A reply goes to the other person in the conversation and stays as private as the scrap.
  const replyToScrap = async (scrap, content) => {
    const receiverId = currentUserId === ownerId ? scrap.senderId : ownerId;
    await supabaseService.sendScrap(currentUserId, receiverId, content, Boolean(scrap.isPrivate), scrap.id);
    reload();
  };

  const deleteScrap = async (scrapId) => {
    await supabaseService.deleteScrap(scrapId);
    reload();
  };

  return {
    scraps: current.items,
    total: current.total,
    hasMore: current.hasMore,
    error: current.error,
    isLoading: current.key === null,
    reload,
    loadOlder,
    addScrap,
    replyToScrap,
    deleteScrap
  };
}
