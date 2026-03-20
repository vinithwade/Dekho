import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { SwipeEvent } from '../engine/tasteProfile';
import type { EnrichedMovie } from '../types/tmdb';

type CineState = {
  swipes: SwipeEvent[];
  seenMovieIds: number[];
  queue: EnrichedMovie[];
  loading: boolean;
  loadError: string | null;
  trailerWatchedForCurrent: boolean;
  appendSwipe: (e: SwipeEvent) => void;
  markSeen: (movieId: number) => void;
  setQueue: (q: EnrichedMovie[]) => void;
  shiftQueue: () => void;
  setLoading: (v: boolean) => void;
  setLoadError: (msg: string | null) => void;
  setTrailerWatchedForCurrent: (v: boolean) => void;
  resetSession: () => void;
};

export const useCineStore = create<CineState>()(
  persist(
    set => ({
      swipes: [],
      seenMovieIds: [],
      queue: [],
      loading: false,
      loadError: null,
      trailerWatchedForCurrent: false,

      appendSwipe: e =>
        set(s => ({
          swipes: [...s.swipes, e],
        })),

      markSeen: movieId =>
        set(s => ({
          seenMovieIds: s.seenMovieIds.includes(movieId)
            ? s.seenMovieIds
            : [...s.seenMovieIds, movieId],
        })),

      setQueue: q => set({ queue: q }),

      shiftQueue: () => set(s => ({ queue: s.queue.slice(1) })),

      setLoading: v => set({ loading: v }),

      setLoadError: msg => set({ loadError: msg }),

      setTrailerWatchedForCurrent: v =>
        set({ trailerWatchedForCurrent: v }),

      resetSession: () =>
        set({
          queue: [],
          loadError: null,
          trailerWatchedForCurrent: false,
        }),
    }),
    {
      name: 'cineswipe-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: s => ({
        swipes: s.swipes,
        seenMovieIds: s.seenMovieIds,
      }),
    },
  ),
);

export function useCurrentMovie(): EnrichedMovie | null {
  const q = useCineStore(s => s.queue);
  return q[0] ?? null;
}
