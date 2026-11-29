import { Dispatch, SetStateAction, useCallback, useEffect, useRef, useState } from 'react';

const SYNC_EVENT = 'gate2027:storage-sync';

function readFromStorage<T>(key: string, fallback: T, normalize?: (value: unknown) => T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return normalize ? normalize(parsed) : (parsed as T);
  } catch {
    return fallback;
  }
}

export function dispatchExternalStorageSync(): void {
  window.dispatchEvent(new Event(SYNC_EVENT));
}

/**
 * Minimal localStorage-backed state hook.
 * Every mutation writes through synchronously, so a closed tab loses nothing.
 * `normalize` guards against stale or partially migrated payloads on read.
 */
export function usePersistedState<T>(
  key: string,
  initialValue: T | (() => T),
  normalize?: (value: unknown) => T
): [T, Dispatch<SetStateAction<T>>] {
  const initialRef = useRef<T>(
    typeof initialValue === 'function' ? (initialValue as () => T)() : initialValue
  );

  const [state, setState] = useState<T>(() =>
    readFromStorage<T>(key, initialRef.current, normalize)
  );

  const setPersistedState: Dispatch<SetStateAction<T>> = useCallback(
    (updater) => {
      setState((prev) => {
        const next = typeof updater === 'function' ? (updater as (p: T) => T)(prev) : updater;
        try {
          window.localStorage.setItem(key, JSON.stringify(next));
        } catch {
          // Quota/private-mode failures stay in memory rather than throwing at the UI.
        }
        return next;
      });
    },
    [key]
  );

  useEffect(() => {
    const handleSync = () => setState(readFromStorage<T>(key, initialRef.current, normalize));
    const handleCrossTab = (event: StorageEvent) => {
      if (event.key === null || event.key === key) handleSync();
    };

    window.addEventListener(SYNC_EVENT, handleSync);
    window.addEventListener('storage', handleCrossTab);
    return () => {
      window.removeEventListener(SYNC_EVENT, handleSync);
      window.removeEventListener('storage', handleCrossTab);
    };
  }, [key, normalize]);

  return [state, setPersistedState];
}
