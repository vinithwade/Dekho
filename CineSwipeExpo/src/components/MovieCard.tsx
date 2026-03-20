import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
  ImageBackground,
  Platform,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { EnrichedMovie } from '../types/tmdb';
import { colors, radii, space } from '../theme';
import { FocusButton } from './FocusButton';

type Props = {
  movie: EnrichedMovie;
  onSkip: () => void;
  onTrailer: () => void;
  onWatch: () => void;
};

export function MovieCard({ movie, onSkip, onTrailer, onWatch }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isCompact = width < 400;
  const year = movie.release_date?.slice(0, 4) ?? '';

  const uri = movie.backdropUrl ?? movie.posterUrl;
  const padH = isCompact ? space.md : space.lg;
  const padBottom = Math.max(insets.bottom, space.md) + space.sm;
  const titleSize = isCompact ? 26 : 30;

  return (
    <View style={styles.root}>
      {uri ? (
        <ImageBackground
          source={{ uri }}
          style={[styles.bg, { width, minHeight: height }]}
          imageStyle={styles.bgImage}
          resizeMode="cover">
          <LinearGradient
            colors={[
              colors.scrimTop,
              colors.scrimMid,
              colors.scrimBottom,
            ]}
            locations={[0, 0.42, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View
            style={[
              styles.content,
              {
                paddingHorizontal: padH,
                paddingBottom: padBottom,
                paddingTop: insets.top + space.sm,
              },
            ]}>
            {year ? (
              <Text style={styles.year}>{year}</Text>
            ) : null}
            <Text style={[styles.movieTitle, { fontSize: titleSize }]} numberOfLines={3}>
              {movie.title}
            </Text>
            <Text
              style={[styles.overview, isCompact && styles.overviewCompact]}
              numberOfLines={isCompact ? 3 : 4}>
              {movie.overview || 'No description available.'}
            </Text>
            <View style={styles.badges}>
              {movie.flatrateProviders.map(p => (
                <View key={p.provider_id} style={styles.badge}>
                  <Text style={styles.badgeText} numberOfLines={1}>
                    {p.provider_name}
                  </Text>
                </View>
              ))}
            </View>
            <View style={styles.actions}>
              <FocusButton label="Skip" onPress={onSkip} variant="ghost" />
              <FocusButton
                label={movie.trailerYoutubeKey ? 'Trailer' : 'No trailer'}
                onPress={() => {
                  if (movie.trailerYoutubeKey) {
                    onTrailer();
                  }
                }}
                variant="secondary"
                hasTVPreferredFocus={!!movie.trailerYoutubeKey}
                style={!movie.trailerYoutubeKey ? styles.trailerDisabled : undefined}
              />
              <FocusButton
                label="Watch"
                onPress={onWatch}
                variant="primary"
                hasTVPreferredFocus={!movie.trailerYoutubeKey}
              />
            </View>
            {Platform.OS !== 'web' ? (
              <Text style={styles.swipeHint}>
                Swipe right to save · left to skip · Previous undoes a skip
              </Text>
            ) : null}
          </View>
        </ImageBackground>
      ) : (
        <View style={[styles.bg, styles.fallback, { paddingBottom: padBottom }]}>
          <Text style={[styles.movieTitle, { fontSize: titleSize }]}>
            {movie.title}
          </Text>
          <View style={styles.actions}>
            <FocusButton label="Skip" onPress={onSkip} variant="ghost" />
            <FocusButton
              label="Watch"
              onPress={onWatch}
              variant="primary"
              hasTVPreferredFocus
            />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    overflow: 'hidden',
  },
  bg: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.bgElevated,
  },
  bgImage: {
    width: '100%',
    height: '100%',
  },
  content: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  year: {
    color: colors.textSubtle,
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: space.xs,
  },
  movieTitle: {
    color: colors.text,
    fontWeight: '700',
    marginBottom: space.sm,
    letterSpacing: -0.5,
  },
  overview: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: space.md,
    flexShrink: 1,
  },
  overviewCompact: {
    fontSize: 14,
    lineHeight: 20,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.xs,
    marginBottom: space.lg,
  },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: space.sm,
    paddingVertical: space.xs,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
    maxWidth: '100%',
  },
  badgeText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trailerDisabled: {
    opacity: 0.35,
  },
  swipeHint: {
    color: colors.textSubtle,
    fontSize: 11,
    marginTop: space.md,
    textAlign: 'center',
    letterSpacing: 0.4,
  },
  fallback: {
    justifyContent: 'center',
    padding: space.lg,
  },
});
