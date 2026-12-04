import type { Shake } from '../fxir';
import type { Vec3 } from './motion';

/** mulberry32: the first value for seed 1 is 0.6270739405881613. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Camera-local shake offset `tau` seconds after the shake phase was entered (z stays 0). */
export function shakeOffset(sh: Shake, tau: number, seed: number): Vec3 {
  const u = tau / sh.seconds;
  if (u >= 1) return [0, 0, 0];
  const env = (1 - u) ** 2;
  const rnd = mulberry32(seed);
  const r1 = rnd();
  const r2 = rnd();
  const tp = 2 * Math.PI * sh.frequency * tau;
  return [
    sh.amplitude * env * Math.sin(tp + 2 * Math.PI * r1),
    sh.amplitude * env * Math.sin(tp * 1.37 + 2 * Math.PI * r2),
    0,
  ];
}
