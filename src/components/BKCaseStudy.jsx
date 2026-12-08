import { useEffect, useRef, useState } from 'react';
import useMediaQuery from '../hooks/useMediaQuery.js';
import { MOBILE_QUERY } from '../config.js';

// Bakery case study, written for engineers. Same system as the TuneIn case: panels 01-03 are
// drawn at 1200 wide and scaled to the column; the API, reliability, decisions and then/now
// sections are NOT scaled, so code and dense text reflow and stay readable on phones.
const LIVE = 'https://bakery-api.wittyhill-30e79673.eastus2.azurecontainerapps.io';
const DOCS = LIVE + '/scalar';
const REPO = 'https://github.com/skipmarcel/Bakery.Solution';
const COIN = 'https://github.com/skipmarcel/Coin.Solution';
const ORIGINAL = 'https://github.com/skipmarcel/Bakery.Solution/tree/830b923';
const A = '/assets/bk/';

// The storefront's own palette (from the page's CSS tokens)
const BG = '#fbf6ee', SURF = '#ffffff', SURF2 = '#f3ebe0', LINE = '#eadfce';
const INK = '#2b211a', MUTED = '#7a6a5c', ACCENT = '#b5652b', GREEN = '#3f7d58';
const display = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif", mono = 'var(--mono), ui-monospace, monospace', sans = 'var(--sans)';

const kicker = { display: 'flex', justifyContent: 'space-between', gap: 16, fontFamily: mono, fontSize: 14, letterSpacing: '.1em', textTransform: 'uppercase', color: MUTED };
const rule = { height: 1, background: ACCENT };
const top = { position: 'absolute', left: 80, right: 80, top: 80, display: 'flex', flexDirection: 'column', gap: 26 };
const body = { margin: 0, fontFamily: sans, fontSize: 22, lineHeight: 1.5, color: MUTED, textWrap: 'pretty' };
const shadow = '0 30px 70px rgba(43,33,26,.18), 0 0 0 1px rgba(43,33,26,.08)';
const ext = { target: '_blank', rel: 'noopener noreferrer' };

const CHECKOUT = [
  { src: 'bk-phone-cart.webp', t: 'Cart', d: 'Every change re-prices the cart on the server, so the deals shown are exactly what the pricing engine applies.', offset: 0 },
  { src: 'bk-phone-pay.webp', t: 'Pay', d: 'Placing the order saves it with EF Core. Paying sends only the cash amount; the server knows the total.', offset: 56 },
  { src: 'bk-phone-receipt.webp', t: 'Change', d: 'The API asks the separate Coin microservice for the breakdown before it marks the order paid.', offset: 0 },
];

const STACK = [
  ['Back end', 'C# · .NET 10 · ASP.NET Core Web API · EF Core'],
  ['Data', 'Azure SQL / SQL Server · SQLite locally'],
  ['Cloud', 'Docker · Azure Container Apps · Bicep · GitHub Actions'],
  ['Quality', 'MSTest (49 tests) · in-memory API tests with WebApplicationFactory'],
];

const ENDPOINTS = [
  {
    method: 'GET', path: '/api/products', note: 'The catalog, kept in sync with the PIM/DAM. Inactive products are hidden.',
    res: '200 [{ "sku": "BREAD-LOAF", "name": "Country White Loaf",\n       "unitPrice": 5.00, "isActive": true }, …]',
  },
  {
    method: 'POST', path: '/api/orders/quote', note: 'Price a cart without saving it. The storefront calls this on every change.',
    req: '{ "lines": [{ "sku": "BREAD-LOAF", "quantity": 3 }] }',
    res: '200 { "lines": [{ "sku": "BREAD-LOAF", "subtotal": 15.00,\n      "discounts": [{ "description": "Buy 2 get 1 free",\n                      "amount": 5.00 }], "total": 10.00 }],\n    "subtotal": 15.00, "discountTotal": 5.00, "total": 10.00 }',
  },
  {
    method: 'POST', path: '/api/orders', note: 'Price the cart again on the server and save it as an order.',
    req: '{ "lines": [ … same cart … ] }',
    res: '201 { "id": 7, "total": 19.25, "isPaid": false, "lines": [ … ] }',
  },
  {
    method: 'POST', path: '/api/orders/{id}/payments', note: 'Take cash. The change breakdown comes from the Coin service.',
    req: '{ "amountTendered": 50 }',
    res: '200 { "orderId": 7, "total": 19.25, "change": 30.75,\n      "changeBreakdown": [{ "denomination": "$20 bill", "count": 1 },\n                          { "denomination": "$10 bill", "count": 1 },\n                          { "denomination": "Quarter", "count": 3 }] }',
  },
];

