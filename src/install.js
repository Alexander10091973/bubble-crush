// App installieren und aktualisieren. Die Webseite bietet auf Android die APK aus downloads/ an,
// die App fragt dieselbe Seite nach der neuesten Version. android/build.sh legt die APK dort ab.
export const APP_VERSION = '2.13.2'; // gleich wie in package.json, ein Test prüft das
const SITE = 'https://alexander10091973.github.io/bubble-crush/';
const APP_HOST = 'bubblecrush.invalid'; // Adresse der Spieldateien in der APK, siehe MainActivity

/** 'app' (läuft in der APK) | 'android' (Browser auf Android) | null (keine APK möglich) */
export function platform({ hostname = '', ua = '', touch = 0 } = {}) {
  if (hostname === APP_HOST) return 'app';
  // Android mit „Desktop-Website“ meldet sich als Linux mit Touchscreen
  return /Android/.test(ua) || (/Linux/.test(ua) && touch > 0) ? 'android' : null;
}

/**
 * Der Samsung-Browser bietet die Installation zwar an, seine App-Pakete blockiert Android ab Version 14 aber oft
 * oder verwirft sie stillschweigend (github.com/SamsungInternet/support/issues/123). Dort geht es über Chrome.
 */
export const isSamsung = (ua) => /SamsungBrowser/.test(ua);
/** Link, der das Spiel in Chrome öffnet und dort gleich das Installieren zeigt. world: erreichte Welt, sie geht mit hinüber. */
export function chromeLink(world = 0) {
  const page = `${SITE}?install=${world}`;
  return `${page.replace(/^https/, 'intent')}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(page)};end`;
}

/** Einladung zum Spiel zu zweit: öffnet das Spiel und tritt gleich bei. */
export const inviteLink = (code) => `${SITE}?code=${code}`;

/** Ist Version a neuer als b? */
export function isNewer(a, b) {
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
}

/** Nummer einer neueren Version oder null. Wirft nie; ohne Netz gibt es eben keinen Hinweis. */
export async function findUpdate(fetcher = (...args) => fetch(...args)) {
  try {
    const { version } = await (await fetcher(`${SITE}package.json`, { cache: 'no-store' })).json();
    return /^\d+\.\d+\.\d+$/.test(version) && isNewer(version, APP_VERSION) ? version : null;
  } catch { return null; }
}

/** Adresse der APK; die Version darin umgeht alte Kopien im Zwischenspeicher. */
export const apkUrl = (version = APP_VERSION) => `${SITE}downloads/bubble-crush.apk?v=${version}`;
