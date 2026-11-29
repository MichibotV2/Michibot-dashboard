import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Like `useState`, but the value is saved in `localStorage` under `key`.
 *
 * - Server-side rendering safe: `localStorage` is only touched inside effects
 *   and event handlers, so the first render always uses `initialValue`.
 * - Bad JSON (or a blocked `localStorage`) falls back to `initialValue`.
 * - Pass `undefined` as the key to disable storage (e.g. while the user is
 *   still unknown). The value then behaves like plain state.
 */
export const useLocalStorage = <T>(
  key: string | undefined,
  initialValue: T,
): [T, (next: T | ((previous: T) => T)) => void] => {
  const [value, setValueState] = useState<T>(initialValue);
  // Always holds the latest value, so setters can chain without stale state
  const latest = useRef<T>(initialValue);
  // Only the first `initialValue` counts; callers often pass a fresh `[]`
  const initial = useRef<T>(initialValue);

  // Read the stored value whenever the key changes (including the first time)
  useEffect(() => {
    let stored = initial.current;
    if (key) {
      try {
        const raw = window.localStorage.getItem(key);
        if (raw !== null) stored = JSON.parse(raw) as T;
      } catch {
        // Invalid JSON or storage unavailable: keep the initial value
      }
    }
    latest.current = stored;
    setValueState(stored);
  }, [key]);

  const setValue = useCallback(
    (next: T | ((previous: T) => T)) => {
      const resolved =
        typeof next === 'function'
          ? (next as (previous: T) => T)(latest.current)
          : next;
      latest.current = resolved;
      setValueState(resolved);
      if (!key) return;
      try {
        window.localStorage.setItem(key, JSON.stringify(resolved));
      } catch {
        // Storage full or blocked: the value still works until reload
      }
    },
    [key],
  );

  return [value, setValue];
};
