// All portfolio content lives here. Each entry drives one row in "Selected work"
// and one case study. Images/videos live in /public/assets.
import FKCaseStudy from '../components/FKCaseStudy.jsx';
import PTCaseStudy from '../components/PTCaseStudy.jsx';
import PLCaseStudy from '../components/PLCaseStudy.jsx';
import FKRowMark from '../components/fk/RowMark.jsx';
import PTRowMark from '../components/pt/RowMark.jsx';
import TTCaseStudy from '../components/TTCaseStudy.jsx';
import BKCaseStudy from '../components/BKCaseStudy.jsx';
import { EVArchitecture, EVAnswers } from '../components/EVGraphics.jsx';

const A = '/assets/';
const C = '/assets/case/';

const L = ({ href, children }) => (
  <a className="inline-link" href={href} target="_blank" rel="noopener noreferrer">{children}</a>
);

// Hotspot defaults; each project can override labels and positions.
const DEFAULT_SPOTS = [
  { n: '1', x: '12%', y: '18%', label: 'Custom font creation' },
  { n: '2', x: '62%', y: '20%', label: 'Colour + type system' },
  { n: '3', x: '44%', y: '66%', label: 'Applied to print + web' },
];
const spots = (labels = {}, pos = {}) =>
  DEFAULT_SPOTS.map((s) => ({ ...s, ...(pos[s.n] || {}), label: labels[s.n] || s.label }));

/*
  hero:  { src, video, fit: 'cover'|'contain', bg, aspect (e.g. '3 / 2'; omit for fixed-height hero), parallax }
  d2:    wide detail image (4:3, left)    { src, video, fit, bg, caption }
  d3:    tall detail image (3:4, right)   { src, video, caption, label (gray text above the box) }
  d3b:   optional second 3:4 box beside d3 (d3 + d3b share the right column). Empty src shows a placeholder.
  hero.site: live website as the hero, a non-interactive window { src, title }. Keep hero.src for the row thumbnail.
  feature: optional full-width image between the notes and the text { src, alt, aspect }
  feature.graphic / d2.graphic: a component to show there in place of an image, full width (e.g. the Evenload diagrams)
  phones: replaces d3 with staggered, overlapping iPhones showing screenshots [{ src, alt }] (1170 x 2532 phone captures)
  pattern: optional extra image { src, alt, aspect, caption }: under the headline on desktop, under d2 on mobile
  art:   optional transparent graphic (e.g. SVG logo) under the Approach paragraph { src, alt }
  slug: stable id, used in the case URL (?case=slug) and the per-case CSS class (.case--slug)
  section: 'web' | 'apps' | 'print' | 'brand' | 'campaign' (see sections above); n is only a React key
  summary: short text in the open row (row headline is headline, else intro.heading, else title)
  thumb: row thumbnail and open-row image (defaults to hero.src)
  shot: optional screenshot for the row thumbnail, used instead of thumb (900 x 600, in /assets/shots)
  rowSrc: optional open-row image when it should differ from the thumbnail (defaults to thumb)
  tech: optional list of tools, shown as small tags under the row title, e.g. ['React', 'TypeScript']
  url: optional live site; adds a "Visit <domain> ↗" link to the case title line and the open row
  urlLabel: optional text for that link in place of "Visit <domain>" (e.g. 'Play TuneIn')
  rowAspect: shape of the open-row image, e.g. '1200 / 834', so a screen design isn't cropped (defaults to 16:10)
  rowFocus: which part of the row images the crop keeps, as CSS object-position (e.g. '50% 94%' = near the bottom)
  rowMark: optional component drawn over the open-row image, which fades back behind it (the Forrester Karr and Psychic Tiger logos)
  rowVideo: optional looping video over the open-row image, as [[url, type], ...]; rowSrc shows until it plays, and with reduced motion
  rowTitle: optional title in white over the bottom of the open-row image or video
  rowMarkBg: what the image fades towards behind a rowMark (defaults to dark)
  intro / embed / heroOnly: heading above the hero, an interactive HTML frame below it, and stopping after those
*/
// Selected work sections, in page order. A section with no cases is hidden.
// cases: lists slugs to show here instead of in their own section (a featured spot), with larger thumbnails.
export const sections = [
  { id: 'featured', name: 'Featured', blurb: 'Three client websites, designed and built by me.', cases: ['forrester-karr', 'psychic-tiger', 'paul-trammell'] },
  { id: 'web', name: 'Web', blurb: 'Sites designed and built end to end.' },
  { id: 'apps', name: 'Product and Code', blurb: 'Apps I designed and built, with the tech behind each.' },
  { id: 'print', name: 'Print', blurb: 'Books, labels and printed goods.' },
  { id: 'brand', name: 'Brand', blurb: 'Identities, marks and type.' },
  { id: 'campaign', name: 'Campaign', blurb: 'One look across motion, print and social.' },
];

