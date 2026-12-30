# Trac Machine — portfolio site (React + Vite)

The portfolio of Tyler Russell Adams: graphic, web and print design. It's a single page with a hero, a list of selected work, case studies, an About section and a contact card. Rebuilt from the HTML design prototype (v2): a full-bleed BSA motorcycle photo behind a frosted nav, a slow blur-in hero title, the Mist (light gray) theme, a gray "Selected work" band, an asymmetric case layout and a card contact footer.

## Run it

Requires Node 18+.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build → dist/
npm run preview   # serve the build locally
```

`dist/` can be deployed as static files to Netlify, Vercel, GitHub Pages or Cloudflare Pages. No server is needed.

## Structure

```
index.html                 fonts (Nunito, Spline Sans Mono), meta, favicon
public/assets/             images and videos (served at /assets/...)
src/
  main.jsx                 entry: global CSS + motion scripts + <App/>
  App.jsx                  page shell, smooth anchor scrolling, motion re-scans
  config.js                email / social links, motion settings
  data/projects.jsx        ALL case-study content (edit copy here)
  components/
    Header.jsx             desktop grid nav + hamburger menu (≤720px)
    WorkWithTrac.jsx       payments page (/work-with-trac/)
    Hero.jsx               the TRAC bars + intro line
    TracBars.jsx           the bars: logo on one side, full name on the other (GSAP); timings at the top
    tracLogos.js           the two logos as outlines
    WorkSections.jsx       "Selected work": sections of open/close rows, the slide to a case, sticky bar, history (?case=slug)
    CaseStudy.jsx          one case: hero media + design-notes bar, copy, detail images (+ optional label / second tall box)
    About.jsx              portrait + bio
    Contact.jsx            dark contact card
  hooks/useMediaQuery.js
  lib/
    tm-motion.js           scroll reveals, parallax (and an unused cursor-follow preview)
    tm-interact.js         heading reveals, section scale-in, design-note number pulse, nav states
  styles/global.css        design tokens (CSS variables) + all component styles
```

## Common edits

- **Case copy, headlines, links, images:** `src/data/projects.jsx`. Each project is one object. Inline links use the `<L href>` helper.
- **Add a case:** add an object to `projects` with a unique `slug`, a `section` (`web`, `apps`, `print`, `brand` or `campaign`) and a short `summary` for its open row, and put its images in `public/assets/case/`. Its row, the case view and ← → order update automatically. A section shows once it has a case.
- **Sections:** names, blurbs and order are in `sections` in `projects.jsx`. Cases appear in each section in the order they're listed in `projects`.
- **Featured:** the `cases` list on the `featured` section picks which cases sit at the top. Each is listed there instead of in its own section. `shot` on a project is the screenshot its row shows (in `public/assets/shots/`). Featured rows start open. A `rowMark` on a project is a component that loops over its open-row photo (the Forrester Karr and Psychic Tiger logos); `rowVideo` is a looping video there (Paul Trammell's photo roll).
- **Per-case layout tweaks:** `.case--<slug>` in `global.css` (e.g. `.case--toro-bravo`).
- **Design notes (bar under each hero image):** `spots({ 1: 'Label' })` on a project sets the numbered notes; `.case__notes` / `.note` in `global.css` style the bar. The x/y positions are left over from the old on-image hotspots and are no longer used. Cases 04 and 07 still use the default placeholder labels.
- **Colours, spacing, radius:** CSS variables at the top of `global.css`. A gray "Mist" theme is noted there.
- **Email / socials:** `src/config.js`.
- **Hero:** the bars' timings, count and cursor reach are the constants at the top of `TracBars.jsx`; their look is `.bars` / `.bar` in `global.css`.
- **Extra case image (e.g. Toro Bravo pattern):** `pattern: { src, alt, aspect, caption }` in `projects.jsx`. Shows under the headline on desktop and under the d2 image on mobile (`.case__pattern` in `global.css`).
- **Graphic under the Approach text (e.g. Seaworthy fish logo):** `art: { src, alt }` in `projects.jsx`; size via `.case__art` in `global.css`.
- **Motion:** switch effects with the `MOTION` values in `src/config.js` (options listed inline).

## Client payments

Linked from the bottom of the contact card as "Client payments" (`Contact.jsx`). The address stays `/work-with-trac/`, so links already sent to clients keep working.

`/work-with-trac/` is a second Vite page (`work-with-trac/index.html` → `src/work.jsx` → `components/WorkWithTrac.jsx`). Its buttons POST to `api/checkout.js`, a Vercel serverless function that creates a Stripe Checkout session and sends the visitor to Stripe's hosted payment page. The site never sees card details.

- **Packages:** `src/data/plans.js`. Each has a Stripe `stripeId`: a product ID (`prod_…`, uses its default price) or a price ID (`price_…`). A recurring price starts a subscription, a one-off price takes a single payment. The function only accepts IDs listed there. Test and live mode IDs differ.
- **Custom amount:** the visitor enters an amount, picks one time or monthly, and can add a note (saved on the Stripe payment).
- **Keys:** set `STRIPE_SECRET_KEY` (and optionally `SITE_URL`) in Vercel → Settings → Environment Variables. See `.env.example`. The publishable key isn't needed.
- **Local testing:** `npm run dev` serves the page but not `/api`. Use `npx vercel dev` with a `.env.local` holding your **test** secret key.

## How the motion works

`tm-motion.js` and `tm-interact.js` are framework-free scripts that attach to `window.TM` / `window.TMX`. `App.jsx` initialises them on the root element and re-scans when Selected work swaps between the list and a case. They work through data attributes:

- `data-reveal="up|clip"` + `data-delay` → fade/clip in on scroll
- `data-head` → heading "line rise"
- `data-parallax="0.08"` → parallax depth
- `data-sec` → section scale-in on scroll
- `data-spot` → pulsing numbers in the design-notes bar
- `data-btn`, `data-nav` → press feedback and nav hover/active states

All of it respects `prefers-reduced-motion`. React StrictMode is left off on purpose, because these scripts attach DOM listeners once.

## Responsive

The breakpoint is 720px (`MOBILE_QUERY` in config, plus `@media (max-width: 720px)` in CSS). Below it:
- the nav becomes a hamburger button with a full-width link list (44px+ tap targets)
- work rows stack (meta moves under the title)
- case images go full width
- the hero rounding filter is softened

## Design tokens

| Token | Value |
|---|---|
| bg / ink | #ededea / #141413 |
| muted / body text | #5d5c58 / #3b3a37 |
| surface / soft rule | #e2e2de / rgba(20,20,19,.22) |
| hero title | #d9d6cf at 82% opacity |
| accent | #e0561f |
| fonts | Nunito (UI), Spline Sans Mono (labels, meta) |
| radius | 8px (contact card 12px) |
| spacing | 8 / 17 / 34px, section padding 60px (48px mobile) |
| hero title type | 550 weight, 88% stretch, −0.055em tracking, `clamp(88px,21.5vw,420px) × .85` |
