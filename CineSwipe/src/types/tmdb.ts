export type TMDBMovieListItem = {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  genre_ids: number[];
  original_language: string;
  release_date: string;
};

export type WatchProvider = {
  provider_id: number;
  provider_name: string;
  logo_path: string | null;
};

export type EnrichedMovie = TMDBMovieListItem & {
  posterUrl: string | null;
  backdropUrl: string | null;
  flatrateProviders: WatchProvider[];
  trailerYoutubeKey: string | null;
};
