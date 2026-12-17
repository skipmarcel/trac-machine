// Helpers for /api/hit and /api/visits: turn a visit's user agent into "Chrome · macOS" and flag visits
// that probably weren't a person. Done when the page is viewed (not only when saved), so better rules
// here also apply to visits already recorded. Files starting with "_" in /api are helpers, not routes.

// Automated clients that say so in their user agent: crawlers, link previews, headless browsers, scripts.
const BOT_UA = /bot\b|bot\/|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|embedly|skypeuripreview|python|curl|wget|node-fetch|undici|axios|go-http|java\/|okhttp|scan|monitor|phantom|puppeteer|playwright|selenium/i;

// Towns known mostly for large server farms. A visit "from" one of these is usually a scanner running in the
// cloud (for example Outlook / Microsoft Defender checking links in emails), not someone who lives there.
const DATA_CENTER_TOWNS = new Set([
  'Boydton|VA', // Microsoft
  'Des Moines|IA', 'West Des Moines|IA', // Microsoft
  'Council Bluffs|IA', // Google
  'Ashburn|VA', // AWS and most clouds
  'Quincy|WA', // Microsoft, Yahoo
  'Boardman|OR', // AWS
  'The Dalles|OR', // Google
  'Cheyenne|WY', // Microsoft
  'Moncks Corner|SC', // Google
  'Lenoir|NC', // Google
  'Pryor|OK', // Google
]);

// Tyler's own browsers. Opening /api/visits with the right key leaves this cookie in that browser, and /api/hit
// skips any visit that carries it. Scripts on the page can't read it, and it's only sent to /api.
// 400 days is the longest browsers allow; every look at the visits page starts it again.
export const OWNER_COOKIE = 'tm_owner=1; Path=/api; Max-Age=34560000; HttpOnly; Secure; SameSite=Lax';
export const isOwner = (request) => /(^|;\s*)tm_owner=1(;|$)/.test(request.headers.get('cookie') || '');

export function browserOf(ua = '') {
  if (!ua) return '';
  const browser = /Edg(e|A|iOS)?\//.test(ua) ? 'Edge'
    : /OPR\/|Opera/.test(ua) ? 'Opera'
    : /SamsungBrowser/.test(ua) ? 'Samsung Internet'
    : /Firefox\/|FxiOS/.test(ua) ? 'Firefox'
    : /Chrome\/|CriOS/.test(ua) ? 'Chrome'
    : /Safari\//.test(ua) ? 'Safari'
    : '';
  const os = /iPhone|iPod/.test(ua) ? 'iPhone'
    : /iPad/.test(ua) ? 'iPad'
    : /Android/.test(ua) ? 'Android'
    : /Mac OS X|Macintosh/.test(ua) ? 'Mac'
    : /Windows/.test(ua) ? 'Windows'
    : /CrOS/.test(ua) ? 'ChromeOS'
    : /Linux/.test(ua) ? 'Linux'
    : '';
  return [browser, os].filter(Boolean).join(' · ') || 'Other';
}

// '' for a likely person, otherwise a short reason: 'Bot' or 'Data center'.
export function flagOf(v) {
  if (v.ua !== undefined && (!v.ua || BOT_UA.test(v.ua) || v.wd)) return 'Bot';
  if (DATA_CENTER_TOWNS.has(`${v.city}|${v.region}`)) return 'Data center';
  return '';
}

// Vercel opens the homepage in an automated browser after every push, to take the dashboard's preview picture: always from
// San Jose, in an 800px Chrome on Linux. /api/hit skips these, and /api/visits leaves out the ones recorded before.
export const isDeployShot = (v) => v.path === '/' && v.sw === 800 && v.city === 'San Jose' && v.region === 'CA'
  && browserOf(v.ua) === 'Chrome · Linux' && flagOf(v) === 'Bot';
