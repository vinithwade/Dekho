/**
 * Dynamic Expo config so TMDB key is embedded at build time (EAS) and from .env locally.
 * @see https://docs.expo.dev/workflow/configuration/
 */
const appJson = require('./app.json');

module.exports = {
  expo: {
    ...appJson.expo,
    extra: {
      ...(appJson.expo.extra || {}),
      /** Inlined when `eas build` runs (set EXPO_PUBLIC_TMDB_API_KEY in EAS env for that profile). */
      tmdbApiKey: process.env.EXPO_PUBLIC_TMDB_API_KEY ?? '',
    },
  },
};