const ERRORS = [
  ['Underpaying', '400 {\n  "title": "Invalid request",\n  "detail": "Amount tendered ($2.00)\n    is less than the amount due\n    ($8.00)."\n}'],
  ['No admin key', 'POST /api/admin/pim-sync\n\n401 {\n  "title": "Unauthorized",\n  "status": 401\n}'],
];

const CHECKS = [
  ['Resilient service calls', 'The Coin client is a typed HttpClient with the standard resilience handler: retries with backoff, timeouts and a circuit breaker. If Coin is down the API answers 503 and the order stays unpaid, so there are no partial writes.'],
  ['Idempotent PIM/DAM sync', 'OAuth client credentials, pages streamed with IAsyncEnumerable, upserts by SKU, and incremental runs with a five-minute overlap. Every run is recorded in an audit table, with per-record errors for bad catalog data.'],
  ['Fails closed', 'Catalog edits and syncs need an admin key, compared in constant time. If no key is configured, nobody gets in, rather than everybody.'],
  ['Consistent errors', 'Domain exceptions map to 400, 409 and 503 ProblemDetails responses, and request models are validated before a controller runs. Unexpected errors return a generic 500 that leaks nothing.'],
  ['Health checks', '/health/live never touches the database, so the platform’s frequent probes don’t keep the serverless database awake. /health/ready checks the connection too.'],
  ['Config checked at startup', 'Settings are bound with the Options pattern and validated on start, so a missing setting fails the deploy instead of the first customer request.'],
];

const DECISIONS = [
  ['Layered architecture', 'Core holds the domain and pricing with no framework references. Infrastructure holds EF Core and the HTTP clients; Api holds the controllers. Core defines interfaces like IProductCatalog and IChangeService, so pricing is tested without a database.'],
  ['Strategy pattern for deals', 'Each promotion is an IPricingRule, and which products get which deal is configuration. A new kind of deal is a new class; the pricing engine never changes.'],
  ['One codebase, two databases', 'SQLite for zero-setup local runs and tests, SQL Server in Docker and Azure. Each provider has its own migrations project, and one setting switches between them.'],
  ['A real service boundary', 'Making change lives in its own .NET minimal API, with its own tests, image and deploy. It’s small on purpose: the interesting part is handling the network between the two.'],
  ['Deploys with no stored cloud secrets', 'GitHub Actions runs the tests, builds images tagged by commit, and signs in to Azure with OIDC federated credentials to roll out new revisions. The infrastructure is Bicep, sized to Azure’s free tiers.'],
  ['A thin storefront', 'One static page served by the API itself: same origin, so no CORS. It only tracks which SKUs are in the cart; every number comes from the server, and product text from the PIM is rendered as text, never HTML.'],
];

const THEN_NOW = [
  ['A console app that asked how many loaves you wanted', 'A REST API with OpenAPI docs and a storefront'],
  ['Prices and deal math written into each class', 'Catalog in a database; deals as pluggable pricing rules'],
  ['Products typed into the code', 'Products synced from a PIM/DAM over OAuth'],
  ['Change-making as a separate console project', 'A microservice called over REST, with retries and a circuit breaker'],
  ['Ran on my laptop', 'Docker, Azure Container Apps and a deploy on every merge'],
  ['6 unit tests', '49 unit and in-memory API tests in CI'],
];

function Panel({ scale, label: name, height = 1200, children }) {
  return (
    <section aria-label={name} style={{ width: '100%', height: height * scale, position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1200, height, transform: `scale(${scale})`, transformOrigin: '0 0', background: BG, color: INK }}>
        {children}
      </div>
    </section>
  );
}

