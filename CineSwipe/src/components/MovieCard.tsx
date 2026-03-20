import React from 'react';
import {
  ImageBackground,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { EnrichedMovie } from '../types/tmdb';
import { FocusButton } from './FocusButton';

type Props = {
  movie: EnrichedMovie;
  onSkip: () => void;
  onTrailer: () => void;
  onWatch: () => void;
};

export function MovieCard({ movie, onSkip, onTrailer, onWatch }: Props) {
  const uri = movie.backdropUrl ?? movie.posterUrl;
  const year = movie.release_date?.slice(0, 4) ?? '';

  return (
    <View style={styles.root}>
      {uri ? (
        <ImageBackground
          source={{ uri }}
          style={styles.bg}
          resizeMode="cover">
          <View style={styles.scrim} />
          <View style={styles.content}>
            <Text style={styles.movieTitle} numberOfLines={2}>
              {movie.title}
              {year ? `  (${year})` : ''}
            </Text>
            <Text style={styles.overview} numberOfLines={4}>
              {movie.overview || 'No description.'}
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
              <FocusButton label="Skip" onPress={onSkip} />
              <FocusButton
                label={movie.trailerYoutubeKey ? 'Trailer' : 'No trailer'}
                onPress={onTrailer}
                hasTVPreferredFocus={!!movie.trailerYoutubeKey}
                style={!movie.trailerYoutubeKey ? styles.disabledWrap : undefined}
              />
              <FocusButton
                label="Watch"
                onPress={onWatch}
                hasTVPreferredFocus={!movie.trailerYoutubeKey}
              />
            </View>
          </View>
        </ImageBackground>
      ) : (
        <View style={[styles.bg, styles.fallback]}>
          <Text style={styles.movieTitle}>{movie.title}</Text>
          <View style={styles.actions}>
            <FocusButton label="Skip" onPress={onSkip} />
            <FocusButton label="Watch" onPress={onWatch} hasTVPreferredFocus />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0f0f14',
  },
  bg: {
    flex: 1,
    width: '100%',
    justifyContent: 'flex-end',
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(8,6,18,0.72)',
  },
  content: {
    padding: 40,
    paddingBottom: 48,
  },
  movieTitle: {
    color: '#fff',
    fontSize: 36,
    fontWeight: '800',
    marginBottom: 12,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  overview: {
    color: '#d8d8e4',
    fontSize: 18,
    lineHeight: 26,
    marginBottom: 20,
    maxWidth: 900,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 28,
  },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  badgeText: {
    color: '#eee',
    fontSize: 14,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    alignItems: 'center',
  },
  fallback: {
    justifyContent: 'center',
    padding: 40,
  },
  disabledWrap: {
    opacity: 0.45,
  },
});
