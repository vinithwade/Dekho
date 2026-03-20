/**
 * TMDB v3 key: https://www.themoviedb.org/settings/api
 *
 * Prefer `expo.extra` (set in app.config.js from EXPO_PUBLIC_TMDB_API_KEY) so EAS
 * release builds get the key reliably. Fallback supports Metro inlining.
 */
import Constants from 'expo-constants';

function getTmdbKey(): string {
  const fromExtra = Constants.expoConfig?.extra?.tmdbApiKey as
    | string
    | undefined;
  const fromEnv = process.env.EXPO_PUBLIC_TMDB_API_KEY;
  return (fromExtra || fromEnv || '').trim();
}

export const TMDB_API_KEY = getTmdbKey();