// Phone bezel around a 390-wide screenshot.
function Phone({ src, alt, width, style }) {
  return (
    <div style={{ width, padding: 11, borderRadius: width * .16, background: INK, boxShadow: '0 34px 80px rgba(43,33,26,.25)', ...style }}>
      <img src={A + src} alt={alt} loading="lazy"
        style={{ display: 'block', width: '100%', aspectRatio: '390 / 844', borderRadius: width * .125, objectFit: 'cover', objectPosition: 'top' }} />
    </div>
  );
}

function Browser({ width, src, alt, style }) {
  return (
    <div style={{ width, borderRadius: 12, overflow: 'hidden', background: SURF, boxShadow: shadow, ...style }}>
      <div style={{ height: 34, background: SURF2, display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px' }}>
        {[0, 1, 2].map(i => <span key={i} style={{ width: 11, height: 11, borderRadius: '50%', background: LINE }} />)}
        <span style={{ marginLeft: 14, fontFamily: mono, fontSize: 12, color: MUTED }}>bakery-api…azurecontainerapps.io</span>
      </div>
      <img src={A + src} alt={alt} loading="lazy" style={{ display: 'block', width: '100%', aspectRatio: '1440 / 900', objectFit: 'cover' }} />
    </div>
  );
}

// Architecture diagram boxes (1200-wide coordinates, inside a container 50px down the panel)
const BOX_W = 300, BOX_H = 112;
const BOXES = [
  { id: 'web', x: 80, y: 330, t: 'Storefront · Scalar', d: 'Browser · same origin' },
  { id: 'api', x: 450, y: 330, t: 'Bakery API', d: 'ASP.NET Core · .NET 10', accent: true },
  { id: 'coin', x: 820, y: 330, t: 'Coin API', d: 'Minimal API · makes change', accent: true },
  { id: 'sql', x: 450, y: 590, t: 'Azure SQL', d: 'EF Core · migrations' },
  { id: 'pim', x: 820, y: 590, t: 'PIM / DAM', d: 'Akeneo-style REST · mock' },
  { id: 'gha', x: 80, y: 870, t: 'GitHub Actions', d: 'Test · build on every push' },
  { id: 'ghcr', x: 450, y: 870, t: 'Container images', d: 'GHCR · tagged by commit' },
  { id: 'aca', x: 820, y: 870, t: 'Azure Container Apps', d: 'Runs all three · scales to zero' },
];
const arrowLabel = { fontFamily: 'Spline Sans Mono, monospace', fontSize: 13, fill: MUTED, letterSpacing: '.02em' };
const groupLabel = { position: 'absolute', left: 80, fontFamily: mono, fontSize: 12, letterSpacing: '.1em', textTransform: 'uppercase', color: MUTED };

function Diagram() {
  const L = (x1, y1, x2, y2, both) => (
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={ACCENT} strokeWidth="2" markerEnd="url(#bk-arrow)" markerStart={both ? 'url(#bk-arrow-start)' : undefined} />
  );
  return (
    <div style={{ position: 'absolute', left: 0, top: 50, width: 1200, height: 1040 }}>
      <div style={{ ...groupLabel, top: 292 }}>Runtime · Azure</div>
      <div style={{ ...groupLabel, top: 832 }}>Delivery</div>
      <div style={{ position: 'absolute', left: 80, right: 80, top: 790, height: 1, borderTop: `1px dashed ${LINE}` }} />
      <svg width="1200" height="1040" viewBox="0 0 1200 1040" style={{ position: 'absolute', left: 0, top: 0 }} aria-hidden="true">
        <defs>
          <marker id="bk-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill={ACCENT} /></marker>
          <marker id="bk-arrow-start" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M10 0 L0 5 L10 10 z" fill={ACCENT} /></marker>
        </defs>
        {/* web <-> api */}{L(384, 370, 446, 370)}{L(446, 404, 384, 404)}
        <text x="415" y="358" textAnchor="middle" style={arrowLabel}>JSON</text>
        {/* api -> coin */}{L(754, 386, 816, 386)}
        <text x="785" y="372" textAnchor="middle" style={arrowLabel}>REST</text>
        <text x="785" y="420" textAnchor="middle" style={arrowLabel}>retries</text>
        {/* api <-> sql */}{L(600, 446, 600, 586, true)}
        <text x="614" y="522" style={arrowLabel}>EF Core</text>
        {/* api -> pim */}{L(720, 446, 880, 586)}
        <text x="812" y="500" style={arrowLabel}>OAuth · paged sync</text>
        {/* delivery */}{L(384, 926, 446, 926)}{L(754, 926, 816, 926)}
        <text x="415" y="912" textAnchor="middle" style={arrowLabel}>push</text>
        <text x="785" y="912" textAnchor="middle" style={arrowLabel}>OIDC</text>
      </svg>
      {BOXES.map(b => (
        <div key={b.id} style={{ position: 'absolute', left: b.x, top: b.y, width: BOX_W, height: BOX_H, boxSizing: 'border-box', padding: '22px 24px', borderRadius: 14,
          background: SURF, border: `1px solid ${b.accent ? ACCENT : LINE}`, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={{ fontFamily: mono, fontSize: 16, color: INK }}>{b.t}</span>
          <span style={{ fontFamily: sans, fontSize: 16, color: MUTED }}>{b.d}</span>
        </div>
      ))}
    </div>
  );
}

// Overview copy and stack list. Drawn inside the scaled panel on desktop; as normal,
// readable text (mobile) on phones.
function OverviewText({ mobile }) {
  return (
    <>
      <div style={{ ...kicker, fontSize: mobile ? 12 : 14 }}><span>01 — Overview</span><span>Web API · Live</span></div>
      <div style={rule} />
      <h1 style={{ margin: 0, fontFamily: display, fontWeight: 800, fontSize: mobile ? 52 : 92, lineHeight: .98, letterSpacing: '-.035em', color: INK }}>Bakery<span style={{ color: ACCENT }}>.</span></h1>
      <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : 'minmax(0,1.35fr) minmax(0,1fr)', gap: mobile ? 28 : 56, alignItems: 'start' }}>
        <p style={{ ...body, fontSize: mobile ? 17 : 22 }}>An ASP.NET Core Web API for a small bakery: catalog, promotional pricing, orders and cash payments, with a storefront page on top. It syncs products from a PIM/DAM, calls a separate microservice to make change, and deploys to Azure on every merge. It started as two C# console projects I built in coding school in 2023, and I rebuilt it in 2026 with Claude Code as an AI pair programmer.</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: mobile ? 14 : 16, fontFamily: mono, fontSize: mobile ? 12 : 13, lineHeight: 1.6, letterSpacing: '.04em', textTransform: 'uppercase' }}>
          {STACK.map(([k, v]) => (
            <div key={k} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><span style={{ color: MUTED }}>{k}</span><span>{v}</span></div>
          ))}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: mobile ? '4px 22px' : 22 }}>
            <a href={LIVE} {...ext} style={{ color: ACCENT, padding: mobile ? '10px 0' : 0 }}>Try it ↗</a>
            <a href={DOCS} {...ext} style={{ color: ACCENT, padding: mobile ? '10px 0' : 0 }}>API docs ↗</a>
            <a href={REPO} {...ext} style={{ color: ACCENT, padding: mobile ? '10px 0' : 0 }}>Source on GitHub ↗</a>
          </div>
        </div>
      </div>
    </>
  );
}

