/**
 * TMDB v3 key: https://www.themoviedb.org/settings/api
 *
 * Local dev: copy `.env.example` to `.env` and set EXPO_PUBLIC_TMDB_API_KEY.
 * EAS Build: add EXPO_PUBLIC_TMDB_API_KEY under Project → Environment variables
 * (e.g. for preview / production), then rebuild.
 */
export const TMDB_API_KEY = (
  process.env.EXPO_PUBLIC_TMDB_API_KEY ?? ''
).trim();
