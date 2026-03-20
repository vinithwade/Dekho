import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { buildProfile, sortByTaste } from '../engine/tasteProfile';
import { MovieCard } from '../components/MovieCard';
import { PlatformPicker } from '../components/PlatformPicker';
import { FocusButton } from '../components/FocusButton';
import {
  openWatchUrl,
  trailerYoutubeUrl,
  watchUrlForProvider,
} from '../services/openWatch';
import { buildEnrichedQueue } from '../services/tmdb';
import {
  useCineStore,
  useCurrentMovie,
} from '../store/useCineStore';
import type { WatchProvider } from '../types/tmdb';

export function SwipeScreen() {
  const current = useCurrentMovie();
  const swipes = useCineStore(s => s.swipes);
  const seenMovieIds = useCineStore(s => s.seenMovieIds);
  const queue = useCineStore(s => s.queue);
  const loading = useCineStore(s => s.loading);
  const loadError = useCineStore(s => s.loadError);
  const trailerWatched = useCineStore(s => s.trailerWatchedForCurrent);

  const appendSwipe = useCineStore(s => s.appendSwipe);
  const markSeen = useCineStore(s => s.markSeen);
  const setQueue = useCineStore(s => s.setQueue);
  const shiftQueue = useCineStore(s => s.shiftQueue);
  const setLoading = useCineStore(s => s.setLoading);
  const setLoadError = useCineStore(s => s.setLoadError);
  const setTrailerWatchedForCurrent = useCineStore(
    s => s.setTrailerWatchedForCurrent,
  );

  const [pickerOpen, setPickerOpen] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);

  const loadMore = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    setProgress(null);
    try {
      const enriched = await buildEnrichedQueue(14, (i, t) => {
        setProgress(`Checking providers… ${i}/${t}`);
      });
      const seen = new Set(seenMovieIds);
      const fresh = enriched.filter(m => !seen.has(m.id));
      const profile = buildProfile(swipes);
      const sorted = sortByTaste(fresh, profile);

      const prev = useCineStore.getState().queue;
      const prevIds = new Set(prev.map(m => m.id));
      const additions = sorted.filter(m => !prevIds.has(m.id));
      const next = prev.length === 0 ? sorted : [...prev, ...additions];
      setQueue(next);

      if (next.length === 0 && sorted.length === 0) {
        setLoadError(
          'No trending titles on Netflix / Prime / Hotstar (India) right now. Try again later.',
        );
      }
    } catch (e: unknown) {
      const msg =
        e instanceof Error && e.message === 'TMDB_API_KEY_MISSING'
          ? 'Missing API key'
          : e instanceof Error
            ? e.message
            : 'Failed to load';
      setLoadError(msg);
    } finally {
      setLoading(false);
      setProgress(null);
    }
  }, [seenMovieIds, setLoadError, setLoading, setQueue, swipes]);

  useEffect(() => {
    if (queue.length === 0 && !loading && loadError === null) {
      loadMore();
    }
  }, [queue.length, loadError, loadMore, loading]);

  const advanceAfterSwipe = useCallback(
    (direction: 'left' | 'right') => {
      const m = useCineStore.getState().queue[0];
      if (!m) {
        return;
      }
      appendSwipe({
        movieId: m.id,
        genres: m.genre_ids,
        originalLanguage: m.original_language,
        direction,
        trailerWatched,
      });
      markSeen(m.id);
      shiftQueue();
      setTrailerWatchedForCurrent(false);
    },
    [
      appendSwipe,
      markSeen,
      shiftQueue,
      setTrailerWatchedForCurrent,
      trailerWatched,
    ],
  );

  const onSkip = useCallback(() => {
    advanceAfterSwipe('left');
  }, [advanceAfterSwipe]);

  const onTrailer = useCallback(() => {
    const m = useCineStore.getState().queue[0];
    if (!m?.trailerYoutubeKey) {
      return;
    }
    openWatchUrl(trailerYoutubeUrl(m.trailerYoutubeKey)).catch(() => {});
    setTrailerWatchedForCurrent(true);
  }, [setTrailerWatchedForCurrent]);

  const onWatch = useCallback(() => {
    setPickerOpen(true);
  }, []);

  const onPickProvider = useCallback(
    async (p: WatchProvider) => {
      const m = useCineStore.getState().queue[0];
      setPickerOpen(false);
      if (!m) {
        return;
      }
      const url = watchUrlForProvider(p.provider_name, m.title);
      await openWatchUrl(url);
      advanceAfterSwipe('right');
    },
    [advanceAfterSwipe],
  );

  if (loading && queue.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#a8d4ff" />
        {progress ? <Text style={styles.progress}>{progress}</Text> : null}
      </View>
    );
  }

  if (loadError && queue.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>Something went wrong</Text>
        <Text style={styles.errorBody}>{loadError}</Text>
        <FocusButton label="Try again" onPress={loadMore} hasTVPreferredFocus />
      </View>
    );
  }

  if (!current) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>You&apos;re caught up</Text>
        <Text style={styles.errorBody}>
          Load more trending titles or reset seen history from code for now.
        </Text>
        <FocusButton label="Load more" onPress={loadMore} hasTVPreferredFocus />
      </View>
    );
  }

  return (
    <View style={styles.flex}>
      <MovieCard
        movie={current}
        onSkip={onSkip}
        onTrailer={onTrailer}
        onWatch={onWatch}
      />
      <PlatformPicker
        visible={pickerOpen}
        providers={current.flatrateProviders}
        movieTitle={current.title}
        onSelect={onPickProvider}
        onClose={() => setPickerOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: {
    flex: 1,
    backgroundColor: '#0f0f14',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  progress: {
    marginTop: 16,
    color: '#a8a8b8',
    fontSize: 16,
  },
  errorTitle: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 12,
  },
  errorBody: {
    color: '#b0b0c0',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 24,
    maxWidth: 560,
  },
});
