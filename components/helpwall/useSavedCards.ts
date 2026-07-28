'use client';

import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'hw_saved';

export function useSavedCards() {
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setSavedIds(new Set(JSON.parse(raw)));
    } catch {
      // corrupted or unavailable — start empty
    }
    setHydrated(true);
  }, []);

  const persist = useCallback((ids: Set<string>) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(ids)));
    } catch {
      // ignore quota / privacy mode
    }
  }, []);

  const toggleSave = useCallback((postId: string) => {
    setSavedIds(prev => {
      const next = new Set(prev);
      next.has(postId) ? next.delete(postId) : next.add(postId);
      persist(next);
      return next;
    });
  }, [persist]);

  const isSaved = useCallback((postId: string) => savedIds.has(postId), [savedIds]);

  return { savedIds, toggleSave, isSaved, hydrated };
}
