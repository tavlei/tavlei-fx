// environment_loop/dust_motes, toon (neutral; idle): dust motes floating slowly in a slanted shaft of light, one
// seamless loop. The shaft is light added to the scene, never a dark shape: three nested open cones of a faint warm
// additive tint (wide outer, mid, narrow inner, so it steps brighter toward the middle in three flat bands), each cut
// into soft vertical rays by a stepped stripe texture that a slow scrolling warp sways sideways, so its edges read as
// light, not geometry; a faint warm pool of the same light lies on the ground. On a light background the shaft only
// lightens (almost nothing shows); the motes carry the read there. Motes are one sprite (textures/toon/orb.png) cut by
// a ramp into flat bands: many small dim motes (a dark grey rim and a pale amber body) and a few large bright ones
// that add a warm-white core, so there is a clear size and value hierarchy. Motes pop in with a small scale pop,
// drift and waver slowly down the shaft, then shrink away; rarely one catches the light: a larger four-point glint
// pops (dark-rimmed) and shrinks. Motes and glints are fired by unseen carriers at fixed spots along the shaft as
// steady streams; at t = 0 each spot also gets aged motes (the rest of a steady mote's life and size), so frame 1
// already shows the steady state and matches frame 12. The shaft lives exactly one period and its warp scrolls a whole
// tile per period. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Curve, Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

/** Neutral ramp of taxonomy/element.yaml, dark to light. */
const N = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'] as const;
/** Warm light added by the shaft and its pool (additive, low coverage: it only ever lightens the scene), the motes'
 * fill and their core (a pale amber, below pure white; pure white is kept for the glints). */
const LIGHT = '#ffd08a';
const MOTE_FILL = '#ecd096';
const MOTE_CORE = '#fff6e2';

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Loop period (s). */
const P = 4.3;

const STRIPES = { file: 'textures/toon/stripes.png' } as const;
const ORB = { file: 'textures/toon/orb.png' } as const;

/** The shaft leans this many degrees from vertical, its top to the upper left (light from a high window). */
const LEAN = 20;
const SHAFT_H = 2.95;
const R_BOTTOM = 0.78;
const R_TOP = 0.36;
const rad = (LEAN * Math.PI) / 180;
/** A point of the upright shaft (x across, h up from its base on the ground), leaned, relative to the source (1 m up). */
const lean = (x: number, h: number): Vec3 => [x * Math.cos(rad) - h * Math.sin(rad), x * Math.sin(rad) + h * Math.cos(rad) - 1, 0];
/** A point on the shaft axis `h` m above the ground. */
const onAxis = (h: number, side = 0): Vec3 => { const p = lean(0, h); return [p[0] + side, p[1], 0]; };

/** Unseen carriers: born at the source, they move to a spot in CARRY_LIFE and fire their layers there on death. */
const CARRY_LIFE = 0.05;
const hidden = bandsAt([[0, '#ffffff', 0]]);
const carrier = (id: string, to: Vec3, subs: string[], rate: number, bursts: Emitter['bursts']): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 6,
  lifetime: CARRY_LIFE, speed: 0, size: 0.01, rate, bursts,
  shape: { type: 'point' }, space: 'world', velocity: carry(to, CARRY_LIFE),
  colorOverLifetime: hidden,
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});

