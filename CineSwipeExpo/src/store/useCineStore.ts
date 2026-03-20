import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { SwipeEvent } from '../engine/tasteProfile';
import type { EnrichedMovie } from '../types/tmdb';
import { useAuthStore } from './authStore';

function removeLastLeftSwipeForMovie(
  swipes: SwipeEvent[],
  movieId: number,
): SwipeEvent[] {
  const next = [...swipes];
  for (let i = next.length - 1; i >= 0; i--) {
    if (next[i].movieId === movieId && next[i].direction === 'left') {
      next.splice(i, 1);
      return next;
    }
  }
  return swipes;
}

export type UserCineSlice = {
  swipes: SwipeEvent[];
  seenMovieIds: number[];
  watchlist: EnrichedMovie[];
};

const emptySlice = (): UserCineSlice => ({
  swipes: [],
  seenMovieIds: [],
  watchlist: [],
});

function getUid(): string | null {
  return useAuthStore.getState().sessionUserId;
}

type CineState = {
  byUser: Record<string, UserCineSlice>;
  queue: EnrichedMovie[];
  skipStack: EnrichedMovie[];
  loading: boolean;
  loadError: string | null;
  trailerWatchedForCurrent: boolean;
  ensureUserSlice: (userId: string) => void;
  appendSwipe: (e: SwipeEvent) => void;
  markSeen: (movieId: number) => void;
  setQueue: (q: EnrichedMovie[]) => void;
  shiftQueue: () => void;
  pushSkipped: (m: EnrichedMovie) => void;
  restoreLastSkipped: () => boolean;
  addToWatchlist: (m: EnrichedMovie) => void;
  removeFromWatchlist: (movieId: number) => void;
  setLoading: (v: boolean) => void;
  setLoadError: (msg: string | null) => void;
  setTrailerWatchedForCurrent: (v: boolean) => void;
  resetSession: () => void;
};

export const useCineStore = create<CineState>()(
  persist(
    (set, get) => ({
      byUser: {},
      queue: [],
      skipStack: [],
      loading: false,
      loadError: null,
      trailerWatchedForCurrent: false,

      ensureUserSlice: userId =>
        set(s => {
          if (s.byUser[userId]) {
            return s;
          }
          return {
            byUser: { ...s.byUser, [userId]: emptySlice() },
          };
        }),

      appendSwipe: e => {
        const uid = getUid();
        if (!uid) {
          return;
        }
        set(s => {
          const cur = s.byUser[uid] ?? emptySlice();
          return {
            byUser: {
              ...s.byUser,
              [uid]: { ...cur, swipes: [...cur.swipes, e] },
            },
          };
        });
      },

      markSeen: movieId => {
        const uid = getUid();
        if (!uid) {
          return;
        }
        set(s => {
          const cur = s.byUser[uid] ?? emptySlice();
          if (cur.seenMovieIds.includes(movieId)) {
            return s;
          }
          return {
            byUser: {
              ...s.byUser,
              [uid]: {
                ...cur,
                seenMovieIds: [...cur.seenMovieIds, movieId],
              },
            },
          };
        });
      },

      setQueue: q => set({ queue: q }),

      shiftQueue: () => set(s => ({ queue: s.queue.slice(1) })),

      pushSkipped: m =>
        set(s => ({
          skipStack: [...(s.skipStack ?? []), m],
        })),

      restoreLastSkipped: () => {
        const s = get();
        const uid = getUid();
        const stack = s.skipStack ?? [];
        if (stack.length === 0 || !uid) {
          return false;
        }
        const m = stack[stack.length - 1];
        const cur = s.byUser[uid] ?? emptySlice();
        set({
          skipStack: stack.slice(0, -1),
          queue: [m, ...s.queue],
          byUser: {
            ...s.byUser,
            [uid]: {
              ...cur,
              seenMovieIds: cur.seenMovieIds.filter(id => id !== m.id),
              swipes: removeLastLeftSwipeForMovie(cur.swipes, m.id),
            },
          },
        });
        return true;
      },

      addToWatchlist: m => {
        const uid = getUid();
        if (!uid) {
          return;
        }
        set(s => {
          const cur = s.byUser[uid] ?? emptySlice();
          const rest = cur.watchlist.filter(x => x.id !== m.id);
          return {
            byUser: {
              ...s.byUser,
              [uid]: { ...cur, watchlist: [m, ...rest] },
            },
          };
        });
      },

      removeFromWatchlist: movieId => {
        const uid = getUid();
        if (!uid) {
          return;
        }
        set(s => {
          const cur = s.byUser[uid] ?? emptySlice();
          return {
            byUser: {
              ...s.byUser,
              [uid]: {
                ...cur,
                watchlist: cur.watchlist.filter(x => x.id !== movieId),
              },
            },
          };
        });
      },

      setLoading: v => set({ loading: v }),

      setLoadError: msg => set({ loadError: msg }),

      setTrailerWatchedForCurrent: v =>
        set({ trailerWatchedForCurrent: v }),

      resetSession: () =>
        set({
          queue: [],
          loadError: null,
          trailerWatchedForCurrent: false,
          skipStack: [],
        }),
    }),
    {
      name: 'cineswipe-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: s => ({
        byUser: s.byUser,
      }),
    },
  ),
);

export function useCurrentMovie(): EnrichedMovie | null {
  const q = useCineStore(s => s.queue);
  return q[0] ?? null;
}

/** Subscribe to swipes / seen / watchlist for the logged-in user */
export function useUserCineData(): UserCineSlice {
  const uid = useAuthStore(s => s.sessionUserId);
  return useCineStore(s =>
    uid ? s.byUser[uid] ?? emptySlice() : emptySlice(),
  );
}
