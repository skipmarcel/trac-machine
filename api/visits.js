// Vercel serverless function: GET /api/visits?key=<VISITS_KEY>
// A private page listing where visitors came from: states/regions, cities, and the latest page views,
// collected by /api/analytics-drain. Needs VISITS_KEY in the project's environment variables; without the
// right key it answers 404, so the page stays hidden.
import { pipeline, storeReady, K } from './_store.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// HGETALL comes back as [field, value, field, value, …]
const pairs = (flat = []) => {
  const out = [];
  for (let i = 0; i < flat.length; i += 2) out.push([flat[i], Number(flat[i + 1])]);
  return out.sort((a, b) => b[1] - a[1]);
};
const table = (head, rows) => rows.length
  ? `<table><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
  : '<p class="none">Nothing yet.</p>';

export async function GET(request) {
  const key = new URL(request.url).searchParams.get('key');
  if (!process.env.VISITS_KEY || key !== process.env.VISITS_KEY) return new Response('Not found', { status: 404 });
  if (!storeReady()) return new Response('Storage is not connected yet.', { status: 500 });

  const [regions, cities, recent] = await pipeline([
    ['HGETALL', K.regions],
    ['HGETALL', K.cities],
    ['LRANGE', K.recent, '0', '99'],
  ]);

  const regionRows = pairs(regions).map(([k, n]) => [k.replace('-', ' · '), n]);
  const cityRows = pairs(cities).map(([k, n]) => { const [city, region, country] = k.split('|'); return [city, region, country, n]; });
  const recentRows = (recent || []).map((s) => JSON.parse(s)).map((v) => [
    v.t ? new Date(v.t).toLocaleString('en-US', { timeZone: 'America/Los_Angeles', dateStyle: 'medium', timeStyle: 'short' }) : '',
    v.path, [v.city, v.region, v.country].filter(Boolean).join(', '), v.ref || '',
  ]);

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>Visits by location</title>
<style>
  body { margin: 0; padding: 32px clamp(16px, 4vw, 48px); font: 15px/1.5 system-ui, sans-serif; background: #ededea; color: #141413; }
  h1 { margin: 0 0 4px; font-size: 26px; } h2 { margin: 32px 0 8px; font-size: 18px; }
  p { margin: 0; color: #555; } .none { color: #888; }
  table { border-collapse: collapse; width: 100%; max-width: 900px; background: #fdfdfc; border-radius: 6px; overflow: hidden; }
  th, td { text-align: left; padding: 7px 12px; border-bottom: 1px solid #e2e2de; }
  th { font-size: 12px; text-transform: uppercase; letter-spacing: .04em; color: #666; }
  td:last-child, th:last-child { text-align: right; } .recent td:last-child { text-align: left; color: #666; }
</style></head><body>
<h1>Visits by location</h1>
<p>Page views on the live site, from the Vercel Analytics drain. Locations are approximate (from the visitor's network).</p>
<h2>States and regions</h2>${table(['Region', 'Page views'], regionRows)}
<h2>Cities</h2>${table(['City', 'Region', 'Country', 'Page views'], cityRows)}
<h2>Latest 100 page views</h2><div class="recent">${table(['When (Pacific)', 'Page', 'Location', 'Came from'], recentRows)}</div>
</body></html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}
