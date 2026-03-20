# CineSwipe

TV-focused React Native app (Android TV / Apple TV via **react-native-tvos**) that surfaces trending films available on **Netflix, Prime Video, or Disney+ Hotstar** in **India**, using only the [TMDB API](https://developer.themoviedb.org/docs).

Flow: **backdrop + synopsis → Skip / Trailer / Watch → pick provider → opens that service** (search URL for the title). Swipes and trailer views feed a small **taste profile** (genres + language) to reorder what you see next.

## Setup

1. Create a free API key at [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api) (API v3).
2. Paste it into `src/tmdbKey.ts` as `TMDB_API_KEY`.
3. Install pods (macOS / Apple TV):

   ```bash
   cd ios && bundle install && bundle exec pod install && cd ..
   ```

4. Run Metro and the TV target you use:

   ```bash
   npm start
   # Android TV emulator (example):
   npx react-native run-android
   # tvOS (macOS + Xcode):
   npx react-native run-tvos --simulator "Apple TV"
   ```

## Project layout

| Path | Role |
|------|------|
| `src/services/tmdb.ts` | Trending list, watch providers (IN), YouTube trailer key |
| `src/services/openWatch.ts` | Provider search URLs + `Linking.openURL` |
| `src/engine/tasteProfile.ts` | Implicit signals from swipes + trailer |
| `src/store/useCineStore.ts` | Queue + persisted swipes / seen IDs (AsyncStorage) |
| `src/screens/SwipeScreen.tsx` | Load queue, gestures via focusable buttons |
| `src/components/MovieCard.tsx` | Full-bleed card UI |

## Limitations (intentional for v0)

- **No per-platform content IDs** from TMDB — “Watch” uses each service’s **search** URL for the title. Real deep links (`nflx://…`, etc.) need IDs from a provider catalog or partnership.
- **Trailers** open in YouTube (or the handler the device assigns to `https://youtube.com/...`). In-app playback would need a TV-safe player strategy per platform.
- **Availability** is whatever TMDB returns for region `IN` under `flatrate` providers.

## Stack

- `react-native-tvos` (see `package.json` npm alias)
- `axios`, `zustand`, `@react-native-async-storage/async-storage`
- `@react-navigation/native` + `native-stack`, `react-native-screens`
