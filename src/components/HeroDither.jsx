import { useEffect, useRef } from "react";

/**
 * HeroDither — dot-grid background with a soft "hill" magnifier that follows
 * the cursor, leaves a fading trail, and shows cycling digits at its peak.
 *
 * Drop it in as the FIRST child of any element with position: relative.
 * It fills that element, draws on a transparent <canvas> (so your existing
 * background and animations show through), and listens for the mouse on the
 * parent, so text and links on top keep working.
 *
 * Defaults match the settings tuned in the design canvas.
 */
const DEFAULTS = {
  cell: 32, // grid spacing in px
  radius: 130, // size of the hill in px
  brightness: 0.5, // peak brightness of lit dots (0.1–1)
  magnification: 0.7, // how big dots grow and how far they bend outward
  digits: true, // show digits at the top of the hill
  cycle: true, // digits count 1–9 continuously
  cycleSpeed: 110, // ms per digit step
  trail: 2300, // ms for the trail to fade
  wave: true, // slow diagonal pulse across the idle grid
  idle: 0.06, // idle grid strength when wave is off
  fadeIn: 1200, // ms to fade the effect in when the cursor starts moving
  fadeOut: 2200, // ms to fade it out when the cursor stops or leaves
  idleDelay: 450, // ms of no movement before it starts fading out
  spring: 1.8, // how quickly the hill chases the cursor, in Hz (higher = snappier); 0 = locked to the cursor
  bounce: 0.573, // overshoot when the cursor stops: 0 = glides in with no overshoot, 0.6+ = springy
  color: null, // dot color (any CSS color); null = the page's light grey (next section's background)
  carry: 0.6, // how much of the cursor effect carries into the grey fade (0–1)
  fade: true, // below the title, dots grow into the next section's grey until solid
  fadeFrom: ".hero__row", // element whose bottom edge starts the fade
  fadeColor: null, // null = the next section's background color
  fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
};

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const seedFor = (i) =>
  Math.floor(Math.abs(Math.sin(i * 12.9898 + 78.233) * 43758.5453) % 9);

