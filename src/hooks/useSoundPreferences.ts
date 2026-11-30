import { useCallback, useMemo } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';

/** How many recently played sounds are remembered */
export const MAX_RECENT = 5;

const EMPTY: string[] = [];

/** Stored data could be anything: keep only a list of strings. */
const asStringList = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : [];

/**
 * Favorite and recently played sounds, saved in this browser.
 * Keys include the Discord user ID so two accounts on one browser don't mix.
 * `audios` is the list of sounds that exist: stored names that are not in it
 * are hidden (but not deleted, in case the sound comes back).
 */
export const useSoundPreferences = (
  userId: string | undefined,
  audios: string[],
) => {
  const [storedFavorites, setFavorites] = useLocalStorage<string[]>(
    userId ? `michibot:favorites:${userId}` : undefined,
    EMPTY,
  );
  const [storedRecent, setRecent] = useLocalStorage<string[]>(
    userId ? `michibot:recent:${userId}` : undefined,
    EMPTY,
  );

  const favorites = useMemo(
    () => asStringList(storedFavorites).filter((a) => audios.includes(a)),
    [storedFavorites, audios],
  );
  const recent = useMemo(
    () => asStringList(storedRecent).filter((a) => audios.includes(a)),
    [storedRecent, audios],
  );

  /** Adds the sound to the favorites, or removes it if it is already there. */
  const toggleFavorite = useCallback(
    (audio: string) =>
      setFavorites((previous) => {
        const list = asStringList(previous);
        return list.includes(audio)
          ? list.filter((a) => a !== audio)
          : [...list, audio];
      }),
    [setFavorites],
  );

  /** Puts the sound first in "Recent" (no duplicates, at most MAX_RECENT). */
  const addRecent = useCallback(
    (audio: string) =>
      setRecent((previous) =>
        [audio, ...asStringList(previous).filter((a) => a !== audio)].slice(
          0,
          MAX_RECENT,
        ),
      ),
    [setRecent],
  );

  return { favorites, recent, toggleFavorite, addRecent };
};
