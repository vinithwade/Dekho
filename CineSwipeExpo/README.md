# CineSwipe (Expo Go)

This project targets **Expo SDK 54** to match the **Expo Go** app from the App Store / Play Store (the client is tied to a specific SDK line).

This is the **Expo / Expo Go** build of CineSwipe. The original **CineSwipe** folder uses the React Native TV template and cannot load inside the Expo Go client.

## Run on your phone (Expo Go)

1. Install **[Expo Go](https://expo.dev/go)** from the App Store or Google Play.
2. From this folder (restart Metro after dependency changes; use `-c` if the bundle looks stale):
   ```bash
   cd CineSwipeExpo
   npx expo start -c
   ```
3. Scan the QR code with Expo Go (Android: in-app scanner; iOS: Camera app).
4. Phone and computer should be on the **same Wi‑Fi**, or start with tunneling:
   ```bash
   npx expo start --tunnel
   ```

## TMDB key

Set your v3 key in `src/tmdbKey.ts` (same as the TV project).

## Notes

- **Swipe** the card **left** to skip, **right** to open “Watch” (provider picker). Buttons still work.
- The feed merges **trending today**, **trending week**, **now playing (IN)**, and **new releases (discover)** so titles stay current; order is **newest release date first**, with taste as a tiebreaker.
- TV-only props (`tvParallax`, preferred focus) are applied only when `Platform.isTV` is true; on a phone you use normal touch targets.
- “Watch” still opens each provider’s **search URL** for the title (no OTT content IDs from TMDB).
