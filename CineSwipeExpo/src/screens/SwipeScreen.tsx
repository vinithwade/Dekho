import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { buildProfile, sortForFeed } from '../engine/tasteProfile';
import type { MainStackParamList } from '../navigation/types';
import { MovieCard } from '../components/MovieCard';
import { PlatformPicker } from '../components/PlatformPicker';
import { FocusButton } from '../components/FocusButton';
import { SwipeDeck } from '../components/SwipeDeck';
import { TrailerModal } from '../components/TrailerModal';
import { openWatchForProvider } from '../services/openWatch';
import { buildEnrichedQueue } from '../services/tmdb';
import { colors, radii, space } from '../theme';
import { useAuthStore } from '../store/authStore';
import {
  useCineStore,
  useCurrentMovie,
  useUserCineData,
} from '../store/useCineStore';
import type { WatchProvider } from '../types/tmdb';

const PREFETCH_THRESHOLD = 6;
const BATCH_SIZE = 28;

/** Card exit — smooth ease-out (not linear). */
const EXIT_MS = 300;
const exitEase = Easing.bezier(0.22, 1, 0.36, 1);

/** Snap-back after incomplete swipe — damped, no overshoot. */
const springReset = {
  stiffness: 360,
  damping: 32,
  mass: 0.48,
  overshootClamping: true,
  restDisplacementThreshold: 0.5,
  restSpeedThreshold: 0.5,
} as const;

type LoadOpts = { silent?: boolean };

