// Vercel Web Analytics helpers. Cases open in place with ?case=<slug>; these make each case show up in the
// Analytics "Pages" report as its own page, /case/<slug>, so you can see which cases people view.

// Runs on every event before it's sent: "/?case=sliptender" → "/case/sliptender".
export function caseAsPage(event) {
  const url = new URL(event.url);
  const slug = url.searchParams.get('case');
  if (slug) {
    url.pathname = '/case/' + slug;
    url.searchParams.delete('case');
  }
  return { ...event, url: url.toString() };
}

// For case switches the script doesn't see on its own (the ← → arrows use history.replaceState).
export function trackCaseView(slug) {
  window.va?.('pageview', { route: '/case/[slug]', path: '/case/' + slug });
}
