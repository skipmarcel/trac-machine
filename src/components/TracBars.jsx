import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { LOGO, NAME } from './tracLogos.js';

/**
 * TracBars: a row of vertical 3D bars, like shutters in front of a dark room. One side forms the TRAC logo, the
 * other the full name. The bars rest closed, then each spins slowly its own way until they settle closed on the
 * other side. They swing open and turn aquamarine under the cursor, and a click turns them over at once. Prototype: creative-dev-playground/experiments/trac-bars.
 */
const BARS = { desktop: 14, mobile: 8 };
const HOLD = { logo: 1.5, name: 3 };   // seconds each side stays closed, so it can be read
const SPIN_TIME = 9;                   // seconds from the first bar starting to spin until the last one settles
const SPIN_START = 1.5;                // the bars start at random moments within this many seconds…
const SPIN_END = 1.5;                  // …and settle at random moments within the last this many
const TURNS = [180, -180, 540, -540];  // how far a bar spins: half a turn or one and a half, either way. Always ends on the other side
const FLIP = { duration: 1.4, ease: 'power3.inOut' };   // the quick turn on a click
const FLIP_SPREAD = 0.95;              // seconds between the first and last bar starting to flip
const OPEN = 75;                       // how far, in degrees, the bar under the cursor turns
const RADIUS = 0.16;                   // how far the cursor reaches, as a share of the content's width

// The pictures are drawn in units where 1200 is the width of the page's content (inside its margins, and at most
// CONTENT px): h sets how
// tall the bars are, and `logo` how wide the TRAC logo is (centred). The bars run the full width of the window, so a
// picture is as many units wide as the window needs; on a wide screen the art keeps its size and the extra bars at the
// ends are plain.
const W = 1200;
const CONTENT = 1360;
const SIZE = { desktop: { h: 235, logo: 590 }, mobile: { h: 430, logo: 1192 } };
// The name: T, R, A and C are solid and the other letters are a halftone. gap = between dots, r = a dot's radius,
// in the name's own units; phones draw the name smaller, so their dots are bigger to match.
const DOTS = { desktop: { gap: 3.4, r: 1.35 }, mobile: { gap: 5.4, r: 2.1 } };
const INITIALS = [0, 5];   // where the initials sit in each half of the name: Tyler Russell, Adams Concepts
const LOGO_ART = [455.92, 143.15], NAME_ART = [1442.45, 56.18];   // the artboards of the two logos
// scales an artboard to a width and centres it in the picture
const centre = ([aw, ah], width, h, W) => `translate(${(W - width) / 2} ${(h - (ah * width) / aw) / 2}) scale(${width / aw})`;

// Each bar shows the same picture through its own window (the viewBox).
function Slice({ id, i, n, h, W }) {
  return (
    <svg viewBox={`${(i * W) / n} 0 ${W / n} ${h}`} aria-hidden="true" focusable="false">
      <use href={`#${id}`} width={W} height={h} />
    </svg>
  );
}

const paths = (list) => list.map((d, i) => <path key={i} d={d} />);
const letters = (list) => list.map((d, i) => <path key={i} d={d} fill={INITIALS.includes(i) ? 'currentColor' : 'url(#trac-dots)'} />);

function Pictures({ h, logo, W, dots: { gap, r } }) {
  return (
    <svg width="0" height="0" className="bars__art" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="trac-dots" width={gap} height={gap} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx={gap / 2} cy={gap / 2} r={r} fill="currentColor" />
        </pattern>
      </defs>
      <symbol id="trac-logo" viewBox={`0 0 ${W} ${h}`}>
        <g transform={centre(LOGO_ART, logo, h, W)} fill="none" stroke="currentColor" strokeWidth="2.25" strokeMiterlimit="10">{paths(LOGO)}</g>
      </symbol>
      <symbol id="trac-name" viewBox={`0 0 ${W} ${h}`}>
        <g transform={centre(NAME_ART, 1192, h, W)}>{letters(NAME.first)}{letters(NAME.second)}</g>
      </symbol>
      {/* phones: the name on two lines, almost twice the size */}
      <symbol id="trac-name-stacked" viewBox={`0 0 ${W} ${h}`}>
        <g transform={`translate(${(W - 1192) / 2} 98) scale(${1192 / 768})`}>
          {letters(NAME.first)}
          <g transform="translate(-674.45 94)">{letters(NAME.second)}</g>
        </g>
      </symbol>
    </svg>
  );
}

