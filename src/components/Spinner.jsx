import { useEffect, useRef } from 'react';
import gsap from 'gsap';

/**
 * Spinner: a hollow wireframe box that fills the empty space under a section's name and blurb, turning slowly.
 * It works like a fidget spinner: the cursor spins it up and it fills with aqua, then it coasts back down to the
 * slow hollow turn. A click or tap gives it an extra flick. Its height is all CSS (.spin in global.css).
 */
const IDLE = 16;         // the slow turn, in degrees per second
const FAST = 540;        // under the cursor (1.5 turns a second)
const FLICK = 900;       // straight after a click or tap
const SPIN_UP = 0.45;    // seconds: how quickly it gathers speed…
const COAST = 1.3;       // …and how slowly it loses it
const FULL = 380;        // the speed at which it is fully aqua

export default function Spinner({ index = 0 }) {
  const ref = useRef(null);

  useEffect(() => {
    const scene = ref.current, box = scene.querySelector('.spin__box');
    let angle = 25 + index * 37, way = index % 2 ? -1 : 1;   // neighbours start at different angles and turn opposite ways
    let speed = IDLE * way, held = false;
    const draw = () => {
      box.style.transform = `rotateY(${angle.toFixed(2)}deg)`;
      box.style.setProperty('--on', gsap.utils.clamp(0, 1, (Math.abs(speed) - IDLE * 2) / FULL).toFixed(3));
    };
    draw();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;   // a still box

    // The speed drifts towards its target, and the colour follows the speed. This runs on GSAP's clock (the ticker),
    // not its timeline, because the hero pauses the timeline when it's off screen.
    const tick = (_, ms) => {
      const dt = Math.min(ms, 50) / 1000;
      const target = (held ? FAST : IDLE) * way;
      const gaining = held && Math.abs(speed) < FAST;
      speed += (target - speed) * (1 - Math.exp(-dt / (gaining ? SPIN_UP : COAST)));
      angle = (angle + speed * dt) % 360;
      draw();
    };
    const onEnter = (e) => {
      if (e.pointerType === 'touch') return;
      if (e.movementX) way = Math.sign(e.movementX);   // it spins the way the cursor pushed it
      held = true;
    };
    const onLeave = () => { held = false; };
    const onClick = () => { speed = FLICK * way; };
    scene.addEventListener('pointerenter', onEnter);
    scene.addEventListener('pointerleave', onLeave);
    scene.addEventListener('click', onClick);

    // only runs while it's on screen
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)));
    io.observe(scene);

    return () => {
      io.disconnect(); gsap.ticker.remove(tick);
      scene.removeEventListener('pointerenter', onEnter);
      scene.removeEventListener('pointerleave', onLeave);
      scene.removeEventListener('click', onClick);
    };
  }, [index]);

  return (
    <div ref={ref} className="spin" aria-hidden="true">
      <div className="spin__view">
        <div className="spin__box"><i /><i /><i /><i /><b /><b /></div>
      </div>
    </div>
  );
}
