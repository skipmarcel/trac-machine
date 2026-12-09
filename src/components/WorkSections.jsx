import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import CaseStudy from './CaseStudy.jsx';
import { sections, projects } from '../data/projects.jsx';
import { linkBrands } from '../lib/brandLinks.jsx';
import { visitLabel, ext } from '../lib/siteLink.js';
import { trackCaseView } from '../lib/analytics.js';

// Selected work: cases grouped into sections, as rows that open and close. "View case" slides the list out to the
// left and the full case in from the right; "← Selected work", Esc, a nav link or the browser back button slide back.
// A case gets its own history entry (?case=slug), so a shared link opens straight into it.

const SLIDE = 650;   // keep in step with .track__pane in global.css
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = () => (reduceMotion() ? 0 : SLIDE);

// A section lists its own cases, or (with `cases`) repeats cases from other sections as a featured spot.
const casesIn = (s) => (s.cases ? s.cases.map((slug) => projects.find((p) => p.slug === slug)).filter(Boolean) : projects.filter((p) => p.section === s.id));
const LIVE = sections.filter((s) => casesIn(s).length);   // empty sections stay hidden
const ORDER = LIVE.filter((s) => !s.cases).flatMap(casesIn);   // reading order, for ← → in the case view (each case once)
const indexOf = (slug) => ORDER.findIndex((p) => p.slug === slug);
const sectionName = (id) => sections.find((s) => s.id === id).name;
const thumbOf = (p) => p.thumb || p.hero.src;
const rowHeadline = (p) => p.headline || (p.intro && p.intro.heading) || p.title;
const caseInUrl = () => new URLSearchParams(location.search).get('case');
const caseUrl = (slug) => location.pathname + '?case=' + encodeURIComponent(slug);

