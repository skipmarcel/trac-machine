// Vercel serverless function: POST /api/analytics-drain
// Receives the Web Analytics drain (Team Settings → Drains, data type "Web Analytics", format JSON) and keeps
// where each page view came from — country, state/region and city — which the Analytics dashboard only shows by
// country. Read the results at /api/visits.
//
// Needs, in the Vercel project's environment variables (never in the repo):
//   DRAIN_SECRET — the drain's signature secret, so only Vercel can post here
//   the Upstash Redis variables (see _store.js)
import crypto from 'node:crypto';
import { pipeline, storeReady, K, RECENT_MAX } from './_store.js';

// Vercel signs the raw body: hex HMAC-SHA1 with the drain secret, in x-vercel-signature.
function signedByVercel(raw, signature) {
  const secret = process.env.DRAIN_SECRET;
  if (!secret || !signature) return false;
  const expected = crypto.createHmac('sha1', secret).update(Buffer.from(raw, 'utf-8')).digest('hex');
  const a = Buffer.from(expected), b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// JSON array (the format to pick), with NDJSON accepted too.
function parseEvents(raw) {
  const text = raw.trim();
  if (!text) return [];
  if (text.startsWith('[')) return JSON.parse(text);
  return text.split('\n').filter(Boolean).map((line) => JSON.parse(line));
}

const clean = (v, max = 80) => (typeof v === 'string' ? v.replace(/[|\n\r]/g, ' ').trim().slice(0, max) : '');

export async function POST(request) {
  const raw = await request.text();
  if (!signedByVercel(raw, request.headers.get('x-vercel-signature'))) {
    return Response.json({ code: 'invalid_signature', error: "signature didn't match" }, { status: 403 });
  }

  let events;
  try { events = parseEvents(raw); } catch { return Response.json({ error: 'Bad payload' }, { status: 400 }); }

  // Only real visits to the live site; Vercel's own creation test sends an empty or sample payload.
  const views = events.filter((e) => e && e.eventType === 'pageview' && (!e.vercelEnvironment || e.vercelEnvironment === 'production'));
  if (!views.length || !storeReady()) return Response.json({ ok: true, stored: 0 });

  const cmds = [];
  for (const e of views) {
    const country = clean(e.country, 8) || '??', region = clean(e.region, 16), city = clean(e.city);
    cmds.push(['HINCRBY', K.regions, region ? `${country}-${region}` : country, '1']);
    if (city) cmds.push(['HINCRBY', K.cities, `${city}|${region}|${country}`, '1']);
    cmds.push(['LPUSH', K.recent, JSON.stringify({
      t: e.timestamp, path: clean(e.path, 200), city, region, country, ref: clean(e.referrer, 200),
    })]);
  }
  cmds.push(['LTRIM', K.recent, '0', String(RECENT_MAX - 1)]);
  await pipeline(cmds);
  return Response.json({ ok: true, stored: views.length });
}