// Cases in the order they appear: by section, then as listed here.
export const projects = [
  {
    n: '01', title: 'Forrester Karr Woodworking', disc: 'Web design and build', year: '2026',
    url: 'https://www.forresterkarr.com/',   // live site: "Visit …" link in the case title line and the open row
    slug: 'forrester-karr', section: 'web',
    shot: '/assets/shots/forrester-karr.jpg',   // row thumbnail: the live home page
    tech: ['React', 'Vite', 'Sanity', 'Lottie', 'After Effects'],   // tags under the row title in Selected work
    summary: 'A showcase site for Forrester Karr, a woodworker focused on fine cabinetry. An animated FK mark opens the site, eight commissions sit in a numbered gallery, and all text and photos are managed in Sanity so Forrester can update his work himself.',   // open row in Selected work
    thumb: '/assets/fk/fk-logo-thumb.jpg',   // row thumbnail: the FK Woodworking logo on black
    rowSrc: '/assets/fk/fk-hero-beams.jpg',   // the open row keeps the beams photo
    rowMark: FKRowMark,   // the animated logo loops over the open row's photo
    hero: { src: '/assets/fk/fk-hero-beams.jpg' },
    spots: [],
    custom: FKCaseStudy,
  },
  {
    n: '02', title: 'Mountain View Heritage', disc: 'Web design and build', year: '2026',
    url: 'https://www.mountainviewheritage.com/',   // live site: "Visit …" link in the case title line and the open row
    slug: 'mountain-view-heritage', section: 'web',
    shot: '/assets/shots/mountain-view-heritage.jpg',   // row thumbnail: the live home page
    tech: ['React', 'Vite', 'Stripe'],   // tags under the row title in Selected work
    summary: 'Mountain View Heritage is a small, family-run farm in Oregon City, OR focused on nose-to-tail practices and whole-hog butchery. We’re working together to create a logo, online presence, and a look that suits the feel of their business.',   // open row in Selected work
    headline: 'Whole hog, whole brand.',
    context: (
      <><L href="https://www.mountainviewheritage.com/">Mountain View Heritage</L> is a small, family-run farm in Oregon City, OR focused on nose-to-tail practices and whole-hog butchery. They focus primarily on providing educational workshops around how to raise and process heritage breed pigs. This is an ongoing project for me. We’re working together to create a logo, online presence, and a look that suits the feel of their business.</>
    ),
    approach: 'Approach: the home page opens on four crossfading clips from the farm kitchen, with the hand-drawn logo I made for them set beside the headline. The class calendar updates daily from PCC’s schedule, and a small shop and event-payment page sell hats, stickers and private events. The site is built in React.',
    thumb: C + 'mvh-logo-thumb.jpg',   // row thumbnail: the MVH monogram on the paper from the pig logo
    rowSrc: C + 'mvh-kitchen-crew.jpg',   // the open row keeps the photo, with the white MVH badge
    hero: {
      src: C + 'mvh-kitchen-crew.jpg',   // the case itself opens on the live site
      site: { src: 'https://www.mountainviewheritage.com/', title: 'Mountain View Heritage home page' },
    },
    feature: { src: C + 'mvh-kitchen-crew.jpg', alt: 'The Mountain View Heritage crew in leather aprons behind a charcuterie board, with the white MVH badge', aspect: '924 / 578' },
    d2: { video: A + 'mountain-view-heritage.mp4', fit: 'contain', bg: 'var(--ink)', caption: 'Logo design captured with Procreate time lapse' },
    phones: [
      { src: C + 'mvh-phone-1.jpg', alt: 'Events page on an iPhone' },
      { src: C + 'mvh-phone-2.jpg', alt: 'Private event payment page on an iPhone' },
      { src: C + 'mvh-phone-3.jpg', alt: 'Home page on an iPhone' },
    ],
    spots: spots({ 1: 'Hand-drawn logo', 2: 'Crossfading hero video', 3: 'Complete brand identity' }),
  },
  {
    n: '03', title: 'Psychic Tiger', disc: 'Web design and build', year: '2026',
    url: 'https://www.psychictiger.com/',   // live site: "Visit …" link in the case title line and the open row
    slug: 'psychic-tiger', section: 'web',
    shot: '/assets/shots/psychic-tiger.jpg',   // row thumbnail: the live home page
    tech: ['React', 'Vite', 'Sanity', 'SVG animation'],   // tags under the row title in Selected work
    summary: 'A website for Psychic Tiger, Jordan Burns’s personal training practice in Portland. A line-drawn logo of twin tiger heads and the wordmark draws itself from the centre outward over a crossfading photo hero.',   // open row in Selected work
    thumb: '/assets/pt/pt-logo-thumb.svg',   // row thumbnail: one tiger head from the logo, black lines on white
    rowSrc: '/assets/pt/jordan-117.jpg',   // the open row keeps the photo
    rowMarkBg: '#fff',
    rowMark: PTRowMark,   // the logo draws itself over the open row's photo
    hero: { src: '/assets/pt/jordan-117.jpg' },
    spots: [],
    custom: PTCaseStudy,
  },
  {
    n: '04', title: 'Paul Trammell', disc: 'Web design and build', year: '2026',
    url: 'https://www.paultrammell.com/',   // live site: "Visit …" link in the case title line and the open row
    slug: 'paul-trammell', section: 'web',
    shot: '/assets/shots/paul-trammell.jpg',   // row thumbnail: the live home page
    tech: ['React', 'TypeScript', 'Vite', 'Sanity'],   // tags under the row title in Selected work
    summary: 'A new site for Paul Trammell, an author, sailor and podcaster who lives aboard his boat Windflower. Two interview podcasts, a shelf of books and his voyage log now live in one place, and Paul edits it all himself in Sanity.',   // open row in Selected work
    headline: 'Stories from the open water.',
    context: (
      <><L href="https://www.paultrammell.com/">Paul Trammell</L> writes novels, hosts two long-running interview podcasts, Offshore Sailing and Cruising and Dream Chasers and Eccentrics, and lives aboard Windflower, a 1972 Cartwright 40, sailing the Caribbean. His old site had grown piece by piece over the years, and I redesigned and rebuilt it from scratch.</>
    ),
    approach: 'Approach: nearly 500 episodes get their own pages with show notes, transcripts, topic filters and search, and new episodes publish themselves from his podcast feeds every hour. His books, the Windflower log and a photo guide to Bahamas fish and coral are edited by Paul in Sanity, and the site rebuilds when he hits publish. The site is built in React and hosted on Vercel.',
    thumb: C + 'ptr-boat-thumb.svg',   // row thumbnail: Paul's round sailboat logo on its own dark blue
    rowSrc: '/assets/ptr/paul-hero-roll-poster.jpg',   // open row: the first photo, until the video plays
    rowVideo: [['/assets/ptr/paul-hero-roll.webm', 'video/webm'], ['/assets/ptr/paul-hero-roll.mp4', 'video/mp4']],   // the photo roll from the site's opening page
    rowTitle: 'Offshore Sailing and Cruising with Paul Trammell',   // over the bottom of the video
    hero: {
      src: C + 'ptr-site.jpg',   // the case itself opens on the live site
      site: { src: 'https://www.paultrammell.com/', title: 'Paul Trammell home page' },
    },
    feature: { src: C + 'ptr-site.jpg', alt: 'The Windflower page on desktop beside the home page on a phone', aspect: '1600 / 1000' },
    d2: { src: C + 'ptr-episodes.jpg', caption: 'Episodes publish themselves from the podcast feed' },
    phones: [
      { src: C + 'ptr-phone-1.jpg', alt: 'Home page on an iPhone' },
      { src: C + 'ptr-phone-2.jpg', alt: 'Offshore Sailing podcast page on an iPhone' },
      { src: C + 'ptr-phone-3.jpg', alt: 'Books page on an iPhone' },
    ],
    spots: spots({ 1: 'Self-updating podcast feeds', 2: 'Edited by Paul in Sanity', 3: 'Designed for desktop + phone' }),
  },
  {
    n: 'DE', title: 'Dog-ear', disc: 'AI reading app', year: '2026',
    url: 'https://dog-ear-iota.vercel.app/', urlLabel: 'Try Dog-ear',   // the live app, in the case title line and the open row
    slug: 'dog-ear', section: 'apps',
    tech: ['React', 'TypeScript', 'Claude API'],   // tags under the row title in Selected work
    summary: 'An e-book reader you can ask about the page you’re on. Dog-ear sends the AI only that page, never what comes next, and shows you the exact text it used.',   // open row in Selected work
    thumb: '/assets/de/de-logo-thumb.jpg',   // row thumbnail: the name on a page with its corner folded down
    rowSrc: '/assets/de/de-thumb.jpg',   // the open row shows the desktop screen
    rowAspect: '1440 / 900',   // the whole desktop screen in the open row
    headline: 'Ask about the page, not the ending.',
    context: (
      <><L href="https://dog-ear-iota.vercel.app/">Dog-ear</L> is a self-initiated project: a web reader for EPUB books that answers questions about only the page in front of you. It opens on my own photos of an old copy of Two Years Before the Mast, then the book itself. Ask what an old word means or who someone is, and the answer appears in the margin beside the page.</>
    ),
    approach: (
      <>Approach: an e-book has no fixed pages, so the browser lays out the text and the app finds which words landed on the screen. The server then cuts exactly that passage from its own copy of the book, so nothing from later pages is ever sent. The AI may still know a famous book, so it’s also told to answer as if it has read only this page. Tests compare what’s on screen with what’s sent, on all 953 laptop-size pages. Built with React, TypeScript and the Claude API, with Claude Code as my coding agent. The <L href="https://github.com/skipmarcel/dog-ear">code is on GitHub</L>.</>
    ),
    hero: {
      src: '/assets/de/de-thumb.jpg',
      site: { src: 'https://dog-ear-iota.vercel.app/', title: 'Dog-ear, open on the book’s cover' },
    },
    d2: { src: '/assets/de/de-wide.jpg' },   // an answer, with the text it used open under it
    phones: [
      { src: '/assets/de/de-phone-1.jpg', alt: 'The book’s cover in Dog-ear on an iPhone' },
      { src: '/assets/de/de-phone-2.jpg', alt: 'Reading Chapter I on an iPhone' },
      { src: '/assets/de/de-phone-3.jpg', alt: 'An answer about the page on an iPhone' },
    ],
    spots: spots({ 1: 'Answers from this page only', 2: 'Shows the text it used', 3: 'Keeps your place on any screen' }),
  },
  {
    n: 'EV', title: 'Evenload', disc: 'Full-stack web app', year: '2026',
    url: 'https://evenload.vercel.app/', urlLabel: 'Try Evenload',   // the live app, in the case title line and the open row
    slug: 'evenload', section: 'apps',
    tech: ['Java', 'Spring Boot', 'React', 'TypeScript', 'Docker'],   // tags under the row title in Selected work
    summary: 'An energy planner for a utility’s control room. Evenload turns devices down when electricity demand is about to pass the grid’s limit, then brings them back in groups so they don’t cause a new peak. A self-initiated project with simulated demand and real Austin weather.',   // open row in Selected work
    thumb: '/assets/ev/ev-logo-thumb.jpg',   // row thumbnail: the name under its demand curve
    rowSrc: '/assets/ev/ev-thumb.jpg',   // the open row shows the desktop screen
    rowAspect: '1440 / 900',   // the whole desktop screen in the open row
    headline: 'Take the peak off a hot day.',
    context: (
      <><L href="https://evenload.vercel.app/">Evenload</L> is a self-initiated project about a real problem: on a hot evening, a city can need more electricity than its grid can safely supply. It suggests which devices to turn down and when, from irrigation pumps to air conditioners. The operator can change the plan, see the result on the chart, and approve it. The utility, its devices and its demand are simulated. The weather can be real: today’s forecast for Austin, Texas, or a past day since 2021, with the temperature charted under the demand.</>
    ),
    approach: (
      <>Approach: turning devices off is the easy part. When they all switch back on at once, they catch up together, and the demo day’s 552 MW peak becomes 595 MW. Bringing them back over an hour keeps it to 490 MW, under the 500 MW limit. The server works out every plan again before approving it, and refuses any that go over. Built with a tested Java and Spring Boot API and a React and TypeScript screen, with Claude Code as an AI pair programmer, and packed into one Docker container on Vercel. The <L href="https://github.com/skipmarcel/evenload">code is on GitHub</L>.</>
    ),
    hero: {
      src: '/assets/ev/ev-thumb.jpg',
      site: { src: 'https://evenload.vercel.app/', title: 'Evenload planning screen' },
    },
    feature: { graphic: EVArchitecture },   // how the screen, the Java API and the weather service fit together
    d2: { graphic: EVAnswers },   // a refused and an approved plan, with the API's real answers
    phones: [
      { src: '/assets/ev/ev-phone-1.jpg', alt: 'Evenload’s demand chart on an iPhone' },
      { src: '/assets/ev/ev-phone-2.jpg', alt: 'Choosing devices and times on an iPhone' },
      { src: '/assets/ev/ev-phone-3.jpg', alt: 'An approved event on an iPhone' },
    ],
    spots: spots({ 1: 'Suggests a plan, a person approves it', 2: 'Brings devices back in groups', 3: 'Real Austin weather' }),
  },
  {
    n: 'ST', title: 'SlipTender', disc: 'Full-stack web app', year: '2026',
    url: 'https://www.sliptender.com/',   // live site: "Visit …" link in the case title line and the open row
    slug: 'sliptender', section: 'apps',
    shot: '/assets/shots/sliptender.jpg',   // row thumbnail: the live home page
    tech: ['Next.js', 'Prisma', 'Stripe Connect'],   // tags under the row title in Selected work
    summary: 'Slip-fee billing for marinas. SlipTender bills slip tenants, takes their payments, adds late fees and shows who’s behind, beside the system a marina already uses.',   // open row in Selected work
    thumb: '/assets/st/sliptender-logo-thumb.svg',   // row thumbnail: the anchor logo on SlipTender navy
    rowSrc: '/assets/st/sliptender-thumb.jpg',   // the open row keeps the logo-and-dashboard image
    rowAspect: '1 / 1',   // the open row shows the whole square image
    headline: 'Slip fees, collected on time.',
    context: (
      <><L href="https://www.sliptender.com/">SlipTender</L> is slip-fee billing for marinas. It bills slip tenants, takes their payments, adds the marina’s late fees and shows who’s behind, and it works beside whatever system the marina already uses. I designed and built it, from the anchor logo to the marina dashboard, the tenant pay page and the public site.</>
    ),
    approach: 'Approach: tenants pay from a private link with no password, by bank or card, and their payments go straight to the marina’s own Stripe account, so slip fees never pass through SlipTender. Staff bring tenants in from a spreadsheet, preview the month’s bills, then bill every slip at once. Built with Next.js, Prisma and Stripe Connect.',
    hero: {
      src: '/assets/st/sliptender-thumb.jpg',
      site: { src: 'https://www.sliptender.com/', title: 'SlipTender public page' },
    },
    d2: { video: '/assets/st/sliptender-walkthrough.mp4', fit: 'contain', bg: 'var(--ink)', caption: 'Product walkthrough' },
    phones: [
      { src: '/assets/st/st-phone-1.jpg', alt: 'SlipTender home page on an iPhone' },
      { src: '/assets/st/st-phone-2.jpg', alt: 'SlipTender features on an iPhone' },
      { src: '/assets/st/st-phone-3.jpg', alt: 'SlipTender demo request form on an iPhone' },
    ],
    spots: spots({ 1: 'Anchor logo and brand', 2: 'Tenant pay page, no password', 3: 'Payments through Stripe Connect' }),
  },
  {
    n: 'PL', title: 'PurpleLine', disc: 'Product design and build', year: '2026',
    url: 'https://www.purplelineco.com/',   // live site: "Visit …" link in the case title line and the open row
    slug: 'purpleline', section: 'apps',
    tech: ['React', 'Next.js', 'Vercel'],   // tags under the row title in Selected work
    summary: 'A digital consent and release form for tattoo shops, running on a dedicated iPad at the front desk. It never touches the client’s phone and keeps working when the Wi-Fi drops. The case ends with a working kiosk you can click through.',   // open row in Selected work
    thumb: '/assets/pl/pl-logo-thumb.svg',   // row thumbnail: the purple hands logo on white
    rowSrc: '/assets/pl/pl-thumb.jpg',   // the open row keeps the screen
    hero: { src: '/assets/pl/pl-thumb.jpg' },
    rowAspect: '1200 / 834',   // show the whole screen in the open row, not a 16:10 crop
    spots: [],
    custom: PLCaseStudy,
  },
  {
    n: 'TT', title: 'TuneIn', disc: 'Full-stack web app', year: '2026',
    url: 'https://name-that-tune-2.vercel.app/', urlLabel: 'Play TuneIn',   // the live game, in the case title line and the open row
    slug: 'tunein', section: 'apps',
    tech: ['React', 'TypeScript', 'Vite', 'Upstash Redis', 'Spotify API'],   // tags under the row title in Selected work
    summary: 'A “name that tune” game built on Spotify in React and TypeScript, with forgiving answer matching and a shared leaderboard that scores every game on the server. The case covers the screens, the architecture and the API.',   // open row in Selected work
    thumb: '/assets/tt/tt-logo-thumb.jpg',   // row thumbnail: the TuneIn title over the game's spirograph (no tagline)
    rowSrc: '/assets/tt/tt-thumb.jpg',   // the open row keeps the desktop screen
    hero: { src: '/assets/tt/tt-thumb.jpg' },
    rowAspect: '1440 / 900',   // the whole desktop screen in the open row
    spots: [],
    custom: TTCaseStudy,
  },
  {
    n: 'BK', title: 'Bakery', disc: '.NET web API', year: '2026',
    url: 'https://bakery-api.wittyhill-30e79673.eastus2.azurecontainerapps.io/', urlLabel: 'Try the storefront',   // the live storefront, in the case title line and the open row
    slug: 'bakery', section: 'apps',
    tech: ['C#', 'ASP.NET Core', 'EF Core', 'Docker', 'Azure'],   // tags under the row title in Selected work
    summary: 'An ASP.NET Core Web API for a small bakery, with a storefront on top. It syncs products from a PIM/DAM, calls a separate .NET microservice to make change, and deploys to Azure on every merge. Rebuilt in 2026, with Claude Code as an AI pair programmer, from two C# console projects I wrote in coding school. The case covers the screens, the architecture and the API.',   // open row in Selected work
    thumb: '/assets/bk/bk-logo-thumb.jpg',   // row thumbnail: the Bakery wordmark over a scatter of pastries
    rowSrc: '/assets/bk/bk-thumb.jpg',   // the open row shows the desktop storefront
    hero: { src: '/assets/bk/bk-thumb.jpg' },
    rowAspect: '1440 / 900',   // the whole desktop screen in the open row
    spots: [],
    custom: BKCaseStudy,
  },
  {
    n: '04', title: 'Toro Bravo Cookbook', disc: 'Print', year: '2013',
    slug: 'toro-bravo', section: 'print',
    rowAspect: '1200 / 1097',   // the whole cover in the open row
    summary: "I designed the book's look and feel, including the original logo, the outside and inside covers, and aspects of the page design.",   // open row in Selected work
    thumb: C + 'toro-bravo-thumb.svg',   // row thumbnail: the logo centred on the cover's marigold
    rowSrc: C + 'tm-case02-2.webp',   // the open row keeps the book cover
    headline: <>TORO BRAVO:<br />STORIES. RECIPES.<br />NO BULL.</>,   // explicit line breaks, one phrase per line
    context: (
      <>I met John Gorham around 2006, a year before he opened Toro Bravo in Portland, Oregon. He became a regular tattoo client and friend, and the bull I tattooed on his left arm became the restaurant's logo and personality for 13 years, until Covid closed it in 2020. I introduced John to my then partner, food writer Liz Crain, and together they wrote the <L href="https://store.mcsweeneys.net/products/toro-bravo-stories-recipes-no-bull?taxon_id=59">Toro Bravo Cookbook</L>, published by <L href="https://store.mcsweeneys.net/">McSweeney's</L> in 2013. I designed the book's look and feel, including the original logo, the outside and inside covers, and aspects of the page design. Between recipe testing at John's house and tattooing everyone involved, it felt more like a big party than a job.</>
    ),
    approach: "Approach: to capture the long, epic story of John's culinary journey, leading up to and through the life of the late, great Toro Bravo, we wrapped it all up in a hardcover book!",
    hero: { video: A + 'toro-cookbook.mp4', parallax: true },
    d2: { src: C + 'tm-case02-2.webp', caption: 'Cover art and layout design' },
    d3: { src: C + 'tm-case02-3.webp', caption: 'Toro Bravo owner, John Gorham' },
    art: { src: C + 'tm-case02-logo.png', alt: 'Toro Bravo logo, est. 2007' },
    pattern: { src: C + 'tm-case02-pattern.jpg', alt: 'Repeating bull-head pattern in dark red on red', aspect: '1400 / 1340', caption: 'Inside cover Illustrations' },
    spots: spots({ 1: 'Toro Bravo logo design', 2: 'Color and layout design', 3: 'Illustration throughout the book' }),
  },
  {
    n: '05', title: 'Joyful Noise Table Wine', disc: 'Packaging', year: '2025',
    slug: 'joyful-noise', section: 'print',
    thumb: C + 'joyful-noise-bottle-thumb.jpg',   // row thumbnail: one bottle on white, cropped in on the label
    rowSrc: C + 'tm-case03-hero.webp',   // the open row keeps the label artwork
    rowAspect: '1200 / 960',   // the whole label in the open row
    summary: 'Approach: the label began as a hand-painted watercolor, echoing the bold lines and limited palette of late 20th-century American traditional tattoo flash.',   // open row in Selected work
    headline: 'From skin to table wine.',
    context: (
      <><L href="https://www.joyfulnoisewine.com/">Joyful Noise Wine</L> is the creation of Calli and Deven Morganstern. Born in McMinnville, Oregon the wines are meant to be shared and bring a small piece of this amazing place to the tables of friends and family all over the world. They were looking for an old world tattoo design. Deven, who is a tattoo client of mine, asked me to design the label for their newest table wine coming out in the fall of 2025.</>
    ),
    approach: 'Approach: the label began as a hand-painted watercolor, echoing the bold lines and limited palette of late 20th-century American traditional tattoo flash.',
    hero: { src: C + 'tm-case03-hero.webp', aspect: '1200 / 960' },
    d2: { src: C + 'tm-case03-2.webp' },
    d3: { video: A + 'joyful-noise-wine.mp4' },
    spots: spots({ 2: 'Hand painted original' }),
  },
  {
    n: '09', title: 'Elixer Race Team', disc: 'Print', year: '2024',
    slug: 'elixer', section: 'print',
    thumb: C + 'elixer-c-thumb.svg',   // row thumbnail: the white C 9.2 mark on near-black
    rowSrc: C + 'tm-case07-hero.jpg',   // the open row keeps the hero photo
    rowAspect: '3207 / 2505',   // the whole photo in the open row
    summary: 'The logo and supporting artwork were printed on t-shirts, beer koozies and hats.',   // open row in Selected work
    headline: 'A first-in-class crew deserves a first-in-class look.',
    context: (
      <>I seasonally crew on a 1981 Cal 9.2 racing sailboat called Elixer. The 9.2 refers to meters but in feet she’s roughly 30. One year our crew placed 1st in our class and we decided to re-brand a little bit.</>
    ),
    approach: "Approach: drawing on classic yacht-racing graphics and a little tattoo flash, the new mark celebrates the win without losing the boat's 1981 spirit. The logo and supporting artwork were printed on t-shirts, beer koozies and hats.",
    hero: { src: C + 'tm-case07-hero.jpg', aspect: '1200 / 937' },
    d2: { src: A + 'elixir-front.png', fit: 'contain', bg: '#141413' },
    d3: { src: C + 'tm-case07-3.jpg' },
    spots: spots(),
  },
  {
    n: '07', title: 'Seaworthy Jewelry', disc: 'Branding', year: '2026',
    slug: 'seaworthy', section: 'brand',
    summary: 'Approach: a redesign of the Seaworthy logo, refining the mark while keeping its maritime heritage, then carrying the new identity through type and colour decisions from a business card to a website.',   // open row in Selected work
    headline: <>Seaworthy<br />brand identity reboot</>,   // explicit line break, one phrase per line
    context: (
      <><L href="https://www.seaworthypdx.com/">Seaworthy</L> started in January of 2010 as a side project. An opportunity to escape a corporate job that had their designer, Marisa Howard, drowning in boredom. Seaworthy has grown from a hobby to a full-blown jewelry production facility, employing skilled artisans and honoring a history of US manufactured jewelry.</>
    ),
    approach: 'Approach: a redesign of the Seaworthy logo, refining the mark while keeping its maritime heritage, then carrying the new identity through type and colour decisions from a business card to a website.',
    thumb: C + 'seaworthy-thumb.jpg',   // row thumbnail: the cowgirl-and-fish logo centred on its green
    rowSrc: C + 'd1-case-hero.jpg',   // the open row keeps the hero image
    hero: { src: C + 'd1-case-hero.jpg', aspect: '3 / 2' },
    d2: { src: C + 'd1-case-2.webp' },
    d3: { src: C + 'd1-case-3.webp' },
    pattern: { src: C + 'tm-case01-invite.jpg', alt: 'Seaworthy open studio party invitation', aspect: '4 / 3' },
    art: { src: C + 'tm-case01-fish.svg', alt: 'Seaworthy fish logo' },
    spots: spots({ 1: 'Font creation', 2: 'Logo design' }, { 2: { x: '17.5%', y: '79%' } }),
  },
  {
    n: '08', title: 'West Of The Rain', disc: 'Digital', year: '2022',
    slug: 'west-of-the-rain', section: 'brand',
    thumb: C + 'west-of-the-rain-thumb.svg',   // row thumbnail: the white WR and rope logo on gray
    rowSrc: C + 'tm-case06-hero.webp',   // the open row keeps the photo
    rowAspect: '4 / 3', rowFocus: '50% 100%',   // the open row frames the whole white WR and rope logo, low in the tall photo
    summary: 'The figure eight knot became his business logo, and launched a whole new look and feel.',   // open row in Selected work
    headline: 'A knot that ties it all together.',
    context: (
      <>In 2022 my good friend Ian Edwards started his own hat making business called <L href="https://www.instagram.com/westoftherain/">West Of The Rain</L>. I took his idea a little further and incorporated a tattoo that I gave him years ago on the top of his hand. The figure eight knot became his business logo, and launched a whole new look and feel.</>
    ),
    approach: "Approach: I redrew the figure eight knot from Ian's tattoo as a clean, scalable mark that works stamped inside a hatband as well as on a website or business card, then paired it with type that feels as handcrafted as his hats.",
    hero: { src: C + 'tm-case06-hero.webp', fit: 'contain', bg: '#141414' },
    d2: { src: A + 'west-of-the-rain-anne.png', fit: 'contain', bg: '#141414' },
    d3: { src: C + 'tm-case06-3.webp' },
    spots: spots({ 3: 'Logo design' }, { 3: { x: 'calc(50% + clamp(320px,62vw,820px) * 0.18)', y: '70%' } }),
  },
  {
    n: '06', title: 'The Athletic Community', disc: 'Apparel', year: '2025',
    slug: 'athletic', section: 'brand',
    thumb: C + 'athletic-thumb.svg',   // row thumbnail: the lucky horseshoe from the socks, black on white
    rowSrc: C + 'tm-case04-hero.webp',   // the open row keeps the sock photo
    summary: 'Approach: The Athletic was looking for a tattoo design related line of socks that remained simple enough to embroider.',   // open row in Selected work
    headline: 'The best athletic socks in the game should have the best design in the game.',
    context: (
      <>A very regular tattoo client of mine is the owner of an apparel company here in Portland Oregon called <L href="https://www.theathleticcommunity.com/">The Athletic</L>. I had the pleasure of designing a tattoo inspired line of socks for them in 2025. This was a very fun project and I’d love to work with them again.</>
    ),
    approach: 'Approach: The Athletic was looking for a tattoo design related line of socks that remained simple enough to embroider. Having that parameter made for a very fun project.',
    hero: { src: C + 'tm-case04-hero.webp', parallax: true },
    d2: { src: C + 'tm-case04-2.webp' },
    d3: { src: C + 'tm-case04-3.webp' },
    spots: spots(),
  },
  {
    n: 'CR', title: 'CLEAResult', disc: 'Motion graphics, self-initiated concept',
    slug: 'clearesult', section: 'campaign',
    tech: ['Illustrator', 'Photoshop', 'Media Encoder', 'Claude Design', 'Claude Code'],   // tags under the row title in Selected work
    summary: 'An animated reel built from the CLEAResult logo and public data, plus a design template that non-designers can use to make on-brand media.',   // open row in Selected work
    thumb: C + 'cr-thumb-logo.jpg',   // the white CLEAResult® wordmark on the reel's red, for the row thumbnail
    rowAspect: '16 / 9',   // the reel's own shape, so the open row shows the whole frame instead of a 16:10 crop
    heroOnly: true,   // the case is just the hero media and the deck (no notes bar, text or detail images)
    hero: { video: A + 'cr-data-story_1.mp4', aspect: '16 / 9' },
    embed: {
      src: A + 'embeds/clearesult-design-system-tyler-adams.html', title: 'CLEAResult design system click-through deck',
      heading: 'CLEAResult Design Template Approach',
      text: 'Building a reusable template and brand design system lets non-designers create digital and print media quickly while keeping company colors, layouts, and typography locked and consistent.',
    },
    intro: { heading: 'Motion Graphics and video work using the CLEAResult logo and public data', text: 'Tech used: Adobe Media Encoder, Adobe Illustrator, Adobe Photoshop, Claude Design and Claude Code.' },
    spots: [],
  },
  {
    n: '10', title: 'West Coast Fitness Challenge', disc: 'Multimedia', year: '2024',
    slug: 'west-coast-fitness', section: 'campaign',
    thumb: C + 'west-coast-fitness-thumb.svg',   // row thumbnail: the blue swirl on dark gray-blue
    rowSrc: C + 'tm-case08-hero.webp',   // the open row keeps the key art
    summary: 'Approach: I designed one visual system across every format, including the logo, posters, video titles and social templates, so the event looked the same everywhere it appeared.',   // open row in Selected work
    headline: 'Built to move people.',
    context: (
      <>In 2024, the organisers of West Coast Fitness Challenge asked me to create the look of the event, from the logo to the content that would promote it across print, video and social.</>
    ),
    approach: 'Approach: I designed one visual system across every format, including the logo, posters, video titles and social templates, so the event looked the same everywhere it appeared.',
    hero: { src: C + 'tm-case08-hero.webp', aspect: '1200 / 720' },
    d2: { src: C + 'tm-case08-2.webp' },
    d3: { src: C + 'tm-case08-3.webp' },
    d3b: { src: C + 'tm-case08-4.jpg' },
    spots: spots({ 1: 'Print and social key art', 2: 'Mobile landing page', 3: 'Logo and brand mark' }),
  },
];

