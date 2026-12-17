// Vercel serverless function: POST /api/hit  { path, ref, wd, sw }
// The site sends one of these for each page or case view (src/lib/analytics.js → logVisit). Vercel adds the
// visitor's approximate location to every request as headers, which this saves to Upstash Redis for /api/visits:
// x-vercel-ip-country (e.g. US), x-vercel-ip-country-region (e.g. OR), x-vercel-ip-city (URL-encoded).
import { pipeline, storeReady, K, RECENT_MAX } from './_store.js';
import { flagOf, isDeployShot, isOwner } from './_visitor.js';

const PATH = /^\/(case\/[a-z0-9-]{1,60}|work-with-trac\/?)?$/;   // only this site's own pages
const clean = (v, max = 80) => (typeof v === 'string' ? v.replace(/[|\n\r]/g, ' ').trim().slice(0, max) : '');
const header = (request, name) => {
  const v = request.headers.get(name) || '';
  try { return decodeURIComponent(v); } catch { return v; }
};

export async function POST(request) {
  // Only the live site counts (not preview deployments or local runs).
  if (process.env.VERCEL_ENV !== 'production' || !storeReady()) return new Response(null, { status: 204 });

  if (isOwner(request)) return new Response(null, { status: 204 });   // Tyler's own browser: not counted

  let body;
  try { body = JSON.parse(await request.text()); } catch { return new Response(null, { status: 400 }); }
  const path = clean(body && body.path, 120);
  if (!PATH.test(path)) return new Response(null, { status: 400 });

  // Where they came from, only when it's another site (not clicks within this one).
  let ref = '';
  try {
    const r = new URL(body.ref);
    if (!/(^|\.)tracmachine\.com$|\.vercel\.app$/.test(r.hostname)) ref = r.origin + r.pathname;
  } catch {}

  const country = clean(header(request, 'x-vercel-ip-country'), 8) || '??';
  const region = clean(header(request, 'x-vercel-ip-country-region'), 16);
  const city = clean(header(request, 'x-vercel-ip-city'));

  // Browser details, so the visits page can tell people from bots and link scanners.
  const ua = (request.headers.get('user-agent') || '').slice(0, 300);
  const wd = body.wd === true;   // navigator.webdriver: the browser is being driven by automation
  const sw = Number.isFinite(body.sw) ? Math.round(body.sw) : 0;   // screen width in CSS pixels

  const visit = { t: Date.now(), path, city, region, country, ref: clean(ref, 200), ua, wd, sw };
  if (isDeployShot(visit)) return new Response(null, { status: 204 });   // Vercel's own preview picture
  const cmds = [];
  // The location totals count only likely people; every visit still goes in the recent list.
  if (!flagOf(visit)) {
    cmds.push(['HINCRBY', K.regions, region ? `${country}-${region}` : country, '1']);
    if (city) cmds.push(['HINCRBY', K.cities, `${city}|${region}|${country}`, '1']);
  }
  cmds.push(['LPUSH', K.recent, JSON.stringify(visit)]);
  cmds.push(['LTRIM', K.recent, '0', String(RECENT_MAX - 1)]);
  await pipeline(cmds);
  return new Response(null, { status: 204 });
}