export default function HeroDither({ className, style, ...options }) {
  const canvasRef = useRef(null);
  const optsRef = useRef({ ...DEFAULTS, ...options });
  optsRef.current = { ...DEFAULTS, ...options };

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas.parentElement;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let onScreen = true;
    let head = null; // where the hill is drawn: springs toward the pointer
    let vel = { x: 0, y: 0 }; // the hill's velocity, so it carries momentum past a stopped cursor
    let pointer = null; // where the cursor actually is
    let lastMove = -Infinity;
    let lastFrame = 0;
    let presence = 0; // 0 = effect hidden, 1 = fully shown
    let fadeFill = null;
    let fadeStart = Infinity;

    // The grown dots take the color of whatever comes next on the page.
    const pickFadeColor = () => {
      const o = optsRef.current;
      if (o.fadeColor) return o.fadeColor;
      if (o.color) return o.color;
      const isSolid = (c) => c && c !== "transparent" && !/^rgba\(.*,\s*0\)$/.test(c);
      // first solid background in the next element or its first children (e.g. a wrapper around .work)
      let el = host.nextElementSibling;
      for (let depth = 0; el && depth < 5; depth++, el = el.firstElementChild) {
        const bg = getComputedStyle(el).backgroundColor;
        if (isSolid(bg)) return bg;
      }
      const bodyBg = getComputedStyle(document.body).backgroundColor;
      return isSolid(bodyBg) ? bodyBg : "#e2e2de";
    };
    const trail = [];

    const resize = () => {
      const r = host.getBoundingClientRect();
      w = r.width;
      h = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      const o = optsRef.current;
      fadeFill = pickFadeColor();
      const from = o.fadeFrom && host.querySelector(o.fadeFrom);
      fadeStart = from ? from.getBoundingClientRect().bottom - r.top + 12 : h * 0.6;
    };

    const draw = (now) => {
      const o = optsRef.current;
      const size = Math.max(4, o.cell);
      const R = o.radius;
      const life = Math.max(1, o.trail);
      const wave = o.wave && !reduce.matches;
      const mag = o.magnification;
      const maxDot = Math.max(2, size * 0.8 * mag);
      const stepNow = Math.floor(now / Math.max(10, o.cycleSpeed));

      // Ease the whole effect in while the cursor moves, out when it rests or leaves.
      const dt = lastFrame ? Math.min(100, now - lastFrame) : 16;
      lastFrame = now;

      // The hill hangs on a spring behind the cursor: it trails while the cursor moves, and when the
      // cursor stops it carries on a little in the same direction, then springs back. The trail follows the hill.
      if (!pointer) {
        head = null;
        vel = { x: 0, y: 0 };
      } else if (!head || o.spring <= 0) {
        head = { x: pointer.x, y: pointer.y };
        vel = { x: 0, y: 0 };
      } else {
        const w = 2 * Math.PI * o.spring; // natural frequency
        const z = Math.max(0.05, 1 - o.bounce); // damping ratio: below 1 overshoots
        for (let left = dt; left > 0; left -= 8) {
          // small fixed steps keep the spring stable when a frame runs long
          const h = Math.min(8, left) / 1000;
          vel.x += (w * w * (pointer.x - head.x) - 2 * z * w * vel.x) * h;
          vel.y += (w * w * (pointer.y - head.y) - 2 * z * w * vel.y) * h;
          head.x += vel.x * h;
          head.y += vel.y * h;
        }
      }
      if (head) {
        const last = trail[trail.length - 1];
        if (!last || Math.hypot(head.x - last.x, head.y - last.y) > 14 || now - last.t > 60) {
          if (!last || Math.hypot(head.x - last.x, head.y - last.y) > 0.5) trail.push({ x: head.x, y: head.y, t: now });
          if (trail.length > 24) trail.shift();
        }
      }
      const target = head && now - lastMove < o.idleDelay ? 1 : 0;
      const dur = Math.max(1, target > presence ? o.fadeIn : o.fadeOut);
      presence += (target - presence) * (1 - Math.exp((-3 * dt) / dur));
      if (Math.abs(target - presence) < 0.003) presence = target;

      // Age out the trail and build the list of "hills" to sample.
      while (trail.length && now - trail[0].t >= life) trail.shift();
      const pts = [];
      if (presence > 0) {
        for (const p of trail) {
          const k = 1 - (now - p.t) / life;
          if (k > 0.01) pts.push({ x: p.x, y: p.y, w: k * k * presence, r: R * (0.55 + 0.45 * k) });
        }
        if (head) pts.push({ x: head.x, y: head.y, w: presence, r: R });
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = o.color || fadeFill || "#e2e2de";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const cols = Math.ceil(w / size);
      const rows = Math.ceil(h / size);
      const t = now / 1000;
      const lit = [];
      const zone = [];
      const fadeOn = o.fade && fadeFill;
      const fadeEnd = h - size * 0.25;
      const fadeSpan = Math.max(1, fadeEnd - fadeStart);
      let i = 0;

      // Pass 1: idle grid (and collect lit cells).
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++, i++) {
          const cx = x * size + size / 2;
          const cy = y * size + size / 2;
          const amb = wave
            ? Math.min(1, 0.35 + Math.max(0, cx / w - 0.25) * 1.3)
            : Math.min(1, o.idle / 0.1);

          let best = 0;
          let bx = 0;
          let by = 0;
          for (const p of pts) {
            const dx = cx - p.x;
            const dy = cy - p.y;
            const d2 = dx * dx + dy * dy;
            const r2 = p.r * p.r;
            if (d2 >= r2) continue;
            const e = p.w * Math.exp((-4.6 * d2) / r2);
            if (e > best) {
              best = e;
              bx = dx;
              by = dy;
            }
          }

          const inZone = fadeOn && cy > fadeStart;
          if (inZone) zone.push({ cx, cy, bx, by, e: best, i, t: Math.min(1, (cy - fadeStart) / fadeSpan) });

          if (best > 0.01 && !inZone) {
            lit.push({ cx, cy, bx, by, e: best, amb, i });
            continue;
          }
          if (inZone) continue;

          let a = 0.1;
          if (wave) {
            const wv = x * 0.11 + y * 0.32 + Math.sin(x * 0.21) * 1.4 + Math.cos(y * 0.6 + x * 0.05) * 0.9;
            const offset = ((wv % 7) + 7) % 7;
            const phase = (t + offset) / 7;
            a = 0.03 + 0.39 * (0.5 - 0.5 * Math.cos(phase * Math.PI * 2));
          }
          a *= amb;
          if (a < 0.004) continue;
          ctx.globalAlpha = a;
          ctx.beginPath();
          ctx.arc(cx, cy, 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Pass 2: lit dots with digits punched out of them.
      for (const c of lit) {
        const e = c.e;
        const px = 2 + e * (maxDot - 2);
        const push = e * 0.16 * mag;
        const base = c.amb * 0.1;
        const op = base + e * Math.max(0, o.brightness - base);
        const X = c.cx + c.bx * push;
        const Y = c.cy + c.by * push;

        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = op;
        ctx.beginPath();
        ctx.arc(X, Y, px / 2, 0, Math.PI * 2);
        ctx.fill();

        const dOp = o.digits ? clamp01((e - 0.55) / 0.3) : 0;
        if (dOp > 0) {
          const seed = seedFor(c.i);
          const digit = String(o.cycle ? ((seed + stepNow) % 9) + 1 : seed + 1);
          ctx.globalCompositeOperation = "destination-out";
          ctx.globalAlpha = dOp;
          ctx.font = `500 ${Math.max(6, px * 0.62).toFixed(1)}px ${o.fontFamily}`;
          ctx.fillText(digit, X, Y + px * 0.04);
        }
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;

      // Pass 3: below the title, dots grow (very gradually) in the next section's grey until solid.
      if (zone.length) {
        ctx.fillStyle = fadeFill;
        const carry = Math.max(0, o.carry);
        for (const z of zone) {
          const g = Math.pow(z.t, 1.8);
          // circles need ~1.6x the spacing to overlap into solid grey
          const base = 2.2 + (size * 1.6 - 2.2) * g;
          const baseA = 0.1 + 0.9 * Math.min(1, z.t / 0.45);
          // the cursor hill carries in softly, fading out as the dots merge
          const k = carry * (1 - g);
          const e = z.e * k;
          const d = base + e * maxDot;
          const push = e * 0.16 * mag;
          const X = z.cx + z.bx * push;
          const Y = z.cy + z.by * push;
          ctx.globalCompositeOperation = "source-over";
          ctx.globalAlpha = baseA + (1 - baseA) * Math.min(1, e * 1.5);
          ctx.beginPath();
          ctx.arc(X, Y, d / 2, 0, Math.PI * 2);
          ctx.fill();

          const dOp = o.digits ? clamp01((z.e - 0.55) / 0.3) * k : 0;
          if (dOp > 0.02 && d > 8) {
            const seed = seedFor(z.i);
            const digit = String(o.cycle ? ((seed + stepNow) % 9) + 1 : seed + 1);
            ctx.globalCompositeOperation = "destination-out";
            ctx.globalAlpha = dOp;
            ctx.font = `500 ${Math.max(6, Math.min(d, maxDot) * 0.62).toFixed(1)}px ${o.fontFamily}`;
            ctx.fillText(digit, X, Y + d * 0.04);
          }
        }
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        ctx.fillRect(0, fadeEnd - size * 0.75, w, h - fadeEnd + size * 0.75 + 1); // clean solid edge at the bottom (covers the last corner gaps)
      }

      return wave || trail.length > 0 || presence > 0 || target > 0;
    };

    const tick = (now) => {
      raf = 0;
      const keepGoing = draw(now);
      if (keepGoing && onScreen && !document.hidden) raf = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      const r = host.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      pointer = { x, y }; // the draw loop eases the hill toward it and lays the trail
      lastMove = performance.now();
      kick();
    };
    const onLeave = () => {
      pointer = null;
      kick();
    };

    const ro = new ResizeObserver(() => {
      resize();
      kick();
    });
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) kick();
    });
    const onVisibility = () => {
      if (!document.hidden) kick();
    };

    resize();
    ro.observe(host);
    io.observe(host);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    reduce.addEventListener?.("change", kick);
    kick();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      reduce.removeEventListener?.("change", kick);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 0,
        ...style,
      }}
    />
  );
}
