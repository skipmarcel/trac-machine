# CLAUDE.md

Personal portfolio for Tyler Russell Adams (Trac Machine). React 18 + Vite, plain CSS, no UI libraries.

- Content lives in `src/data/projects.jsx`. When the user asks to change case copy, keep their wording verbatim.
- Styles live in `src/styles/global.css` with CSS variables at the top. Use the existing tokens; don't add new colours.
- Animations come from `src/lib/tm-motion.js` / `tm-interact.js`, driven by `data-*` attributes (see README). Keep those attributes when editing markup. The exceptions are the hero bars and the section spinners (GSAP, below) and the case open/close slide in `WorkSections.jsx`, which uses Motion (`motion/react`, the slim `LazyMotion` + `m` setup, features loaded from `src/lib/motionFeatures.js`).
- The hero (`Hero.jsx`) is `TracBars`: vertical 3D bars, TRAC logo on one side and the full name on the other, over a dark room that shows through the gaps, with the intro line under them. It uses GSAP and pauses `gsap.globalTimeline` off screen, so nothing else on the page may use GSAP tweens. The logo outlines are in `tracLogos.js`. Prototype: `~/Desktop/creative-dev-playground/experiments/trac-bars`.
- The wireframe boxes under the section names are `Spinner.jsx`: a fidget spinner run from `gsap.ticker` (which the hero's pause doesn't touch). They fill the leftover height in CSS, and are hidden on phones and where there's too little room.
- Mobile breakpoint: 720px. Check both layouts after layout changes.
- Assets go in `public/assets/` and are referenced as `/assets/...`.
- Don't enable React StrictMode (it would double-attach the motion listeners).
