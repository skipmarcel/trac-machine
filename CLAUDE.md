# CLAUDE.md

Personal portfolio for Tyler Russell Adams (Trac Machine). React 18 + Vite, plain CSS, no UI libraries.

- Content lives in `src/data/projects.jsx`. When the user asks to change case copy, keep their wording verbatim.
- Styles live in `src/styles/global.css` with CSS variables at the top. Use the existing tokens; don't add new colours.
- Animations come from `src/lib/tm-motion.js` / `tm-interact.js`, driven by `data-*` attributes (see README). Keep those attributes when editing markup.
- The hero is a solid grey band (`.hero`, the same grey as Selected work) with the TRAC MACHINE title and the intro line. There's no photo behind the header.
- Mobile breakpoint: 720px. Check both layouts after layout changes.
- Assets go in `public/assets/` and are referenced as `/assets/...`.
- Don't enable React StrictMode (it would double-attach the motion listeners).
