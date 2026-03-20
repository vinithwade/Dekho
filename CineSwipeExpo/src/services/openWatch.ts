import { Linking, Platform } from 'react-native';
import { fetchImdbId } from './tmdb';

/**
 * Android package IDs — JioHotstar uses `in.startv.hotstar` (not `com.hotstar.android`).
 * @see Play Store / device installs
 */
const ANDROID_PACKAGES = {
  netflix: 'com.netflix.mediaclient',
  prime: 'com.amazon.avod.thirdpartyclient',
  /** Newer installs first, then legacy package if present */
  hotstar: ['in.startv.hotstar', 'com.hotstar.android'] as const,
} as const;

/** TMDB watch provider IDs (stable). JioHotstar replaced "Disney+ Hotstar" in many regions. */
const TMDB_NETFLIX = 8;
const TMDB_PRIME = new Set([9, 119, 2100, 613]);
const TMDB_JIOHOTSTAR = 2336;

/**
 * Explicit VIEW intent with encoded data — avoids broken parsing when the HTTPS URL
 * contains `?` (the old `intent://host/path?q=…#Intent` form often opened the browser).
 */
function buildAndroidViewIntent(httpsUrl: string, packageName: string): string {
  const data = encodeURIComponent(httpsUrl);
  return `intent:#Intent;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;data=${data};package=${packageName};end`;
}

export type WatchProviderKind = 'netflix' | 'prime' | 'hotstar' | 'other';

export function resolveWatchProviderKind(
  providerId: number,
  providerName: string,
): WatchProviderKind {
  const n = providerName.toLowerCase();
  if (providerId === TMDB_NETFLIX || n.includes('netflix')) {
    return 'netflix';
  }
  if (
    TMDB_PRIME.has(providerId) ||
    n.includes('prime video') ||
    n.includes('amazon prime')
  ) {
    return 'prime';
  }
  if (
    providerId === TMDB_JIOHOTSTAR ||
    n.includes('hotstar') ||
    n.includes('jiohotstar')
  ) {
    return 'hotstar';
  }
  return 'other';
}

function watchUrlsForKind(
  kind: WatchProviderKind,
  movieTitle: string,
  imdbId: string | null,
): string[] {
  const titleQ = encodeURIComponent(movieTitle);
  const searchQuery =
    imdbId != null
      ? encodeURIComponent(`${movieTitle} ${imdbId}`)
      : titleQ;

  const urls: string[] = [];

  if (kind === 'netflix') {
    const https = `https://www.netflix.com/search?q=${searchQuery}`;
    if (Platform.OS === 'android') {
      urls.push(buildAndroidViewIntent(https, ANDROID_PACKAGES.netflix));
    }
    urls.push(`nflx://www.netflix.com/search?q=${searchQuery}`);
    urls.push(https);
  } else if (kind === 'prime') {
    const https = `https://www.primevideo.com/search?phrase=${searchQuery}`;
    if (Platform.OS === 'android') {
      urls.push(buildAndroidViewIntent(https, ANDROID_PACKAGES.prime));
    }
    urls.push(https);
  } else if (kind === 'hotstar') {
    const https = `https://www.hotstar.com/in/explore/search?q=${searchQuery}`;
    if (Platform.OS === 'android') {
      for (const pkg of ANDROID_PACKAGES.hotstar) {
        urls.push(buildAndroidViewIntent(https, pkg));
      }
    }
    urls.push(`hotstar://search?q=${searchQuery}`);
    urls.push(https);
  } else {
    urls.push(
      `https://www.google.com/search?q=${encodeURIComponent(`${movieTitle} watch online`)}`,
    );
  }

  return urls;
}

/**
 * Opens the chosen provider app (or its web search) for this title.
 * TMDB does not expose per-OTT title IDs; we open in-app search, which is the closest
 * reliable behavior without a provider catalog API.
 */
export async function openWatchForProvider(
  providerName: string,
  providerId: number,
  movieTitle: string,
  tmdbMovieId: number,
  releaseYear?: string,
): Promise<boolean> {
  let imdb: string | null = null;
  try {
    imdb = await fetchImdbId(tmdbMovieId);
  } catch {
    imdb = null;
  }

  const title =
    releaseYear && !movieTitle.includes(releaseYear)
      ? `${movieTitle} ${releaseYear}`
      : movieTitle;

  const kind = resolveWatchProviderKind(providerId, providerName);
  const urls = watchUrlsForKind(kind, title, imdb);

  for (const url of urls) {
    try {
      const isHttp = url.startsWith('http:') || url.startsWith('https:');
      if (Platform.OS === 'ios' && !isHttp) {
        const can = await Linking.canOpenURL(url).catch(() => false);
        if (!can) {
          continue;
        }
      }
      await Linking.openURL(url);
      return true;
    } catch {
      /* try next */
    }
  }
  return false;
}

export async function openWatchUrl(url: string): Promise<boolean> {
  try {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
      return true;
    }
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
}

export function trailerYoutubeUrl(key: string): string {
  return `https://www.youtube.com/watch?v=${key}`;
}
