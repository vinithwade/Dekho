import axios from 'axios';
import { TMDB_API_KEY } from '../tmdbKey';
import type {
  EnrichedMovie,
  TMDBMovieListItem,
  WatchProvider,
} from '../types/tmdb';

const BASE = 'https://api.themoviedb.org/3';
const IMAGE = 'https://image.tmdb.org/t/p';

function assertKey() {
  if (!TMDB_API_KEY?.trim()) {
    throw new Error('TMDB_API_KEY_MISSING');
  }
}

function img(path: string | null, size: 'w780' | 'w1280'): string | null {
  if (!path) {
    return null;
  }
  return `${IMAGE}/${size}${path}`;
}

/** Subscription streaming in India (TMDB region IN). */
export async function fetchWatchProviders(
  movieId: number,
): Promise<WatchProvider[]> {
  assertKey();
  const res = await axios.get(
    `${BASE}/movie/${movieId}/watch/providers?api_key=${TMDB_API_KEY}`,
  );
  const flat: WatchProvider[] = res.data?.results?.IN?.flatrate ?? [];
  return flat;
}

export async function fetchTrailerYoutubeKey(
  movieId: number,
): Promise<string | null> {
  assertKey();
  const res = await axios.get(
    `${BASE}/movie/${movieId}/videos?api_key=${TMDB_API_KEY}`,
  );
  const results: Array<{ type: string; site: string; key: string }> =
    res.data?.results ?? [];
  const trailer = results.find(
    v => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser'),
  );
  return trailer?.key ?? null;
}

export async function fetchTrendingMovies(): Promise<TMDBMovieListItem[]> {
  assertKey();
  const res = await axios.get(
    `${BASE}/trending/movie/week?api_key=${TMDB_API_KEY}&language=en-IN`,
  );
  return res.data?.results ?? [];
}

export function isTargetProvider(p: WatchProvider): boolean {
  const n = p.provider_name.toLowerCase();
  return (
    n.includes('netflix') ||
    n.includes('prime video') ||
    n.includes('amazon prime') ||
    n.includes('hotstar')
  );
}

export async function enrichMovie(
  m: TMDBMovieListItem,
): Promise<EnrichedMovie | null> {
  const [flatrateProviders, trailerYoutubeKey] = await Promise.all([
    fetchWatchProviders(m.id),
    fetchTrailerYoutubeKey(m.id),
  ]);
  const onTarget = flatrateProviders.filter(isTargetProvider);
  if (onTarget.length === 0) {
    return null;
  }
  return {
    ...m,
    posterUrl: img(m.poster_path, 'w780'),
    backdropUrl: img(m.backdrop_path, 'w1280'),
    flatrateProviders: onTarget,
    trailerYoutubeKey,
  };
}

export async function buildEnrichedQueue(
  maxItems: number,
  onProgress?: (loaded: number, total: number) => void,
): Promise<EnrichedMovie[]> {
  const trending = await fetchTrendingMovies();
  const out: EnrichedMovie[] = [];
  const total = trending.length;
  for (let i = 0; i < trending.length && out.length < maxItems; i++) {
    onProgress?.(i + 1, total);
    const enriched = await enrichMovie(trending[i]);
    if (enriched) {
      out.push(enriched);
    }
  }
  return out;
}