/** A shaft band: an open cone standing on the ground, narrow at the top, tilted by LEAN; only its near side draws. */
const cone = (id: string, bottom: number, top: number, life: number, order: number, curve: Emitter['sizeOverLifetime'], material: string): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 2,
  lifetime: life, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
  rotation3d: [[0, 0], [0, 0], [LEAN, LEAN]],
  shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: curve,
  render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: bottom, radiusTop: top, height: SHAFT_H, segments: 32 }, texture: STRIPES, blend: 'additive', intensity: 1, order, material },
});
/** The pool of light on the ground under the shaft: a flat disc, faint. */
const pool = (id: string, life: number, curve: Emitter['sizeOverLifetime']): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 2,
  lifetime: life, speed: 0, size: 1.6, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: curve,
  render: { mode: 'horizontal', texture: 'disc', blend: 'additive', intensity: 1, order: -3 },
});
/** The shaft: cones and pool fired from the ground once, living exactly one period (reborn identical). */
const shaft: Emitter[] = [
  pool('pool', P, [[0, 1], [1, 1]]),
  cone('shaft_rim', R_BOTTOM, R_TOP, P, -2, [[0, 1], [1, 1]], 'rays_a'),
  cone('shaft_mid', 0.6, 0.26, P, -2, [[0, 1], [1, 1]], 'rays_b'),
  cone('shaft_core', 0.36, 0.14, P, -1, [[0, 1], [1, 1]], 'rays_a'),
  carrier('light', [0, -1, 0], ['pool', 'shaft_rim', 'shaft_mid', 'shaft_core'], 0, [{ time: 0, count: 1 }]),
];

/** A mote: pops in, holds, shrinks away. */
const MOTE: Curve = [[0, 0.5], [0.06, 1.3], [0.12, 1], [0.9, 1], [0.96, 0.6], [1, 0]];
const MOTE_LIFE: [number, number] = [2.0, 2.5];
const mote: Emitter = {
  id: 'mote', sub: true, anchor: 'source', loop: false, maxParticles: 48,
  lifetime: MOTE_LIFE, speed: [0, 0.04], size: [0.065, 0.1], rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0.05, -0.06, 0],
  noise: { strength: 0.1, frequency: 0.9, scrollSpeed: 0.3, octaves: 1 },
  colorOverLifetime: [], sizeOverLifetime: MOTE,
  render: { mode: 'billboard', texture: ORB, blend: 'alpha', intensity: 1, material: 'mote', order: 1 },
};
/** A bright mote: larger, rarer, with a warm-white core (the focal points). */
const moteHi: Emitter = {
  ...mote, id: 'mote_hi', maxParticles: 16, size: [0.15, 0.18], speed: [0, 0.03],
  render: { ...mote.render, material: 'mote_hi', order: 2 },
};
/** The tail of a curve from life fraction `f` on, re-timed to 0..1 (an aged mote's size curve). */
function tailCurve(c: Curve, f: number): Curve {
  const at = (x: number) => {
    for (let i = 1; i < c.length; i++) {
      const [t0, v0] = c[i - 1]!;
      const [t1, v1] = c[i]!;
      if (x <= t1) return t1 === t0 ? v1 : v0 + ((v1 - v0) * (x - t0)) / (t1 - t0);
    }
    return c[c.length - 1]![1];
  };
  return [[0, at(f)], ...c.filter(([t]) => t > f).map(([t, v]): [number, number] => [(t - f) / (1 - f), v])];
}
/** Aged motes for frame 1: a steady spot holds motes of every age; these start at ages `PRE_AGES` (s). */
const PRE_AGES = [0.45, 1.25, 1.95];
const moteLife = (MOTE_LIFE[0] + MOTE_LIFE[1]) / 2;
const aged = (src: Emitter, ages: number[]): Emitter[] => ages.map((age, k) => ({
  ...src, id: `${src.id}_pre${k}`, maxParticles: 8,
  lifetime: [MOTE_LIFE[0] - age, MOTE_LIFE[1] - age],
  shape: { type: 'sphere', radius: 0.3 + 0.06 * age },
  sizeOverLifetime: tailCurve(MOTE, age / moteLife),
}));
const moteAged = aged(mote, PRE_AGES);
/** Bright motes are rarer (one spot in two), so a spot holds fewer of them; one aged copy per spot at t = 0. */
const moteHiAged = aged(moteHi, [1.1]);

/** A glint: a mote catches the light; a four-point star pops and shrinks, dark star behind the light one. */
const glint = (id: string, size: number, order: number): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 6,
  lifetime: 0.4, speed: 0, size, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', rotation: [0, 0],
  colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.12, 1.3], [0.3, 1], [0.85, 0.7], [1, 0]],
  render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order },
});

