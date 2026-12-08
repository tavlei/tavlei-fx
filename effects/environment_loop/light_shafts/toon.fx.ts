// environment_loop/light_shafts, toon (neutral; idle): soft rays through a gap in a wall, one seamless loop. Three
// separate slanted rays (a fat one in the middle, a thinner one each side, different lengths) stand on the ground, each
// an open cone of faint warm additive light cut into soft vertical streaks by a stepped stripe texture that a slow
// warp sways; the rays only ever lighten the scene, never draw a dark shape. They breathe a little in width, out of
// step, and each lands on a faint warm patch of the ground; a thin clean ring of light swells out from the middle patch
// once a period. Dust is a few small motes (grey rim, pale amber body, a cream core on the larger) that pop in,
// drift slowly down the rays and shrink away, and now and then one catches the light as a four-point glint. Motes and
// glints are fired by unseen carriers at fixed spots, with aged motes at t = 0 so frame 1 is already the steady state.
// Numbers are art, tuned by eye on the factory renders; none is a target.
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
/** Shaft bands (outer edge, body, bright stripe) and the ring, warm and below the motes in value. */
const EDGE = '#e0b070';
const BODY = '#f8d9a0';
const STRIPE = '#fff0cf';
const RING = '#d9a458';

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Loop period (s). */
const P = 4;

const STRIPES = { file: 'textures/toon/stripes.png' } as const;
const ORB = { file: 'textures/toon/orb.png' } as const;

/** The shaft leans this many degrees from vertical, its top to the upper left (light from a high window). */
const LEAN = 22;
const rad = (LEAN * Math.PI) / 180;
/** A point of the upright shaft (x across, h up from its base on the ground), leaned, relative to the source (1 m up). */
const lean = (x: number, h: number): Vec3 => [0.5 + x * Math.cos(rad) - h * Math.sin(rad), x * Math.sin(rad) + h * Math.cos(rad) - 1, 0];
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

/** A ray: an open cone standing on the ground, narrow at the top, tilted by LEAN; only its near side draws. */
const cone = (id: string, bottom: number, top: number, height: number, curve: Emitter['sizeOverLifetime'], material: string, order: number): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 2,
  lifetime: P, speed: 0, size: 1, rate: 0, bursts: [{ time: 0, count: 1 }],
  rotation3d: [[0, 0], [0, 0], [LEAN, LEAN]],
  shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: curve,
  render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: bottom, radiusTop: top, height, segments: 24 }, texture: STRIPES, blend: 'alpha', intensity: 1, order, material },
});
/** The patch of light a ray lays on the ground: a flat disc, faint. */
const patch = (id: string, size: number): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: 2,
  lifetime: P, speed: 0, size, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 1]],
  render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: -3 },
});
/** A thin ring of light swelling out over the middle patch. */
const ring: Emitter = {
  id: 'ring', sub: true, anchor: 'source', loop: false, maxParticles: 2,
  lifetime: 2.6, speed: 0, size: 1.5, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.5, 0.75], [1, 1]],
  render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -2, material: 'ring' },
};
/** Rays: [across offset, bottom radius, top radius, height, material]. Each lands on its own patch. */
const RAYS = [
  { id: 'ray_l', x: -0.62, rb: 0.17, rt: 0.08, h: 2.3, mat: 'rays_b' },
  { id: 'ray_m', x: 0, rb: 0.3, rt: 0.13, h: 2.9, mat: 'rays_a' },
  { id: 'ray_r', x: 0.55, rb: 0.14, rt: 0.06, h: 2.0, mat: 'rays_b' },
];
/** Out-of-step breathing in width (same value at both ends: no seam). */
const breathe = (k: number): Curve => [[0, 1], [0.25, 1 + 0.07 * k], [0.5, 1], [0.75, 1 - 0.07 * k], [1, 1]];
const shaft: Emitter[] = [
  ...RAYS.flatMap((r, i) => [
    cone(r.id, r.rb, r.rt, r.h, breathe(i === 1 ? 1 : -1), r.mat, -2 + (i === 1 ? 1 : 0)),
    patch(`${r.id}_patch`, i === 1 ? 1.1 : 0.7),
    carrier(`${r.id}_at`, lean(r.x, 0).map((v, k) => (k === 1 ? v + 0 : v)) as Vec3, [r.id, `${r.id}_patch`], 0, [{ time: 0, count: 1 }]),
  ]),
  ring,
  carrier('ring_at', lean(0, 0), ['ring'], 0, [{ time: 0.6, count: 1 }]),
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
const SPOTS = [0.5, 1.1, 1.7, 2.3];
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
    carrier(`dust${i}`, onAxis(h), ['mote'], 0.9, []),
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

const RAY_BANDS = bandsAt([[0, EDGE, 0.16], [0.35, BODY, 0.18], [0.7, STRIPE, 0.4]]);
const MOTE_GRAD = bandsAt([[0, '#ffffff', 1]]);
const gradients: Record<string, Gradient> = {
  mote: MOTE_GRAD,
  ...Object.fromEntries([...moteAged, moteHi, ...moteHiAged].map((e) => [e.id, MOTE_GRAD])),
  glint_back: bandsAt([[0, N[1], 1]]),
  glint: bandsAt([[0, '#ffffff', 1]]),
  // Added warm light at a few per cent: the rays and their patches only lighten.
  ray_l: bandsAt([[0, '#ffffff', 0.45]]),
  ray_m: bandsAt([[0, '#ffffff', 0.55]]),
  ray_r: bandsAt([[0, '#ffffff', 0.45]]),
  ray_l_patch: bandsAt([[0, BODY, 0.14]]),
  ray_m_patch: bandsAt([[0, BODY, 0.18]]),
  ray_r_patch: bandsAt([[0, BODY, 0.14]]),
  ring: [{ t: 0, color: RING, a: 0 }, { t: 0.3, color: RING, a: 0.3 }, { t: 0.6, color: RING, a: 0.22 }, { t: 1, color: RING, a: 0 }],
};
const grads: Record<string, Gradient> = Object.fromEntries(emitters.map((e) => [e.id, gradients[e.id] ?? hidden]));

export default defineEffect({
  id: 'environment_loop/light_shafts',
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
    // The ring is one flat warm band (the texture's dark outline is flattened).
    ring: { nodes: [{ node: 'ramp', input: 'luma', gradient: bandsAt([[0, RING, 1]]) }] },
    // The shaft's rays sway: a slow warp of the stripe texture that scrolls a whole tile per period (seamless).
    rays_a: { nodes: [{ node: 'distortion', strength: 0.06, scale: 0.5, scroll: [1 / P, 0] }, { node: 'ramp', input: 'luma', gradient: RAY_BANDS }] },
    rays_b: { nodes: [{ node: 'distortion', strength: 0.06, scale: 0.5, scroll: [-1 / P, 0] }, { node: 'ramp', input: 'luma', gradient: RAY_BANDS }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: grads[e.id]! })),
});
