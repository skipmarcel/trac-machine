import { useEffect, useRef } from 'react';

/**
 * Crumble: a word that falls into a pile of square bits under the cursor and rebuilds itself when the cursor leaves
 * (a tap does both). The real text stays in the page: while the bits move it goes transparent and a canvas on top of
 * it, which only exists on screen for that moment, draws them.
 */
const BIT = 1 / 16;         // a bit's size, as a share of the text size
const PAD = 14;             // room around the word for stray bits
const GRAVITY = 900;        // px per second, per second
const CRUMBLE = 0.45;       // seconds between the first and last bit letting go
const REST = 0.25;          // seconds the pile lies there, at least
const FLY = 0.34;           // seconds a bit takes to fly home…
const REBUILD = 0.3;        // …and between the first and last one leaving
const clamp = (x) => Math.min(1, Math.max(0, x));

// Draws the word at the exact spot the browser did, letter by letter (so the letter spacing matches), and cuts it into bits.
function cut(el, ratio) {
  const text = el.firstChild, box = el.getBoundingClientRect(), css = getComputedStyle(el);
  const size = Math.round(parseFloat(css.fontSize) * BIT * ratio) / ratio;   // a whole number of screen pixels, so the bits are sharp
  const left = Math.floor(box.left) - PAD, top = Math.floor(box.top) - PAD;   // on whole pixels too
  const w = Math.ceil(box.right) + PAD - left, h = Math.ceil(box.bottom) - top;   // no room below: the floor is the bottom of the word
  const word = document.createElement('canvas');
  word.width = w * ratio; word.height = h * ratio;
  el.append(word);   // in the page (but hidden) while it draws, so it picks up the page's font smoothing
  const ctx = word.getContext('2d', { willReadFrequently: true });
  ctx.scale(ratio, ratio);
  ctx.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
  ctx.fillStyle = css.color;
  const ascent = Math.round(ctx.measureText('d').fontBoundingBoxAscent);   // browsers put the baseline on a whole pixel
  const range = document.createRange();
  for (let i = 0; i < text.length; i++) {
    range.setStart(text, i); range.setEnd(text, i + 1);
    const r = range.getBoundingClientRect();
    ctx.fillText(text.data[i], r.left - left, Math.round(r.top - top + ascent));
  }
  word.remove();

  const px = ctx.getImageData(0, 0, word.width, word.height).data, step = size * ratio, bits = [];
  for (let y = 0; y + step <= word.height; y += step) {
    for (let x = 0; x + step <= word.width; x += step) {
      let ink = 0, n = 0;
      for (let j = Math.floor(y); j < y + step; j++) for (let i = Math.floor(x); i < x + step; i++) { ink += px[(j * word.width + i) * 4 + 3]; n++; }
      ink /= n * 255;
      if (ink > 0.02) bits.push({ x: x / ratio, y: y / ratio, ink });
    }
  }

  // Where each bit lands. The lowest let go first; each drifts a little, then rolls to the lower side, which heaps them up.
  const cols = Math.floor(w / size), pile = new Array(cols).fill(0), floor = h - size;
  bits.sort((a, b) => b.y - a.y);
  const low = bits[0].y, tall = low - bits[bits.length - 1].y || 1;
  bits.forEach((b) => {
    b.dust = b.ink < 0.3;   // the soft edges of the letters: too faint to be a bit, so they just vanish
    let c = Math.round(b.x / size + (Math.random() + Math.random() - 1) * 7);
    c = Math.min(cols - 2, Math.max(1, c));
    if (!b.dust) {
      for (let k = 0; k < 6; k++) {
        const left = pile[c - 1] ?? Infinity, right = pile[c + 1] ?? Infinity;
        if (left < pile[c] && left <= right) c--; else if (right < pile[c]) c++; else break;
      }
      b.ty = floor - pile[c]++ * size;
    } else b.ty = floor;
    b.tx = c * size;
    b.wait = ((low - b.y) / tall) * CRUMBLE * 0.7 + Math.random() * CRUMBLE * 0.3;
    b.fall = Math.sqrt((2 * Math.max(0, b.ty - b.y)) / GRAVITY) || 0.05;
    b.back = ((low - b.y) / tall) * REBUILD * 0.7 + Math.random() * REBUILD * 0.3;   // rebuilt from the ground up
  });
  return { word, bits, size, w, h, x: left - box.left, y: top - box.top, color: css.color, down: Math.max(...bits.map((b) => b.wait + b.fall)) + 0.2 };
}

export default function Crumble({ children }) {
  const ref = useRef(null), canvasRef = useRef(null);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = ref.current, canvas = canvasRef.current, ctx = canvas.getContext('2d');
    let over = false, frame = 0;

    const start = () => {
      if (frame) return;   // already going; it checks the cursor again when it's done
      const ratio = Math.min(3, Math.max(1, Math.ceil(devicePixelRatio)));
      const { word, bits, size, w, h, x: left, y: top, color, down } = cut(el, ratio);
      canvas.width = word.width; canvas.height = word.height;
      canvas.style.cssText = `width: ${w}px; height: ${h}px; left: ${left}px; top: ${top}px`;
      let t0 = 0, up = 0;   // up: when the rebuild began
      const draw = (now) => {
        t0 ||= now;
        const t = (now - t0) / 1000;
        if (!up && !over && t > down + REST) up = t;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = color;
        for (const b of bits) {
          let x, y, home = false;
          if (up) {
            const p = clamp((t - up - b.back) / FLY), e = 1 - (1 - p) ** 3;
            x = b.tx + (b.x - b.tx) * e; y = b.ty + (b.y - b.ty) * e; home = p === 1;
          } else {
            const s = t - b.wait, p = clamp(s / b.fall);
            home = s <= 0;
            x = b.x + (b.tx - b.x) * p; y = b.y + (b.ty - b.y) * p * p;   // p * p: falling
            if (s > b.fall) y -= Math.max(0, 4 * Math.sin(clamp((s - b.fall) / 0.16) * Math.PI)) * (1 - b.ink * 0.4);   // one small hop on landing
          }
          // a bit that's home shows its own piece of the word, so the swap with the real text can't be seen
          if (home) {
            const s = size * ratio, sx = b.x * ratio, sy = b.y * ratio;
            ctx.drawImage(word, sx, sy, s, s, sx, sy, s, s);
          } else if (!b.dust) {
            const s = size * ratio - (ratio > 1 ? 1 : 0);   // a hairline between bits, so the pile reads as bits
            ctx.fillRect(Math.round(x * ratio), Math.round(y * ratio), s, s);
          }
        }
        if (up && t > up + REBUILD + FLY) {
          frame = 0;
          el.classList.remove('is-bits');
          if (over) start();
          return;
        }
        frame = requestAnimationFrame(draw);
      };
      draw(0);
      el.classList.add('is-bits');
    };

    const onEnter = (e) => { if (e.pointerType !== 'touch') { over = true; start(); } };
    const onLeave = () => { over = false; };
    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('click', start);
    return () => {
      cancelAnimationFrame(frame);
      el.classList.remove('is-bits');
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('click', start);
    };
  }, []);

  return <span ref={ref} className="crumble">{children}<canvas ref={canvasRef} aria-hidden="true" /></span>;
}
