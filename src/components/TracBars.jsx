import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { LOGO, NAME } from './tracLogos.js';

/**
 * TracBars: a row of vertical 3D bars, like shutters in front of a dark room. One side forms the TRAC logo, the
 * other the full name. The bars rest closed, drift slowly at random, then flip to the other side, and they swing
 * open under the cursor. Prototype: creative-dev-playground/experiments/trac-bars.
 */
const BARS = { desktop: 20, mobile: 12 };
const HOLD = { logo: 1.5, name: 3 };   // seconds each side stays closed, so it can be read
const DRIFT_TIME = 4.5;                // seconds the bars drift before the next flip
const DRIFT = 60;                      // how far, in degrees, a bar can wander from flat
const SLOW = [2.5, 5];                 // each drift takes a random time between these, in seconds
const FLIP = { duration: 1.4, ease: 'power3.inOut' };
const FLIP_SPREAD = 0.95;              // seconds between the first and last bar starting to flip
const OPEN = 75;                       // how far, in degrees, the bar under the cursor turns
const RADIUS = 0.16;                   // how far the cursor reaches, as a share of the row's width

// Each picture is W wide; the bars cut it into slices. Its height sets how tall the bars are, and `logo` how wide the
// TRAC logo is inside it (centred). The bars always span the page.
const W = 1200;
const SIZE = { desktop: { h: 235, logo: 590 }, mobile: { h: 430, logo: 1192 } };
const LOGO_ART = [455.92, 143.15], NAME_ART = [1442.45, 56.18];   // the artboards of the two logos
// scales an artboard to a width and centres it in the picture
const centre = ([aw, ah], width, h) => `translate(${(W - width) / 2} ${(h - (ah * width) / aw) / 2}) scale(${width / aw})`;

// Each bar shows the same picture through its own window (the viewBox).
function Slice({ id, i, n, h }) {
  return (
    <svg viewBox={`${(i * W) / n} 0 ${W / n} ${h}`} aria-hidden="true" focusable="false">
      <use href={`#${id}`} width={W} height={h} />
    </svg>
  );
}

const paths = (list) => list.map((d, i) => <path key={i} d={d} />);

function Pictures({ h, logo }) {
  return (
    <svg width="0" height="0" className="bars__art" aria-hidden="true" focusable="false">
      <symbol id="trac-logo" viewBox={`0 0 ${W} ${h}`}>
        <g transform={centre(LOGO_ART, logo, h)} fill="none" stroke="currentColor" strokeWidth="2.25" strokeMiterlimit="10">{paths(LOGO)}</g>
      </symbol>
      <symbol id="trac-name" viewBox={`0 0 ${W} ${h}`}>
        <g transform={centre(NAME_ART, 1192, h)} fill="currentColor">{paths(NAME.first)}{paths(NAME.second)}</g>
      </symbol>
      {/* phones: the name on two lines, almost twice the size */}
      <symbol id="trac-name-stacked" viewBox={`0 0 ${W} ${h}`}>
        <g transform={`translate(4 98) scale(${1192 / 768})`} fill="currentColor">
          {paths(NAME.first)}
          <g transform="translate(-674.45 94)">{paths(NAME.second)}</g>
        </g>
      </symbol>
    </svg>
  );
}

export default function TracBars({ isMobile }) {
  const ref = useRef(null);
  const n = isMobile ? BARS.mobile : BARS.desktop, { h, logo } = isMobile ? SIZE.mobile : SIZE.desktop;

  // Layout effect: the bars need their width before the first paint.
  useLayoutEffect(() => {
    const scene = ref.current, row = scene.querySelector('.bars__row');
    const bars = [...scene.querySelectorAll('.bar')], turns = [...scene.querySelectorAll('.bar__turn')];

    // A whole number of pixels per bar: the closed bars line up exactly and the lettering stays sharp.
    const fit = () => scene.style.setProperty('--w', Math.floor(scene.clientWidth / n) + 'px');
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(scene);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => ro.disconnect();   // a still logo

    let angle = 0;        // where the bars are heading: 0 = logo, 180 = name, 360 = logo again…
    let flipping = null;  // the flip that is running
    let next = null;      // the next step waiting to start

    const drift = (bar) => gsap.to(bar, {
      rotationY: angle + gsap.utils.random(-DRIFT, DRIFT),
      duration: gsap.utils.random(...SLOW), delay: gsap.utils.random(0, 0.8),
      ease: 'sine.inOut', overwrite: true, onComplete: () => drift(bar),
    });
    const flip = () => {
      next?.kill(); flipping?.kill();
      angle += 180;
      flipping = gsap.to(bars, { ...FLIP, rotationY: angle, stagger: { amount: FLIP_SPREAD }, overwrite: true, onComplete: rest });
    };
    // The loop: closed → drift → flip to the other side → closed → …
    const rest = () => {
      next = gsap.delayedCall(angle % 360 ? HOLD.name : HOLD.logo, () => {
        bars.forEach(drift);
        next = gsap.delayedCall(DRIFT_TIME, flip);
      });
    };
    gsap.set(bars, { rotationY: 0 });
    rest();

    // The cursor opens the bars near it. It turns .bar__turn, inside .bar, so it never fights the flip or the drift.
    const toTurn = turns.map((el) => gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3.out' }));
    const onMove = (e) => {
      if (e.pointerType === 'touch') return;
      const box = row.getBoundingClientRect(), x = (e.clientX - box.left) / box.width;   // 0 = left end, 1 = right end
      toTurn.forEach((turn, i) => {
        const amount = gsap.utils.clamp(0, 1, 1 - Math.abs((i + 0.5) / n - x) / RADIUS);
        turn(amount * amount * (3 - 2 * amount) * OPEN);   // smoothstep: soft at both ends
      });
    };
    const onLeave = () => toTurn.forEach((turn) => turn(0));
    scene.addEventListener('pointermove', onMove);
    scene.addEventListener('pointerleave', onLeave);
    scene.addEventListener('click', flip);

    // Off screen, everything stops. This is the only GSAP on the page, so its whole clock can be paused.
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? gsap.globalTimeline.resume() : gsap.globalTimeline.pause()));
    io.observe(scene);

    return () => {
      ro.disconnect(); io.disconnect();
      scene.removeEventListener('pointermove', onMove);
      scene.removeEventListener('pointerleave', onLeave);
      scene.removeEventListener('click', flip);
      next?.kill(); flipping?.kill();
      gsap.killTweensOf([...bars, ...turns]);
      gsap.globalTimeline.resume();
    };
  }, [n]);

  return (
    <div ref={ref} className="bars" style={{ '--n': n, '--ratio': h / W }} aria-hidden="true">
      <Pictures h={h} logo={logo} />
      <div className="bars__row">
        {Array.from({ length: n }, (_, i) => (
          <div key={`${n}-${i}`} className="bar">
            <div className="bar__turn">
              <div className="bar__face bar__face--logo"><Slice id="trac-logo" i={i} n={n} h={h} /></div>
              <div className="bar__face bar__face--name"><Slice id={isMobile ? 'trac-name-stacked' : 'trac-name'} i={i} n={n} h={h} /></div>
              <div className="bar__face bar__edge bar__edge--left" />
              <div className="bar__face bar__edge bar__edge--right" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