function Code({ children, small }) {
  return (
    <pre style={{ margin: 0, padding: small ? '12px 14px' : '14px 18px', background: INK, borderRadius: 10, overflowX: 'auto',
      fontFamily: mono, fontSize: small ? 12 : 13, lineHeight: 1.6, color: BG, whiteSpace: 'pre' }}>{children}</pre>
  );
}

export default function BKCaseStudy() {
  const wrap = useRef(null);
  const [w, setW] = useState(1200);
  const isMobile = useMediaQuery(MOBILE_QUERY);

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(wrap.current);
    return () => ro.disconnect();
  }, []);

  const scale = Math.min(1, w / 1200);
  const pad = isMobile ? 20 : Math.max(32, Math.round(80 * scale));
  const flowSection = { width: '100%', boxSizing: 'border-box', padding: `${Math.max(40, pad)}px ${pad}px`, display: 'flex', flexDirection: 'column', gap: 24, color: INK };
  const flowKicker = { ...kicker, fontSize: isMobile ? 12 : 14 };
  const flowBody = { ...body, fontSize: isMobile ? 17 : 20, maxWidth: '62ch' };
  const h3 = { margin: 0, fontFamily: display, fontWeight: 700, fontSize: isMobile ? 18 : 20, color: INK };
  const small = { margin: 0, fontFamily: sans, fontSize: isMobile ? 15 : 16, lineHeight: 1.55, color: MUTED, textWrap: 'pretty' };
  const btn = (primary) => ({ display: 'inline-flex', alignItems: 'center', minHeight: 44, padding: '0 22px', borderRadius: 999, textDecoration: 'none',
    fontFamily: mono, fontSize: 13, letterSpacing: '.06em', textTransform: 'uppercase',
    background: primary ? ACCENT : 'transparent', color: primary ? '#fff' : ACCENT, border: `1px solid ${ACCENT}` });

  return (
    <div ref={wrap} className="bk-case" style={{ width: '100%', maxWidth: 1200, margin: '0 auto', background: BG, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

      {/* On phones the overview text is unscaled flow content and only the screens below are scaled */}
      {isMobile ? (
        <section aria-label="01 Overview" style={{ ...flowSection, paddingBottom: 8 }}>
          <OverviewText mobile />
        </section>
      ) : null}
      <Panel scale={scale} label={isMobile ? 'Bakery storefront' : '01 Overview'} height={isMobile ? 690 : 1210}>
        {!isMobile && <div style={top}><OverviewText /></div>}
        <Browser width={880} src="bk-desktop.webp" alt="The Bakery storefront on desktop: a grid of breads and pastries beside a cart where both deals have been applied" style={{ position: 'absolute', left: 80, top: isMobile ? 40 : 560 }} />
        <Phone src="bk-phone-menu.webp" alt="The storefront on a phone, with the order total pinned to the bottom" width={260} style={{ position: 'absolute', left: 860, top: isMobile ? 90 : 610 }} />
      </Panel>

      <Panel scale={scale} label="02 Checkout" height={1150}>
        <div style={top}>
          <div style={kicker}><span>02 — Checkout</span><span>Phone · 390 × 844</span></div>
          <div style={rule} />
          <p style={{ ...body, maxWidth: '52ch' }}>Three API calls from cart to change. The page is one static file with no framework; it only remembers which items are in the cart.</p>
        </div>
        <div style={{ position: 'absolute', left: 80, right: 80, top: 300, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          {CHECKOUT.map((p, k) => (
            <div key={p.src} style={{ width: 300, display: 'flex', flexDirection: 'column', gap: 16, marginTop: p.offset }}>
              <Phone src={p.src} alt={`Checkout step: ${p.t}`} width={300} />
              <span style={{ fontFamily: mono, fontSize: 13, letterSpacing: '.06em', textTransform: 'uppercase', paddingLeft: 6 }}>{String(k + 1).padStart(2, '0')} {p.t}</span>
              <span style={{ fontFamily: sans, fontSize: 16, lineHeight: 1.45, color: MUTED, paddingLeft: 6 }}>{p.d}</span>
            </div>
          ))}
        </div>
      </Panel>

      <Panel scale={scale} label="03 How it works" height={1110}>
        <div style={top}>
          <div style={kicker}><span>03 — How it works</span><span>Architecture</span></div>
          <div style={rule} />
          <p style={{ ...body, maxWidth: '56ch' }}>Two .NET services and a serverless database on Azure. The Bakery API owns the catalog and orders; it pulls products from the PIM/DAM and asks the Coin service for change. A merge to main ships new containers.</p>
        </div>
        <Diagram />
      </Panel>

      {/* Not scaled from here on: code and dense text that must stay readable on phones */}
      <section aria-label="04 The API" style={flowSection}>
        <div style={flowKicker}><span>04 — The API</span><span>REST · OpenAPI</span></div>
        <div style={rule} />
        <p style={flowBody}>The storefront uses four public endpoints. Every price is worked out on the server: the browser sends SKUs and quantities, never amounts. Catalog edits and the PIM sync need an admin key. You can try every endpoint in the <a href={DOCS} {...ext} style={{ color: ACCENT }}>interactive docs</a>.</p>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'minmax(0,1fr) 340px', gap: isMobile ? 28 : 48, alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 26, minWidth: 0 }}>
            {ENDPOINTS.map(e => (
              <div key={e.method + e.path} style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: 12 }}>
                  <span style={{ fontFamily: mono, fontSize: 12, fontWeight: 700, padding: '3px 9px', borderRadius: 6, background: e.method === 'GET' ? '#e3f0e7' : '#f6e3d4', color: e.method === 'GET' ? GREEN : ACCENT }}>{e.method}</span>
                  <code style={{ fontFamily: mono, fontSize: isMobile ? 14 : 16, color: INK, overflowWrap: 'anywhere' }}>{e.path}</code>
                </div>
                <p style={small}>{e.note}</p>
                {e.req && <Code small={isMobile}>{e.req}</Code>}
                <Code small={isMobile}>{e.res}</Code>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, minWidth: 0 }}>
            <h3 style={h3}>When it says no</h3>
            <p style={small}>Errors use the standard ProblemDetails format (RFC 9457), with a message a person can read. These are real responses from the live API.</p>
            {ERRORS.map(([t, c]) => (
              <div key={t} style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
                <span style={{ fontFamily: mono, fontSize: 12, letterSpacing: '.06em', textTransform: 'uppercase', color: MUTED }}>{t}</span>
                <Code small>{c}</Code>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-label="05 Reliability" style={flowSection}>
        <div style={flowKicker}><span>05 — Built to fail well</span><span>Reliability</span></div>
        <div style={rule} />
        <p style={flowBody}>Integrations break in boring ways: a service times out, a record is malformed, a setting is missing. Each of those has a planned answer.</p>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, minmax(0,1fr))', gap: isMobile ? 22 : 32 }}>
          {CHECKS.map(([t, d]) => (
            <div key={t} style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 16, borderTop: `1px solid ${LINE}` }}>
              <h3 style={h3}>{t}</h3>
              <p style={small}>{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-label="06 Engineering decisions" style={flowSection}>
        <div style={flowKicker}><span>06 — Engineering decisions</span><span>Trade-offs</span></div>
        <div style={rule} />
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, minmax(0,1fr))', gap: isMobile ? 14 : 20 }}>
          {DECISIONS.map(([t, d]) => (
            <div key={t} style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: isMobile ? 20 : 26, background: SURF, border: `1px solid ${LINE}`, borderRadius: 14 }}>
              <h3 style={h3}>{t}</h3>
              <p style={small}>{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-label="07 Then and now" style={{ ...flowSection, paddingBottom: Math.max(56, pad) }}>
        <div style={flowKicker}><span>07 — 2023 → now</span><span>What changed</span></div>
        <div style={rule} />
        <p style={flowBody}>The <a href={ORIGINAL} {...ext} style={{ color: ACCENT }}>original</a> was a test-driven console exercise from coding school, with the change-maker as a <a href={COIN} {...ext} style={{ color: ACCENT }}>second project</a>. The original tests still pass against the new pricing engine.</p>
        <div role="table" aria-label="Original versus the rebuild" style={{ display: 'flex', flexDirection: 'column', border: `1px solid ${LINE}`, borderRadius: 14, overflow: 'hidden' }}>
          <div role="row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', background: SURF2, fontFamily: mono, fontSize: 12, letterSpacing: '.08em', textTransform: 'uppercase', color: MUTED }}>
            <span role="columnheader" style={{ padding: '12px 16px' }}>Original (2023)</span>
            <span role="columnheader" style={{ padding: '12px 16px' }}>Rebuild (2026)</span>
          </div>
          {THEN_NOW.map(([a, b]) => (
            <div role="row" key={a} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderTop: `1px solid ${LINE}`, fontFamily: sans, fontSize: isMobile ? 14 : 16, lineHeight: 1.45 }}>
              <span role="cell" style={{ padding: '12px 16px', color: MUTED }}>{a}</span>
              <span role="cell" style={{ padding: '12px 16px', color: INK, background: SURF }}>{b}</span>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 8 }}>
          <a href={LIVE} {...ext} style={btn(true)}>Try the storefront ↗</a>
          <a href={REPO} {...ext} style={btn(false)}>Read the code ↗</a>
        </div>
      </section>
    </div>
  );
}
