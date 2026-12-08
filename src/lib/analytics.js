// Vercel Web Analytics helpers. Cases open in place with ?case=<slug>; these make each case show up in the
// Analytics "Pages" report as its own page, /case/<slug>, so you can see which cases people view.

// Vercel's script only counts a new page when the path changes, and opening a case only changes ?case=, so the
// site reports each case itself (trackCaseView, called whenever a case opens or the arrows switch cases).
// A page that loads straight into a case (a shared ?case= link) is counted by the script's own first page view,
// which this rewrites before it's sent: "/?case=sliptender" → "/case/sliptender".
export function caseAsPage(event) {
  const url = new URL(event.url);
  const slug = url.searchParams.get('case');
  if (slug) {
    url.pathname = '/case/' + slug;
    url.searchParams.delete('case');
  }
  return { ...event, url: url.toString() };
}

// Sends a page view for a case as /case/<slug>. (The script keeps this path for later events; that's fine here,
// because every later page view on the portfolio is another case view sent through this function.)
export function trackCaseView(slug) {
  window.va?.('pageview', { route: '/case/[slug]', path: '/case/' + slug });
}
