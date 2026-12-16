import { useEffect, useRef } from "react";

// one requestAnimationFrame loop shared by every animated part
const subs = new Set();
let running = false;

function tick(t) {
  subs.forEach((fn) => fn(t));
  if (subs.size) requestAnimationFrame(tick);
  else running = false;
}

export function useFrame(fn) {
  const saved = useRef(fn);
  saved.current = fn;
  useEffect(() => {
    const call = (t) => saved.current(t);
    subs.add(call);
    if (!running) { running = true; requestAnimationFrame(tick); }
    return () => subs.delete(call);
  }, []);
}

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const finePointer = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

let seed = 7;
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export function tween(duration, onStep, onDone) {
  const start = performance.now();
  const step = (now) => {
    const p = clamp((now - start) / duration);
    onStep(ease(p));
    if (p < 1) requestAnimationFrame(step);
    else if (onDone) onDone();
  };
  requestAnimationFrame(step);
}
