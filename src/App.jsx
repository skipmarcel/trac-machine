import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import WorkSections from './components/WorkSections.jsx';
import About from './components/About.jsx';
import Contact from './components/Contact.jsx';
import useMediaQuery from './hooks/useMediaQuery.js';
import { MOTION, MOBILE_QUERY } from './config.js';

const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function App() {
  const rootRef = useRef(null);
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const [menuOpen, setMenuOpen] = useState(false);
  const workRef = useRef(null);

  // The case view's sticky bar sits just under the header: keep --hdr-h in step with the header's height.
  useLayoutEffect(() => {
    const on = () => {
      const root = rootRef.current, hdr = root && root.querySelector('header');
      if (hdr) root.style.setProperty('--hdr-h', hdr.offsetHeight + 'px');
    };
    on(); addEventListener('resize', on);
    return () => removeEventListener('resize', on);
  }, []);

  useEffect(() => setMenuOpen(false), [isMobile]);

  // Motion scripts (src/lib) attach to the root once, then re-scan when content changes.
  // Layout effect: reveal targets must be hidden before the first paint, or they flash visible.
  useLayoutEffect(() => {
    const root = rootRef.current;
    window.TMREVEAL = MOTION['data-ix-reveal'];
    window.TM.init(root);
    window.TMX.init(root);
  }, []);
  // Re-scan after the layout changes (breakpoint) or Selected work swaps between the list and a case.
  const rescan = useRef(0);
  const refreshMotion = () => {
    clearTimeout(rescan.current);
    rescan.current = setTimeout(() => { window.TM.init(rootRef.current); window.TMX.update(rootRef.current); }, 0);
  };
  useEffect(() => { refreshMotion(); return () => clearTimeout(rescan.current); }, [isMobile]);

  // Scroll el to just under the sticky header (extra = more room above it).
  const scrollToEl = (el, extra = 0, instant = false) => {
    if (!el) return;
    const hdr = rootRef.current.querySelector('header');
    const off = hdr && getComputedStyle(hdr).position === 'sticky' ? hdr.getBoundingClientRect().height : 0;
    window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + scrollY - off - extra), behavior: instant || reduceMotion() ? 'auto' : 'smooth' });
  };
  const scrollToId = (id) => scrollToEl(rootRef.current.querySelector('#' + id));

  // Opened on a section link (/#about, or a nav link on the payments page): the browser looks for the section before
  // React has drawn it, so go there once it exists. A case link (?case=) does its own scrolling.
  useLayoutEffect(() => {
    const id = location.hash.slice(1);
    if (!['work', 'about', 'contact'].includes(id) || new URLSearchParams(location.search).has('case')) return;
    const raf = requestAnimationFrame(() => scrollToEl(document.getElementById(id), 0, true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // Smooth-scroll in-page anchors with the sticky-header offset.
  const onRootClick = (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
    const a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute('href').slice(1); if (!id || !rootRef.current.querySelector('#' + id)) return;
    e.preventDefault();
    // From a case, slide back to the list first, then land on the link's target.
    const go = () => (workRef.current && workRef.current.inCase() ? workRef.current.back({ to: id }) : scrollToId(id));
    if (menuOpen) { setMenuOpen(false); setTimeout(go, 30); } else go();
  };

  return (
    <div ref={rootRef} className="site" onClick={onRootClick} {...MOTION}
      data-acc="#e0561f" data-ink="#141413" data-bg="#ededea" data-surf="#e2e2de">
      <Header isMobile={isMobile} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <Hero isMobile={isMobile} />
      <WorkSections ref={workRef} scrollTo={scrollToEl} onSwap={refreshMotion} />
      <About />
      <Contact />
    </div>
  );
}
