// The badge in its window: a metal medal that can be flicked round, turned by hand or tapped over to
// read the back. It only draws while it moves.
import { useEffect, useId, useRef, useState } from 'react';
import { BadgeShield } from './BadgeShield';
import { frontShows, restingAngle } from './badgeRelief';
import { BadgeScene, type MetalBadge } from './metalBadge';
import css from './SpinningBadge.module.css';

const WIDTH = 232, HEIGHT = 240;
/** Below this speed (radians a second) a spinning badge is drawn to rest on a face. */
const COAST = 3.5;
const calm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

export function SpinningBadge({ icon, color, earned, back, label }: Required<MetalBadge> & { label: string }) {
  const button = useRef<HTMLButtonElement>(null);
  const [state, setState] = useState<'waiting' | 'metal' | 'flat'>('waiting');
  const words = useId();
  const engraving = back.join('\n');

  useEffect(() => {
    const hit = button.current;
    if (!hit) return;
    // A fresh surface each time: one that has been given back cannot be drawn on again.
    const el = document.createElement('canvas');
    el.className = css.canvas; el.setAttribute('aria-hidden', 'true');
    el.style.width = `${WIDTH}px`; el.style.height = `${HEIGHT}px`;
    hit.prepend(el);
    let scene: BadgeScene | null = null, frame = 0, last = 0, gone = false;
    let angle = 0, speed = 0, tilt = 0, target = 0, held = false, free = false;
    let from = { x: 0, y: 0, angle: 0, tilt: 0 }, moved = false, track: { t: number; x: number }[] = [];

    const draw = () => {
      scene?.draw(angle, tilt, 0.87);
      el.dataset.face = frontShows(angle) ? 'front' : 'back';
    };
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016); last = now;
      if (!held) {
        if (free) { // flicked: it spins on, slowly losing speed
          speed *= Math.exp(-0.55 * dt); angle += speed * dt; target = restingAngle(angle, speed);
          free = Math.abs(speed) > COAST;
        } else { // drawn to rest on the nearest face
          speed += ((target - angle) * 26 - speed * 7.4) * dt; angle += speed * dt;
        }
        tilt += (0 - tilt) * Math.min(1, dt * 7);
      }
      const still = !held && Math.abs(speed) < 0.01 && Math.abs(target - angle) < 0.002 && Math.abs(tilt) < 0.002;
      if (still) { angle = target; speed = 0; tilt = 0; }
      draw();
      frame = still || held ? 0 : requestAnimationFrame(step);
    };
    const go = () => { if (!frame && scene) { last = performance.now(); frame = requestAnimationFrame(step); } };
    const turn = (by: number) => {
      free = false;
      target = (Math.round(target / Math.PI) + by) * Math.PI;
      if (calm()) { angle = target; speed = 0; draw(); } else { speed += by * 3; go(); }
    };

    const down = (e: PointerEvent) => {
      held = true; moved = false; speed = 0;
      cancelAnimationFrame(frame); frame = 0;
      from = { x: e.clientX, y: e.clientY, angle, tilt }; track = [{ t: e.timeStamp, x: e.clientX }];
      try { hit.setPointerCapture(e.pointerId); } catch { /* the pointer has already left */ }
    };
    const move = (e: PointerEvent) => {
      if (!held) return;
      const dx = e.clientX - from.x, dy = e.clientY - from.y;
      if (Math.hypot(dx, dy) > 6) moved = true;
      angle = from.angle + dx * 0.0135; tilt = Math.max(-0.5, Math.min(0.5, from.tilt + dy * 0.004));
      track.push({ t: e.timeStamp, x: e.clientX });
      while (track.length > 2 && e.timeStamp - track[0].t > 90) track.shift();
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; draw(); });
    };
    const up = (e: PointerEvent) => {
      if (!held) return;
      held = false;
      cancelAnimationFrame(frame); frame = 0;
      if (moved) {
        const a = track[0], span = e.timeStamp - a.t;
        speed = span > 8 && e.type === 'pointerup' ? Math.max(-26, Math.min(26, (e.clientX - a.x) * 0.0135 / span * 1000)) : 0;
        target = restingAngle(angle, speed); free = Math.abs(speed) > COAST;
        if (calm()) { angle = target; speed = 0; tilt = 0; draw(); return; }
      }
      go();
    };
    // A tap, Enter or Space turns it over; the end of a drag does not.
    const click = (e: MouseEvent) => { if (moved && e.detail) { moved = false; return; } turn(1); };
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault(); turn(e.key === 'ArrowRight' ? 1 : -1);
    };
    const lost = (e: Event) => { e.preventDefault(); if (!gone) setState('flat'); };

    void (async () => {
      try {
        scene = new BadgeScene(el);
        const sharp = Math.min(4, (window.devicePixelRatio || 1) * 1.5); // finer than the screen, for clean edges;
        el.width = Math.round(WIDTH * sharp); el.height = Math.round(HEIGHT * sharp);
        await scene.strike({ icon, color, earned, back: engraving ? engraving.split('\n') : [] }, 10);
        if (gone) { scene.dispose(); return; }
        el.addEventListener('webglcontextlost', lost);
        // It arrives with a spin and settles on its face.
        if (!calm()) { angle = -Math.PI * 2; }
        draw(); setState('metal'); go();
      } catch { if (!gone) setState('flat'); }
    })();

    const on: [string, EventListener][] = [
      ['pointerdown', down as EventListener], ['pointermove', move as EventListener], ['pointerup', up as EventListener],
      ['pointercancel', up as EventListener], ['click', click as EventListener], ['keydown', key as EventListener],
    ];
    on.forEach(([name, f]) => hit.addEventListener(name, f));
    return () => {
      gone = true; cancelAnimationFrame(frame);
      on.forEach(([name, f]) => hit.removeEventListener(name, f));
      el.removeEventListener('webglcontextlost', lost);
      scene?.dispose(); el.remove();
    };
  }, [icon, color, earned, engraving]);

  if (state === 'flat') return <BadgeShield icon={icon} color={color} earned={earned} size={112} />;
  return (
    <button ref={button} type="button" className={css.spin} style={{ width: WIDTH, height: HEIGHT }} aria-label={label} aria-describedby={back.length ? words : undefined} title={label} data-badge-metal={state}>
      {back.length > 0 && <span id={words} className={css.engraving}>{back.join(', ')}</span>}
    </button>
  );
}