// id: the row's key, the case slug, or section-slug for a featured repeat, so ids stay unique on the page.
function Row({ p, id, open, onToggle, onView }) {
  const thumb = thumbOf(p), reel = p.heroOnly && p.hero.video;
  const focus = p.rowFocus ? { objectPosition: p.rowFocus } : undefined;   // which part of the image the crop keeps
  return (
    <div className={'wrow' + (open ? ' is-open' : '')}>
      <button type="button" id={'row-' + id} className="wrow__btn" aria-expanded={open} aria-controls={'panel-' + id} onClick={onToggle}>
        <span className="wrow__thumb">{thumb && <img src={thumb} alt="" loading="lazy" style={focus} />}</span>
        <span className="wrow__txt">
          <span className="wrow__title">{p.title}</span>
          <span className="wrow__disc">{p.disc}</span>
          {p.tech && <span className="wrow__tech">{p.tech.map((t) => <span key={t}>{t}</span>)}</span>}
        </span>
        <span className="wrow__ico" aria-hidden="true">↓</span>
      </button>
      <div id={'panel-' + id} role="region" aria-labelledby={'row-' + id} className="wrow__panel">
        <div className="wrow__clip">
          <div className="wrow__inner">
            <div className="wrow__media" style={p.rowAspect ? { aspectRatio: p.rowAspect, background: 'transparent' } : undefined}>
              {/* the reel only loads once its row is opened */}
              {reel ? (open && <video src={p.hero.video} autoPlay muted loop playsInline preload="metadata" disablePictureInPicture />)
                : (p.rowSrc || thumb) && <img src={p.rowSrc || thumb} alt="" loading="lazy" style={focus} />}
            </div>
            <div className="wrow__body">
              <h4 className="wrow__head">{linkBrands(rowHeadline(p))}</h4>
              {p.summary && <p className="wrow__text">{linkBrands(p.summary)}</p>}
              <div className="btn-row">
                <button type="button" className="wrow__view" onClick={onView}>View case <span aria-hidden="true">→</span></button>
                {p.url && <a className="wrow__view" href={p.url} {...ext}>{visitLabel(p)} <span aria-hidden="true">↗</span></a>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// scrollTo(el): scrolls el to just under the sticky header. onSwap: re-runs the motion scripts after the view changes.
const WorkSections = forwardRef(function WorkSections({ scrollTo, onSwap }, ref) {
  const start = indexOf(caseInUrl());
  const [open, setOpen] = useState({});
  const [view, setView] = useState(start >= 0 ? 'case' : 'list');
  const [cur, setCur] = useState(Math.max(start, 0));
  const [settled, setSettled] = useState(true);   // false while the panes slide; both stay visible until it ends
  const [snap, setSnap] = useState(false);        // folds rows away without animating (on the way back)
  const track = useRef(null), backBtn = useRef(null), timer = useRef(0);
  const pushed = useRef(false);    // whether the case on screen has its own history entry to go back through
  const pending = useRef(null);    // where to land once the browser's back step comes through
  const focusNext = useRef(null);  // what gets focus once the slide has finished
  const fromRow = useRef(null);    // the row a case was opened from (a case can have a featured row and its own)
  const live = useRef({ view, cur });
  live.current = { view, cur };

  const go = (nextView, nextCur, then) => {
    clearTimeout(timer.current);
    setView(nextView);
    if (nextCur != null) setCur(nextCur);
    setSettled(false);
    requestAnimationFrame(() => { then && then(); });
    timer.current = setTimeout(() => setSettled(true), wait());
  };

  const openCase = (i, push = true) => {
    if (push) { history.pushState({ case: ORDER[i].slug }, '', caseUrl(ORDER[i].slug)); pushed.current = true; }
    trackCaseView(ORDER[i].slug);   // Vercel Analytics ignores ?case= changes on its own, so report every case opened
    focusNext.current = () => backBtn.current;
    go('case', i, () => scrollTo(track.current));
  };

  const step = (d) => {
    const i = (live.current.cur + d + ORDER.length) % ORDER.length;
    history.replaceState({ case: ORDER[i].slug }, '', caseUrl(ORDER[i].slug));
    trackCaseView(ORDER[i].slug);   // the ← → arrows switch cases too
    setCur(i);
    requestAnimationFrame(() => scrollTo(track.current));
  };

  // Every row folds away again. snap skips the fold so the scroll lands on the right row; transitions return after the slide.
  const back = ({ to } = {}) => {
    const from = ORDER[live.current.cur].slug;
    setOpen({});
    setSnap(true);
    // land on the row the case was opened from, if it's still the case on screen; otherwise its own row
    const rowId = fromRow.current && fromRow.current.slug === from ? fromRow.current.id : 'row-' + from;
    fromRow.current = null;
    focusNext.current = to ? null : () => document.getElementById(rowId);
    go('list', null, () => {
      setTimeout(() => setSnap(false), wait());
      const target = document.getElementById(to || rowId);
      if (!target) return;
      // A target below the track (About, Contact) only settles once the case pane has collapsed, so scroll after the slide.
      if (track.current.contains(target)) scrollTo(target, to ? 0 : 16);
      else setTimeout(() => scrollTo(target), wait());
    });
  };

  // From the page's own controls: step back through the case's history entry when there is one, so the browser's
  // back button stays in sync; otherwise (the page was opened on a case link) just tidy the URL.
  const requestBack = (opts = {}) => {
    if (live.current.view !== 'case') return;
    if (pushed.current) { pending.current = opts; history.back(); return; }
    history.replaceState(null, '', location.pathname + location.hash);
    back(opts);
  };

  useImperativeHandle(ref, () => ({ inCase: () => live.current.view === 'case', back: requestBack }));

  useEffect(() => {
    const prev = history.scrollRestoration;
    history.scrollRestoration = 'manual';   // the page does its own scrolling on back / forward
    const onPop = () => {
      const i = indexOf(caseInUrl());
      if (i >= 0) {   // forward into a case, or back from one case entry to another
        pushed.current = true;
        if (live.current.view !== 'case' || live.current.cur !== i) openCase(i, false);
      } else if (live.current.view === 'case') {
        pushed.current = false;
        const opts = pending.current || {};
        pending.current = null;
        back(opts);
      }
    };
    const onKey = (e) => { if (e.key === 'Escape') requestBack(); };
    addEventListener('popstate', onPop);
    addEventListener('keydown', onKey);
    return () => { history.scrollRestoration = prev; removeEventListener('popstate', onPop); removeEventListener('keydown', onKey); clearTimeout(timer.current); };
  }, []);   // handlers read live.current, so they never go stale

  // Opened on a case link: start at the case.
  useLayoutEffect(() => { if (start >= 0) requestAnimationFrame(() => scrollTo(track.current, 0, true)); }, []);

  useEffect(() => { onSwap && onSwap(); }, [view, cur, settled]);

  // Focus moves once the slide has rendered and finished (immediately with reduced motion).
  useEffect(() => {
    if (!settled || !focusNext.current) return;
    const el = focusNext.current();
    focusNext.current = null;
    if (el) el.focus({ preventScroll: true });
  }, [settled]);

  const inCase = view === 'case';
  const k = ORDER[cur], prev = ORDER[(cur - 1 + ORDER.length) % ORDER.length], next = ORDER[(cur + 1) % ORDER.length];
  const pane = (shown, offset) => {
    const gone = !shown && settled;   // after the slide the hidden pane collapses, so the page height fits the one in view
    return {
      'aria-hidden': !shown,
      style: { transform: shown ? 'none' : `translateX(${offset})`, opacity: shown ? 1 : 0, ...(gone && { height: 0, overflow: 'hidden', visibility: 'hidden' }) },
    };
  };

  return (
    <div id="work-track" ref={track} className="track">
      <div className="track__pane" {...pane(!inCase, '-104%')}>
        {/* no data-sec here: Selected work joins the hero band, so it doesn't scale in on scroll */}
        <section id="work" className={'work' + (snap ? ' is-snap' : '')}>
          <div className="work__head">
            <h2 className="h2" data-head="">Selected work</h2>
          </div>
          {LIVE.map((s) => (
            <div key={s.id} id={s.id} className="wsec">
              <div className="wsec__name">
                <h3>{s.name}</h3>
                <p>{linkBrands(s.blurb)}</p>
              </div>
              <div className="wsec__rows">
                {casesIn(s).map((p) => {
                  const id = s.cases ? s.id + '-' + p.slug : p.slug;
                  return (
                    <Row key={id} p={p} id={id} open={!!open[id]}
                      onToggle={() => setOpen((o) => ({ ...o, [id]: !o[id] }))}
                      onView={() => { fromRow.current = { id: 'row-' + id, slug: p.slug }; openCase(indexOf(p.slug)); }} />
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      </div>

      <div className="track__pane" {...pane(inCase, '104%')}>
        <article className="section case" aria-label={k.title}>
          <div className="case__bar">
            <button type="button" ref={backBtn} className="case__back" onClick={() => requestBack()}>
              <span aria-hidden="true">←</span> Selected work
            </button>
            <span className="case__crumb">{sectionName(k.section)} / <span>{k.title}</span></span>
            <span className="case__steps">
              <button type="button" className="case__step" aria-label={'Previous case: ' + prev.title} onClick={() => step(-1)}>←</button>
              <button type="button" className="case__step" aria-label={'Next case: ' + next.title} onClick={() => step(1)}>→</button>
            </span>
          </div>

          {/* only mounted while it's showing, so a hidden case doesn't load its videos and live sites */}
          {(inCase || !settled) && <div data-sec=""><CaseStudy key={k.slug} p={k} /></div>}

          <div className="case__foot">
            <button type="button" className="case__backlink" onClick={() => requestBack()}><span aria-hidden="true">←</span> Back to Selected work</button>
            <button type="button" className="case__next" onClick={() => step(1)}>
              <span className="case__next-txt"><span>Next case</span><span>{next.title}</span></span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </article>
      </div>
    </div>
  );
});

export default WorkSections;
