import { Linking } from 'react-native';

/**
 * TMDB does not expose per-platform title IDs. These URLs open the provider
 * search for the title — on TV they usually hand off to the installed app
 * or browser. Replace with deep links when you have stable content IDs.
 */
export function watchUrlForProvider(
  providerName: string,
  movieTitle: string,
): string {
  const q = encodeURIComponent(movieTitle);
  const n = providerName.toLowerCase();

  if (n.includes('netflix')) {
    return `https://www.netflix.com/search?q=${q}`;
  }
  if (n.includes('prime') || n.includes('amazon')) {
    return `https://www.primevideo.com/search?phrase=${q}`;
  }
  if (n.includes('hotstar')) {
    return `https://www.hotstar.com/in/explore/search?q=${q}`;
  }
  return `https://www.google.com/search?q=${q}+watch`;
}

export async function openWatchUrl(url: string): Promise<boolean> {
  try {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function trailerYoutubeUrl(key: string): string {
  return `https://www.youtube.com/watch?v=${key}`;
}
