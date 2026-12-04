// Site-wide links and the motion settings read by src/lib/tm-interact.js.
export const EMAIL = 'skipmarcel@gmail.com';
export const LINKEDIN = 'https://www.linkedin.com/in/tyler-adams-coding-sailor/';
export const INSTAGRAM = 'https://www.instagram.com/tracmachine/';
export const GITHUB = 'https://github.com/skipmarcel';
// Formspree form for the Contact card: the ID at the end of the form's endpoint, https://formspree.io/f/<ID>
export const FORMSPREE_ID = 'xaeorqzv';
export const MOBILE_QUERY = '(max-width: 720px)';

// Rendered as data-ix-* attributes on the root element. tm-interact.js reads them.
export const MOTION = {
  'data-ix-btn': 'Classic',          // Classic | Fill sweep | Lift | Magnetic | Arrow nudge
  'data-ix-press': '1',              // squash buttons on press
  'data-ix-nav': 'Color',            // Color | Underline grow | Pill highlight | Dim others
  'data-ix-active': '1',             // highlight nav link for the section in view
  'data-ix-card': 'Lift',
  'data-ix-img': 'None',             // None | Zoom | Pan with cursor
  'data-ix-reveal': 'up',            // up | blur | wipe | scale | none
  'data-ix-head': 'Line rise',       // Line rise | Weight morph | Scramble | None
  'data-ix-sec': 'Scale in',         // Scale in | Layered slide | None
  'data-ix-px': 'Subtle',            // Off | Subtle | Deep (parallax)
  'data-ix-cursor': 'System',
  'data-ix-bg': 'Grid draw-in',
  'data-ix-demo': 'Hotspots',        // pulses the case-study hotspots
  'data-ix-copy': '0',               // 1 = clicking an email copies it instead of opening mail
  'data-ix-ctwin': '0',              // 1 = hovering either C in the hero turns both orange
};
