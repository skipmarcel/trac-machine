# CLAUDE.md

Personal portfolio for Tyler Russell Adams (Trac Machine). React 18 + Vite, plain CSS, no UI libraries.

- Content lives in `src/data/projects.jsx`. When the user asks to change case copy, keep their wording verbatim.
- Styles live in `src/styles/global.css` with CSS variables at the top. Use the existing tokens; don't add new colours.
- Animations come from `src/lib/tm-motion.js` / `tm-interact.js`, driven by `data-*` attributes (see README). Keep those attributes when editing markup. The exceptions are the hero bars (GSAP, below) and the case open/close slide in `WorkSections.jsx`, which uses Motion (`motion/react`, the slim `LazyMotion` + `m` setup, features loaded from `src/lib/motionFeatures.js`).
- The hero (`Hero.jsx`) is `TracBars`: vertical 3D bars, TRAC logo on one side and the full name on the other, over a dark room that shows through the gaps, with the intro line under them. It uses GSAP, the only GSAP on the page, so it pauses `gsap.globalTimeline` off screen. The logo outlines are in `tracLogos.js`. Prototype: `~/Desktop/creative-dev-playground/experiments/trac-bars`.
- The tagline's words are `Crumble.jsx`: on hover (or a tap) a word falls into a pile of bits on a canvas, then rebuilds. The real text stays in the page.
- Mobile breakpoint: 720px. Check both layouts after layout changes.
- Assets go in `public/assets/` and are referenced as `/assets/...`.
- Don't enable React StrictMode (it would double-attach the motion listeners).
