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

function img(path: string | null, size: 'w500' | 'w780' | 'w1280'): string | null {
  if (!path) {
    return null;
  }
  return `${IMAGE}/${size}${path}`;
}

async function getList(path: string, params: Record<string, string>) {
  assertKey();
  const res = await axios.get(`${BASE}${path}`, {
    params: { api_key: TMDB_API_KEY, ...params },
  });
  return (res.data?.results ?? []) as TMDBMovieListItem[];
}

export async function fetchTrendingDay(): Promise<TMDBMovieListItem[]> {
  return getList('/trending/movie/day', { language: 'en-IN' });
}

export async function fetchTrendingWeek(): Promise<TMDBMovieListItem[]> {
  return getList('/trending/movie/week', { language: 'en-IN' });
}

export async function fetchNowPlayingIN(page = 1): Promise<TMDBMovieListItem[]> {
  return getList('/movie/now_playing', {
    language: 'en-IN',
    region: 'IN',
    page: String(page),
  });
}

const discoverDateRange = () => {
  const today = new Date().toISOString().slice(0, 10);
  const start = new Date();
  start.setMonth(start.getMonth() - 24);
  return {
    today,
    gte: start.toISOString().slice(0, 10),
  };
};

/** Newest releases (India), paginated. */
export async function fetchRecentDiscoverPage(
  page: number,
  voteFloor = '20',
): Promise<TMDBMovieListItem[]> {
  const { today, gte } = discoverDateRange();
  return getList('/discover/movie', {
    language: 'en-IN',
    region: 'IN',
    sort_by: 'primary_release_date.desc',
    'primary_release_date.gte': gte,
    'primary_release_date.lte': today,
    include_adult: 'false',
    'vote_count.gte': voteFloor,
    page: String(page),
  });
}

/** Popular titles in region — good fallback when dated discover runs thin. */
export async function fetchPopularDiscoverPage(
  page: number,
  voteFloor = '80',
): Promise<TMDBMovieListItem[]> {
  return getList('/discover/movie', {
    language: 'en-IN',
    region: 'IN',
    sort_by: 'popularity.desc',
    include_adult: 'false',
    'vote_count.gte': voteFloor,
    page: String(page),
  });
}

export function mergeMovieLists(
  ...lists: TMDBMovieListItem[][]
): TMDBMovieListItem[] {
  const seen = new Set<number>();
  const out: TMDBMovieListItem[] = [];
  for (const list of lists) {
    for (const m of list) {
      if (!seen.has(m.id)) {
        seen.add(m.id);
        out.push(m);
      }
    }
  }
  return out;
}

/** First wave: trending + now playing + discover p1–3 (parallel). */
export async function fetchInitialCandidatePool(): Promise<TMDBMovieListItem[]> {
  const { today, gte } = discoverDateRange();
  const [day, week, np1, d1, d2, d3] = await Promise.all([
    fetchTrendingDay(),
    fetchTrendingWeek(),
    fetchNowPlayingIN(1),
    getList('/discover/movie', {
      language: 'en-IN',
      region: 'IN',
      sort_by: 'primary_release_date.desc',
      'primary_release_date.gte': gte,
      'primary_release_date.lte': today,
      include_adult: 'false',
      'vote_count.gte': '20',
      page: '1',
    }),
    getList('/discover/movie', {
      language: 'en-IN',
      region: 'IN',
      sort_by: 'primary_release_date.desc',
      'primary_release_date.gte': gte,
      'primary_release_date.lte': today,
      include_adult: 'false',
      'vote_count.gte': '20',
      page: '2',
    }),
    getList('/discover/movie', {
      language: 'en-IN',
      region: 'IN',
      sort_by: 'primary_release_date.desc',
      'primary_release_date.gte': gte,
      'primary_release_date.lte': today,
      include_adult: 'false',
      'vote_count.gte': '20',
      page: '3',
    }),
  ]);
  return mergeMovieLists(day, week, np1, d1, d2, d3);
}

export async function fetchImdbId(movieId: number): Promise<string | null> {
  assertKey();
  const res = await axios.get(
    `${BASE}/movie/${movieId}/external_ids?api_key=${TMDB_API_KEY}`,
  );
  const id = res.data?.imdb_id;
  return typeof id === 'string' && id.startsWith('tt') ? id : null;
}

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

export function isTargetProvider(p: WatchProvider): boolean {
  if (
    p.provider_id === 8 ||
    p.provider_id === 2336 ||
    p.provider_id === 9 ||
    p.provider_id === 119
  ) {
    return true;
  }
  const n = p.provider_name.toLowerCase();
  return (
    n.includes('netflix') ||
    n.includes('prime video') ||
    n.includes('amazon prime') ||
    n.includes('hotstar') ||
    n.includes('jiohotstar')
  );
}

export type EnrichedQueueOptions = {
  /** If set, only movies whose `original_language` is in this list are kept. */
  preferredLanguages?: string[];
};

function matchesPreferredLanguages(
  m: TMDBMovieListItem,
  preferredLanguages: string[] | undefined,
): boolean {
  if (!preferredLanguages || preferredLanguages.length === 0) {
    return true;
  }
  return preferredLanguages.includes(m.original_language);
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

/**
 * Enrich up to `maxItems` movies that are not in `excludeIds`, pulling from
 * TMDB in waves (initial pool → more discover pages → popular discover).
 */
export async function buildEnrichedQueue(
  maxItems: number,
  excludeIds: Set<number>,
  onProgress?: (loaded: number, target: number) => void,
  opts?: EnrichedQueueOptions,
): Promise<EnrichedMovie[]> {
  const out: EnrichedMovie[] = [];
  const langs = opts?.preferredLanguages;

  const tryAdd = async (list: TMDBMovieListItem[]) => {
    for (const m of list) {
      if (excludeIds.has(m.id)) {
        continue;
      }
      if (!matchesPreferredLanguages(m, langs)) {
        continue;
      }
      const enriched = await enrichMovie(m);
      if (enriched) {
        excludeIds.add(m.id);
        out.push(enriched);
        onProgress?.(out.length, maxItems);
        if (out.length >= maxItems) {
          return true;
        }
      }
    }
    return false;
  };

  const initial = await fetchInitialCandidatePool();
  if (await tryAdd(initial)) {
    return out;
  }

  for (let page = 4; page <= 25 && out.length < maxItems; page++) {
    const list = await fetchRecentDiscoverPage(page, '15');
    if (list.length === 0) {
      break;
    }
    if (await tryAdd(list)) {
      return out;
    }
  }

  for (let pass = 0; pass < 2 && out.length < maxItems; pass++) {
    const voteFloor = pass === 0 ? '60' : '30';
    for (let page = 1; page <= 15 && out.length < maxItems; page++) {
      const list = await fetchPopularDiscoverPage(page, voteFloor);
      if (list.length === 0) {
        break;
      }
      if (await tryAdd(list)) {
        return out;
      }
    }
  }

  return out;
}
