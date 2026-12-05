// Authoring helpers for concentric toon bands (dark outline under a body under a light core).
//
// Two engine rules make a "same particle, bigger size" outline land beside its body instead of around it:
// 1. A stretched quad keeps its head at the particle and grows backward (semantics/render.ts `stretchedLength`): bands
//    of different sizes spawned at one point share the head end, so a wider outline shows only at the tail.
// 2. An unseen carrier (a particle that flies to a point and fires its sub emitters on death) fires where it stood
//    before its last step: it covers `reachSteps(life)` steps, not `life` seconds (a 0.05 s carrier covers 2 of 3
//    steps). A carrier aimed with `offset / life` falls short by a different amount for every band offset.
// `carry` aims a carrier exactly; `capsule` places a stretched band so that every width covers the same stroke.
import type { Vec3 } from './primitives';

export type { Vec3 };

/** Simulation step of the reference renders (spec/render-rig.json `stepSeconds`). */
export const STEP = 1 / 60;

/**
 * Steps a carrier of lifetime `life` moves before it fires its death sub emitters. The particle's age is a sum of
 * `dt` (spec/test-vectors/death.json); death fires on the step where `age + dt >= life`, before that step moves it.
 */
export function reachSteps(life: number, dt: number = STEP): number {
  let age = 0;
  let n = 0;
  while (age + dt < life) {
    age += dt;
    n++;
  }
  return n;
}

/** Velocity for a gravity-free carrier of lifetime `life` that fires its death sub emitters at `offset` from its birth. */
export function carry(offset: Vec3, life: number, dt: number = STEP): Vec3 {
  const t = reachSteps(life, dt) * dt;
  if (t <= 0) throw new Error(`carrier life ${life} is shorter than two steps of ${dt}: it fires before it moves`);
  return [offset[0] / t, offset[1] / t, offset[2] / t];
}

/**
 * Where a carrier with `velocity`, `gravity` (m/s^2 down -y, FXIR `gravity`) and lifetime `life` fires, relative to
 * its birth. Each step adds gravity to the velocity, then moves (semi-implicit Euler, as three.quarks does).
 */
export function carried(velocity: Vec3, life: number, gravity = 0, dt: number = STEP): Vec3 {
  const p: Vec3 = [0, 0, 0];
  let vy = velocity[1];
  for (let i = reachSteps(life, dt); i > 0; i--) {
    vy -= gravity * dt;
    p[0] += velocity[0] * dt;
    p[1] += vy * dt;
    p[2] += velocity[2] * dt;
  }
  return p;
}

/**
 * A stretched band of `size` `width` along the stroke from `a` to `b`, reaching `reach` past both ends (default
 * `width / 2`: round ends with a disc texture; 0: flush ends, for joints rounded by discs). Spawn it at `head`, give
 * it `velocity` (a slow `drift` along the stroke that only sets the axis) and `render.stretch`. Bands of any width
 * built from the same `a`, `b` and the same `reach` rule share the stroke: a wider one shows on every side.
 */
export function capsule(
  a: Vec3, b: Vec3, width: number, o: { drift?: number; reach?: number } = {},
): { head: Vec3; velocity: Vec3; stretch: number } {
  const drift = o.drift ?? 0.1;
  const reach = o.reach ?? width / 2;
  const d: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const len = Math.hypot(d[0], d[1], d[2]);
  if (len === 0) throw new Error('capsule: a and b are the same point');
  // length = size + speed * stretch (semantics/render.ts) = len + 2 * reach
  const stretch = (len + 2 * reach - width) / drift;
  if (stretch < 0) throw new Error(`capsule: stroke ${len.toFixed(3)} m is shorter than width ${width} - 2 * reach ${reach}`);
  const u: Vec3 = [d[0] / len, d[1] / len, d[2] / len];
  return {
    head: [b[0] + u[0] * reach, b[1] + u[1] * reach, b[2] + u[2] * reach],
    velocity: [u[0] * drift, u[1] * drift, u[2] * drift],
    stretch,
  };
}
