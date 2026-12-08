// Vercel serverless function: POST /api/hit  { path, ref }
// The site sends one of these for each page or case view (src/lib/analytics.js → logVisit). Vercel adds the
// visitor's approximate location to every request as headers, which this saves to Upstash Redis for /api/visits:
// x-vercel-ip-country (e.g. US), x-vercel-ip-country-region (e.g. OR), x-vercel-ip-city (URL-encoded).
import { pipeline, storeReady, K, RECENT_MAX } from './_store.js';

const PATH = /^\/(case\/[a-z0-9-]{1,60}|work-with-trac\/?)?$/;   // only this site's own pages
const clean = (v, max = 80) => (typeof v === 'string' ? v.replace(/[|\n\r]/g, ' ').trim().slice(0, max) : '');
const header = (request, name) => {
  const v = request.headers.get(name) || '';
  try { return decodeURIComponent(v); } catch { return v; }
};

export async function POST(request) {
  // Only the live site counts (not preview deployments or local runs).
  if (process.env.VERCEL_ENV !== 'production' || !storeReady()) return new Response(null, { status: 204 });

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

  const cmds = [['HINCRBY', K.regions, region ? `${country}-${region}` : country, '1']];
  if (city) cmds.push(['HINCRBY', K.cities, `${city}|${region}|${country}`, '1']);
  cmds.push(['LPUSH', K.recent, JSON.stringify({ t: Date.now(), path, city, region, country, ref: clean(ref, 200) })]);
  cmds.push(['LTRIM', K.recent, '0', String(RECENT_MAX - 1)]);
  await pipeline(cmds);
  return new Response(null, { status: 204 });
}
