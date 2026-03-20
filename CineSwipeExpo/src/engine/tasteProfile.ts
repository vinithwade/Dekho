export type SwipeDirection = 'left' | 'right';

export type SwipeEvent = {
  movieId: number;
  genres: number[];
  originalLanguage: string;
  direction: SwipeDirection;
  trailerWatched: boolean;
};

export type TasteProfile = {
  genreScore: Record<number, number>;
  langScore: Record<string, number>;
};

export function buildProfile(swipes: SwipeEvent[]): TasteProfile {
  const genreScore: Record<number, number> = {};
  const langScore: Record<string, number> = {};

  for (const s of swipes) {
    const weight =
      s.direction === 'right' ? (s.trailerWatched ? 3 : 2) : -1;
    for (const g of s.genres) {
      genreScore[g] = (genreScore[g] ?? 0) + weight;
    }
    langScore[s.originalLanguage] =
      (langScore[s.originalLanguage] ?? 0) + weight;
  }

  return { genreScore, langScore };
}

export function scoreMovie(
  genreIds: number[],
  originalLanguage: string,
  profile: TasteProfile,
): number {
  let score = 0;
  for (const g of genreIds) {
    score += profile.genreScore[g] ?? 0;
  }
  score += profile.langScore[originalLanguage] ?? 0;
  return score;
}

export function sortByTaste<T extends { genre_ids: number[]; original_language: string }>(
  movies: T[],
  profile: TasteProfile,
): T[] {
  return [...movies].sort(
    (a, b) =>
      scoreMovie(b.genre_ids, b.original_language, profile) -
      scoreMovie(a.genre_ids, a.original_language, profile),
  );
}

/** Newest release date first; taste breaks ties so the feed stays fresh. */
export function sortForFeed<
  T extends {
    genre_ids: number[];
    original_language: string;
    release_date?: string;
  },
>(movies: T[], profile: TasteProfile): T[] {
  return [...movies].sort((a, b) => {
    const byDate = (b.release_date || '').localeCompare(a.release_date || '');
    if (byDate !== 0) {
      return byDate;
    }
    return (
      scoreMovie(b.genre_ids, b.original_language, profile) -
      scoreMovie(a.genre_ids, a.original_language, profile)
    );
  });
}
