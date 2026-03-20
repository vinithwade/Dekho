# Dekho

Movie discovery apps built with React Native / Expo.

## Projects

- **CineSwipeExpo** — Expo app (recommended for development and cloud builds).
- **CineSwipe** — React Native CLI variant.

## Local setup

1. Install dependencies in the app folder you use, e.g. `cd CineSwipeExpo && npm install`.
2. **TMDB API key:** copy `src/tmdbKey.example.ts` to `src/tmdbKey.ts` and paste your [TMDB](https://www.themoviedb.org/settings/api) v3 key. Never commit `tmdbKey.ts` (it is gitignored).

## Run (Expo)

```bash
cd CineSwipeExpo
npm start
```

Then press `i` / `a` for simulator or scan the QR code with Expo Go.

## Deploy (Expo / EAS)

Production builds use [EAS Build](https://docs.expo.dev/build/introduction/):

1. Install EAS CLI: `npm install -g eas-cli`
2. Log in: `eas login`
3. In `CineSwipeExpo`, run `eas build:configure` once to create `eas.json`.
4. Add your TMDB key for builds via [EAS secrets](https://docs.expo.dev/build-reference/variables/) or switch the app to read `process.env.EXPO_PUBLIC_TMDB_*` and set secrets in the dashboard.
5. Build: `eas build --platform ios` (and/or `--platform android`).

Submit to the App Store / Play Store with `eas submit` after a successful build.

For **web** only (limited vs native): `npx expo export --platform web` and host the `dist` folder on any static host (Netlify, Vercel, etc.).