/** Spots along the shaft (height above the ground), where the motes are fired. */
const SPOTS = [0.45, 1.0, 1.55, 2.1, 2.55];
const GLINT_AT = [[0.3], [2.4], [3.6]];
const GLINTS: Vec3[] = [onAxis(0.8, 0.12), onAxis(1.8, -0.1), onAxis(2.4, 0.08)];

const emitters: Emitter[] = [
  ...shaft,
  mote,
  ...moteAged,
  moteHi,
  ...moteHiAged,
  glint('glint_back', 0.36, 3),
  glint('glint', 0.26, 4),
  // Motes: a steady stream at each spot, plus the aged motes of the steady state at t = 0.
  ...SPOTS.flatMap((h, i) => [
    carrier(`dust${i}`, onAxis(h), ['mote'], 1.25, []),
    { ...carrier(`dust${i}_pre`, onAxis(h), moteAged.map((e) => e.id), 0, [{ time: 0, count: 1 }]), loop: false },
  ]),
  // Bright motes: a slower stream at every other spot, a little off the axis.
  ...SPOTS.filter((_, i) => i % 2 === 0).flatMap((h, i) => [
    carrier(`glow${i}`, onAxis(h + 0.2, 0.06 * (i - 1)), ['mote_hi'], 0.5, []),
    { ...carrier(`glow${i}_pre`, onAxis(h + 0.2, 0.06 * (i - 1)), moteHiAged.map((e) => e.id), 0, [{ time: 0, count: 1 }]), loop: false },
  ]),
  // Glints: two per spot per period, at staggered times (never two at once).
  ...GLINTS.map((p, i) => carrier(`spark${i}`, p, ['glint_back', 'glint'], 0, GLINT_AT[i]!.map((time) => ({ time, count: 1 })))),
];

const MOTE_GRAD = bandsAt([[0, '#ffffff', 1]]);
const gradients: Record<string, Gradient> = {
  mote: MOTE_GRAD,
  ...Object.fromEntries([...moteAged, moteHi, ...moteHiAged].map((e) => [e.id, MOTE_GRAD])),
  glint_back: bandsAt([[0, N[1], 1]]),
  glint: bandsAt([[0, '#ffffff', 1]]),
  // Added warm light at a few per cent: the bands sum toward the middle (outer, outer + mid, all three).
  shaft_rim: bandsAt([[0, LIGHT, 0.0058]]),
  shaft_mid: bandsAt([[0, LIGHT, 0.0058]]),
  shaft_core: bandsAt([[0, LIGHT, 0.0072]]),
  pool: bandsAt([[0, LIGHT, 0.008]]),
};
const grads: Record<string, Gradient> = Object.fromEntries(emitters.map((e) => [e.id, gradients[e.id] ?? hidden]));

export default defineEffect({
  id: 'environment_loop/dust_motes',
  style: 'toon',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: grads } },
  materials: {
    // The orb's value cut into hard bands: dark grey rim, pale amber body, cream core.
    mote: { nodes: [{ node: 'ramp', input: 'luma', gradient: bandsAt([[0, N[1], 1], [0.2, MOTE_FILL, 1]]) }] },
    mote_hi: { nodes: [{ node: 'ramp', input: 'luma', gradient: bandsAt([[0, N[1], 1], [0.13, MOTE_FILL, 1], [0.5, MOTE_CORE, 1]]) }] },
    // The shaft's rays sway: a slow warp of the stripe texture that scrolls a whole tile per period (seamless).
    rays_a: { nodes: [{ node: 'distortion', strength: 0.06, scale: 0.5, scroll: [1 / P, 0] }] },
    rays_b: { nodes: [{ node: 'distortion', strength: 0.06, scale: 0.5, scroll: [-1 / P, 0] }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: grads[e.id]! })),
});
