# Dekho

Movie discovery apps built with React Native / Expo.

## Projects

- **CineSwipeExpo** — Expo app (recommended for development and cloud builds).
- **CineSwipe** — React Native CLI variant.

## Local setup

1. Install dependencies: `cd CineSwipeExpo && npm install`.
2. **TMDB API key:** copy `.env.example` to `.env` and set `EXPO_PUBLIC_TMDB_API_KEY` to your [TMDB](https://www.themoviedb.org/settings/api) v3 key. Never commit `.env`.

## Run (Expo)

```bash
cd CineSwipeExpo
npm start
```

Then press `i` / `a` for simulator or scan the QR code with Expo Go.

## EAS Build (fix: “package.json is outside git repository”)

EAS must run from the **Expo app folder** (where `app.json` and `package.json` live), not from your home directory or `~/movies` alone:

```bash
cd CineSwipeExpo
eas login
eas build --platform android
```

If you use a **global** `package.json` in your home folder (`~/package.json`), EAS can pick the wrong project. Remove or rename it, or always `cd` into `CineSwipeExpo` before running `eas`.

This repo already includes **`eas.json`** and a linked **EAS project** in `app.json` (`extra.eas.projectId`).

## Deploy (Expo / EAS)

1. Install EAS CLI: `npm install -g eas-cli` (or `npx eas-cli@latest`).
2. In **`CineSwipeExpo`**: `eas login`.
3. **TMDB on EAS:** in [expo.dev](https://expo.dev) → your project → **Environment variables**, add `EXPO_PUBLIC_TMDB_API_KEY` for the **preview** / **production** profile you use (or use `eas env:create`).
4. Build: `eas build --platform android --profile preview` (APK for testing) or `eas build --platform android --profile production` for Play Store.

Submit with `eas submit` after a store-ready build.

For **web** only: `npx expo export --platform web` and host the `dist` folder on Netlify, Vercel, etc.