export default function TracBars({ isMobile }) {
  const ref = useRef(null);
  const n = isMobile ? BARS.mobile : BARS.desktop, { h, logo } = isMobile ? SIZE.mobile : SIZE.desktop;
  const [pw, setPw] = useState(W);   // the pictures' width, in units

  // Layout effect: the bars need their width before the first paint.
  useLayoutEffect(() => {
    const scene = ref.current, row = scene.querySelector('.bars__row');
    const bars = [...scene.querySelectorAll('.bar')], turns = [...scene.querySelectorAll('.bar__turn')];

    // A whole number of pixels per bar, so the closed bars line up exactly and the lettering stays sharp. Rounded up,
    // so the row always reaches both edges of the window (the hero trims the odd pixel or two).
    const hero = scene.parentElement;
    let reach = 0;   // how far the cursor reaches, in px
    const fit = () => {
      const full = hero.clientWidth, w = Math.ceil(full / n);
      const content = Math.min(full - 2 * parseFloat(getComputedStyle(hero).paddingLeft), CONTENT), unit = content / W;
      scene.style.setProperty('--w', w + 'px');
      reach = RADIUS * content;
      setPw((w * n) / unit);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(hero);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => ro.disconnect();   // a still logo

    const { random, shuffle, wrap } = gsap.utils;
    let side = 0;         // the side the bars are on, or heading to: 0 = logo, 180 = name
    let spinning = false;
    let moving = null;    // the spin or flip that is running
    let next = null;      // the spin waiting to start

    // The loop: closed → spin → closed on the other side → …
    const rest = () => {
      spinning = false;
      gsap.set(bars, { rotationY: side });   // the same view, whichever way each bar came round
      next = gsap.delayedCall(side ? HOLD.name : HOLD.logo, spin);
    };
    const spin = () => {
      const from = side;
      side = 180 - side;
      spinning = true;
      const turn = shuffle(bars.map((_, i) => TURNS[i % TURNS.length]));   // an even mix, dealt out at random
      moving = gsap.timeline({ onComplete: rest });
      bars.forEach((bar, i) => {
        const start = random(0, SPIN_START), end = SPIN_TIME - random(0, SPIN_END);
        moving.to(bar, { rotationY: from + turn[i], duration: end - start, ease: 'sine.inOut' }, start);
      });
    };
    // A click turns the bars over straight away. During a spin, it hurries them to the side they were heading for.
    const flip = () => {
      next?.kill(); moving?.kill();
      if (!spinning) side = 180 - side;
      spinning = false;
      moving = gsap.to(bars, {
        ...FLIP, stagger: { amount: FLIP_SPREAD }, onComplete: rest,
        rotationY: (i, bar) => { const now = gsap.getProperty(bar, 'rotationY'); return now + wrap(0, 360, side - now); },
      });
    };
    gsap.set(bars, { rotationY: 0 });
    rest();

    // The cursor opens the bars near it and turns them aquamarine (--near, 0 to 1, mixes the colour in global.css).
    // It turns .bar__turn, inside .bar, so it never fights the spin or the flip.
    const toTurn = turns.map((el) => gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3.out' }));
    const toNear = turns.map((el) => gsap.quickTo(el, '--near', { duration: 0.6, ease: 'power3.out' }));
    const onMove = (e) => {
      if (e.pointerType === 'touch') return;
      const box = row.getBoundingClientRect(), x = (e.clientX - box.left) / box.width;   // 0 = left end, 1 = right end
      toTurn.forEach((turn, i) => {
        const amount = gsap.utils.clamp(0, 1, 1 - Math.abs((i + 0.5) / n - x) * box.width / reach);
        const near = amount * amount * (3 - 2 * amount);   // smoothstep: soft at both ends
        turn(near * OPEN);
        toNear[i](near);
      });
    };
    const onLeave = () => [...toTurn, ...toNear].forEach((to) => to(0));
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
      next?.kill(); moving?.kill();
      gsap.killTweensOf([...bars, ...turns]);
      gsap.globalTimeline.resume();
    };
  }, [n]);

  return (
    <div ref={ref} className="bars" style={{ '--n': n, '--ratio': h / pw }} aria-hidden="true">
      <Pictures h={h} logo={logo} W={pw} dots={isMobile ? DOTS.mobile : DOTS.desktop} />
      <div className="bars__row">
        {Array.from({ length: n }, (_, i) => (
          <div key={`${n}-${i}`} className="bar">
            <div className="bar__turn">
              <div className="bar__face bar__face--logo"><Slice id="trac-logo" i={i} n={n} h={h} W={pw} /></div>
              <div className="bar__face bar__face--name"><Slice id={isMobile ? 'trac-name-stacked' : 'trac-name'} i={i} n={n} h={h} W={pw} /></div>
              <div className="bar__face bar__edge bar__edge--left" />
              <div className="bar__face bar__edge bar__edge--right" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