export function SwipeScreen() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList, 'Swipe'>>();
  const current = useCurrentMovie();
  const queue = useCineStore(s => s.queue);
  const nextMovie = queue[1];
  const skipStack = useCineStore(s => s.skipStack);
  const { swipes, watchlist } = useUserCineData();
  const savedCount = watchlist.length;
  const langKey = useAuthStore(s => {
    const id = s.sessionUserId;
    const u = s.users.find(x => x.id === id);
    return u?.preferredLanguages?.join(',') ?? '';
  });
  const loading = useCineStore(s => s.loading);
  const loadError = useCineStore(s => s.loadError);
  const trailerWatched = useCineStore(s => s.trailerWatchedForCurrent);

  const appendSwipe = useCineStore(s => s.appendSwipe);
  const markSeen = useCineStore(s => s.markSeen);
  const addToWatchlist = useCineStore(s => s.addToWatchlist);
  const pushSkipped = useCineStore(s => s.pushSkipped);
  const restoreLastSkipped = useCineStore(s => s.restoreLastSkipped);
  const setQueue = useCineStore(s => s.setQueue);
  const shiftQueue = useCineStore(s => s.shiftQueue);
  const setLoading = useCineStore(s => s.setLoading);
  const setLoadError = useCineStore(s => s.setLoadError);
  const setTrailerWatchedForCurrent = useCineStore(
    s => s.setTrailerWatchedForCurrent,
  );

  const [pickerOpen, setPickerOpen] = useState(false);
  const [trailerKey, setTrailerKey] = useState<string | null>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const prefetchLock = useRef(false);

  const dragX = useRef(new Animated.Value(0)).current;
  const onSkipRef = useRef<() => void>(() => {});
  const onRightSwipeRef = useRef<() => void>(() => {});

  useEffect(() => {
    dragX.setValue(0);
  }, [current?.id, dragX]);

  const loadMore = useCallback(
    async (opts: LoadOpts = {}) => {
      const silent = opts.silent === true;
      const uid = useAuthStore.getState().sessionUserId;
      const seen =
        uid != null
          ? useCineStore.getState().byUser[uid]?.seenMovieIds ?? []
          : [];
      const q = useCineStore.getState().queue;
      const excludeIds = new Set<number>([...seen, ...q.map(m => m.id)]);
      const preferredLanguages = useAuthStore.getState().getPreferredLanguages();

      if (!silent) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      setLoadError(null);
      setProgress(null);
      try {
        const enriched = await buildEnrichedQueue(
          BATCH_SIZE,
          excludeIds,
          (done, target) => {
            setProgress(`Finding titles… ${done}/${target}`);
          },
          { preferredLanguages },
        );
        const profile = buildProfile(swipes);
        const sorted = sortForFeed(enriched, profile);

        const prevQ = useCineStore.getState().queue;
        const prevIds = new Set(prevQ.map(m => m.id));
        const additions = sorted.filter(m => !prevIds.has(m.id));

        setQueue([...prevQ, ...additions]);

        if (prevQ.length === 0 && additions.length === 0) {
          setLoadError(
            'No titles on Netflix / Prime / Hotstar (India) matched this search. Try again later.',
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
        setLoadingMore(false);
        setProgress(null);
        prefetchLock.current = false;
      }
    },
    [setLoadError, setLoading, setQueue, swipes, langKey],
  );

  useEffect(() => {
    if (queue.length === 0 && !loading && loadError === null) {
      loadMore();
    }
  }, [queue.length, loadError, loadMore, loading]);

  useEffect(() => {
    if (
      queue.length === 0 ||
      queue.length > PREFETCH_THRESHOLD ||
      loading ||
      loadingMore ||
      loadError !== null
    ) {
      return;
    }
    if (prefetchLock.current) {
      return;
    }
    prefetchLock.current = true;
    const t = setTimeout(() => {
      loadMore({ silent: true });
    }, 300);
    return () => {
      clearTimeout(t);
      prefetchLock.current = false;
    };
  }, [queue.length, loadError, loadMore, loading, loadingMore]);

  const advanceAfterSwipe = useCallback(
    (direction: 'left' | 'right') => {
      const m = useCineStore.getState().queue[0];
      if (!m) {
        return;
      }
      if (direction === 'left') {
        pushSkipped(m);
      } else {
        addToWatchlist(m);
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
      addToWatchlist,
      appendSwipe,
      markSeen,
      pushSkipped,
      shiftQueue,
      setTrailerWatchedForCurrent,
      trailerWatched,
    ],
  );

  const onRestorePrevious = useCallback(() => {
    if (!restoreLastSkipped()) {
      return;
    }
    setPickerOpen(false);
    setTrailerWatchedForCurrent(false);
  }, [restoreLastSkipped, setTrailerWatchedForCurrent]);

  const onSkip = useCallback(() => {
    advanceAfterSwipe('left');
  }, [advanceAfterSwipe]);

  const skipWithAnimation = useCallback(() => {
    const w = width || 360;
    Animated.timing(dragX, {
      toValue: -w * 1.58,
      duration: EXIT_MS,
      easing: exitEase,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) {
        onSkip();
      }
    });
  }, [dragX, onSkip, width]);

  const onRightSwipe = useCallback(() => {
    advanceAfterSwipe('right');
  }, [advanceAfterSwipe]);

  const onTrailer = useCallback(() => {
    const m = useCineStore.getState().queue[0];
    if (!m?.trailerYoutubeKey) {
      return;
    }
    setTrailerKey(m.trailerYoutubeKey);
    setTrailerWatchedForCurrent(true);
  }, [setTrailerWatchedForCurrent]);

  const onWatch = useCallback(() => {
    setPickerOpen(true);
  }, []);

  useEffect(() => {
    onSkipRef.current = onSkip;
  }, [onSkip]);
  useEffect(() => {
    onRightSwipeRef.current = onRightSwipe;
  }, [onRightSwipe]);

  const handleGestureEnd = useCallback(
    (dx: number, vx: number) => {
      const w = width || 360;
      const threshold = w * 0.17;
      const vCut = 0.48;
      const dismissLeft =
        dx < -threshold || (vx < -vCut && dx < -w * 0.045);
      const saveToWatchlist =
        dx > threshold || (vx > vCut && dx > w * 0.045);

      if (dismissLeft) {
        Animated.timing(dragX, {
          toValue: -w * 1.58,
          duration: EXIT_MS,
          easing: exitEase,
          useNativeDriver: false,
        }).start(({ finished }) => {
          if (finished) {
            onSkipRef.current();
          }
        });
        return;
      }
      if (saveToWatchlist) {
        Animated.timing(dragX, {
          toValue: w * 1.58,
          duration: EXIT_MS,
          easing: exitEase,
          useNativeDriver: false,
        }).start(({ finished }) => {
          if (finished) {
            onRightSwipeRef.current();
          }
        });
        return;
      }
      Animated.spring(dragX, {
        toValue: 0,
        ...springReset,
        velocity: vx,
        useNativeDriver: false,
      }).start();
    },
    [dragX, width],
  );

  const onPickProvider = useCallback(
    async (p: WatchProvider) => {
      const m = useCineStore.getState().queue[0];
      setPickerOpen(false);
      if (!m) {
        return;
      }
      await openWatchForProvider(
        p.provider_name,
        p.provider_id,
        m.title,
        m.id,
        m.release_date?.slice(0, 4),
      );
      advanceAfterSwipe('right');
    },
    [advanceAfterSwipe],
  );

  if (loading && queue.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.textMuted} />
        {progress ? <Text style={styles.progress}>{progress}</Text> : null}
      </View>
    );
  }

  if (loadError && queue.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>Something went wrong</Text>
        <Text style={styles.errorBody}>{loadError}</Text>
        <FocusButton
          label="Try again"
          onPress={() => loadMore()}
          variant="primary"
          hasTVPreferredFocus
        />
      </View>
    );
  }

  if (!current) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.textMuted} />
        <Text style={[styles.errorBody, styles.loadingMoreText]}>
          Loading more movies…
        </Text>
        <FocusButton
          label="Refresh"
          onPress={() => loadMore()}
          variant="primary"
          hasTVPreferredFocus
        />
      </View>
    );
  }

  const canRestore = (skipStack?.length ?? 0) > 0;

  return (
    <View style={styles.flex}>
      {loadingMore ? (
        <View style={styles.topBar} pointerEvents="none">
          <ActivityIndicator size="small" color={colors.textSubtle} />
        </View>
      ) : null}
      <SwipeDeck
        next={nextMovie}
        dragX={dragX}
        onGestureEnd={handleGestureEnd}>
        <MovieCard
          movie={current}
          onSkip={skipWithAnimation}
          onTrailer={onTrailer}
          onWatch={onWatch}
        />
      </SwipeDeck>
      <View
        style={[styles.topActions, { paddingTop: insets.top + 8 }]}
        pointerEvents="box-none">
        <View
          style={[
            styles.iconCluster,
            Platform.OS === 'android' ? styles.iconClusterAndroid : null,
          ]}>
          <Pressable
            onPress={onRestorePrevious}
            disabled={!canRestore}
            style={({ pressed }) => [
              styles.iconCircle,
              !canRestore && styles.iconCircleDisabled,
              pressed && canRestore && styles.iconCirclePressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={
              canRestore
                ? `Undo last skip${skipStack.length > 1 ? `, ${skipStack.length} available` : ''}`
                : 'Undo skip unavailable'
            }
            accessibilityState={{ disabled: !canRestore }}>
            <Ionicons
              name="arrow-undo-outline"
              size={22}
              color={canRestore ? colors.text : colors.textSubtle}
            />
            {canRestore && skipStack.length > 1 ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{skipStack.length}</Text>
              </View>
            ) : null}
          </Pressable>
        </View>

        <View style={styles.topRight} pointerEvents="box-none">
          <View
            style={
              Platform.OS === 'android' ? styles.iconClusterAndroid : null
            }>
            <Pressable
              onPress={() => navigation.navigate('Profile')}
              style={({ pressed }) => [
                styles.iconCircle,
                pressed && styles.iconCirclePressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Profile">
              <Ionicons
                name="person-circle-outline"
                size={26}
                color={colors.text}
              />
            </Pressable>
          </View>
          <View
            style={
              Platform.OS === 'android' ? styles.iconClusterAndroid : undefined
            }>
            <Pressable
              onPress={() => navigation.navigate('Watchlist')}
              style={({ pressed }) => [
                styles.iconCircle,
                styles.savedEmojiWrap,
                pressed && styles.iconCirclePressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Saved movies${savedCount > 0 ? `, ${savedCount} items` : ''}`}>
              <Text style={styles.savedEmoji} allowFontScaling={false}>
                🔖
              </Text>
              {savedCount > 0 ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {savedCount > 99 ? '99+' : savedCount}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          </View>
        </View>
      </View>
      <PlatformPicker
        visible={pickerOpen}
        providers={current.flatrateProviders}
        movieTitle={current.title}
        onSelect={onPickProvider}
        onClose={() => setPickerOpen(false)}
      />
      <TrailerModal
        videoId={trailerKey}
        onClose={() => setTrailerKey(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  topActions: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    zIndex: 100,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: space.md,
  },
  iconCluster: {
    alignItems: 'flex-start',
  },
  iconClusterAndroid: {
    elevation: 28,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(9,9,11,0.92)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.45,
    shadowRadius: 8,
  },
  iconCircleDisabled: {
    opacity: 0.45,
  },
  iconCirclePressed: {
    opacity: 0.88,
    transform: [{ scale: 0.96 }],
  },
  savedEmojiWrap: {
    paddingBottom: 2,
  },
  savedEmoji: {
    fontSize: 22,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -6,
    minWidth: 18,
    minHeight: 18,
    paddingHorizontal: 4,
    borderRadius: 10,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.bg,
  },
  badgeText: {
    color: colors.onPrimary,
    fontSize: 10,
    fontWeight: '800',
  },
  topRight: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.sm,
  },
  topBar: {
    position: 'absolute',
    top: 52,
    alignSelf: 'center',
    zIndex: 10,
  },
  center: {
    flex: 1,
    backgroundColor: colors.bg,
    justifyContent: 'center',
    alignItems: 'center',
    padding: space.xl + 8,
  },
  progress: {
    marginTop: space.md,
    color: colors.textMuted,
    fontSize: 15,
  },
  errorTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '600',
    marginBottom: space.sm,
    letterSpacing: -0.3,
  },
  errorBody: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: space.lg,
    maxWidth: 300,
  },
  loadingMoreText: {
    marginTop: space.md,
  },
});
