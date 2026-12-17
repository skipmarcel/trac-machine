// Vercel serverless function: GET /api/visits?key=<VISITS_KEY>
// A private page listing where visitors came from: states/regions, cities, and the latest page views,
// recorded by /api/hit. Needs VISITS_KEY in the project's environment variables; without the
// right key it answers 404, so the page stays hidden. Opening it also marks the browser as Tyler's (OWNER_COOKIE),
// so that browser's visits to the site stop being recorded.
import { pipeline, storeReady, K } from './_store.js';
import { browserOf, flagOf, isDeployShot, OWNER_COOKIE } from './_visitor.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// HGETALL comes back as [field, value, field, value, …]
const pairs = (flat = []) => {
  const out = [];
  for (let i = 0; i < flat.length; i += 2) out.push([flat[i], Number(flat[i + 1])]);
  return out.sort((a, b) => b[1] - a[1]);
};
// rows are arrays of cells; a row may carry .cls, a class for its <tr>
const table = (head, rows) => rows.length
  ? `<table><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr${r.cls ? ` class="${r.cls}"` : ''}>${r.map((c) => `<td>${c && c.html ? c.html : esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
  : '<p class="none">Nothing yet.</p>';

export async function GET(request) {
  const key = new URL(request.url).searchParams.get('key');
  if (!process.env.VISITS_KEY || key !== process.env.VISITS_KEY) return new Response('Not found', { status: 404 });
  if (!storeReady()) return new Response('Storage is not connected yet.', { status: 500 });

  const [regions, cities, recent] = await pipeline([
    ['HGETALL', K.regions],
    ['HGETALL', K.cities],
    ['LRANGE', K.recent, '0', '299'],   // more than the 100 shown, since some are left out below
  ]);

  const regionRows = pairs(regions).map(([k, n]) => [k.replace('-', ' · '), n]);
  const cityRows = pairs(cities).map(([k, n]) => { const [city, region, country] = k.split('|'); return [city, region, country, n]; });
  const visits = (recent || []).map((s) => JSON.parse(s)).filter((v) => !isDeployShot(v)).slice(0, 100)
    .map((v) => ({ ...v, flag: flagOf(v) }));
  const people = visits.filter((v) => !v.flag).length;
  const recentRows = visits.map((v) => {
    const who = v.ua === undefined ? '—' : [browserOf(v.ua), v.sw ? `${v.sw}px` : ''].filter(Boolean).join(' · ');
    const row = [
      v.t ? new Date(v.t).toLocaleString('en-US', { timeZone: 'America/Los_Angeles', dateStyle: 'medium', timeStyle: 'short' }) : '',
      v.path, [v.city, v.region, v.country].filter(Boolean).join(', '),
      { html: esc(who) + (v.flag ? ` <span class="tag">${esc(v.flag)}</span>` : '') },
      v.ref || '',
    ];
    if (v.flag) row.cls = 'flagged';
    return row;
  });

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
  .recent th:last-child { text-align: left; }
  tr.flagged td { color: #999; }
  .tag { display: inline-block; margin-left: 6px; padding: 0 6px; border-radius: 4px; background: #e6e3dc; color: #6b5f4a; font-size: 12px; }
</style></head><body>
<h1>Visits by location</h1>
<p>Page and case views on the live site. Locations are approximate (from the visitor's network).</p>
<p>The location totals count only likely people (from Dec 8, 2026 on; earlier totals include some bots). Greyed rows below are likely bots or link scanners: <b>Bot</b> means the browser said it was automated, <b>Data center</b> means the visit came from a town known for server farms. Vercel’s own visits after each update to the site are left out.</p>
<p>Visits from this browser aren’t recorded, because you’ve opened this page in it. To leave out your phone or another browser, open this page there once.</p>
<h2>States and regions</h2>${table(['Region', 'Page views'], regionRows)}
<h2>Cities</h2>${table(['City', 'Region', 'Country', 'Page views'], cityRows)}
<h2>Latest 100 page views</h2><p>${people} of ${visits.length} look like people.</p>
<div class="recent">${table(['When (Pacific)', 'Page', 'Location', 'Visitor', 'Came from'], recentRows)}</div>
</body></html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Set-Cookie': OWNER_COOKIE } });
}
