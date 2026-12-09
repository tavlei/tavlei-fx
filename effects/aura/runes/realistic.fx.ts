// aura/runes, realistic (defensive; a seamless loop): three runes burned into the air circle the body at chest height,
// once per loop, at uneven spacing and heights, bobbing a little as they go. A rune is three layers: a dark, warped
// scorch of its stroke (alpha, reads on a light ground too), a thinner line of light along it whose brightness is
// mottled and flickering (scrolling noise on the element ramp: dark gaps, an orange/cyan body, a few near-white hot
// spots) and a soft warped bleed of light around it. Orbit: seen from the rig an orbit is a run of chords; each chord
// is one particle carried to its start and drifting to its end, handed to the next at the same spot. Once per orbit
// each rune surges (brighter line and bleed). Secondaries, motivated by the runes: fire sheds embers that rise on the
// heat, a few hot drips falling under gravity, thin soot wisps (smoke_column_a/b on a dark soot ramp) and a faint heat
// haze; ice sheds frost glints that sift down and a cold vapour that sinks off the runes. A faint, warped glow of the
// runes' light lies on the ground under the unit and a soft light breathes. Every layer loops (bursts repeat each
// period), so the loop has no seam; one-shot prewarm copies fill the first frame. Numbers are art, tuned by eye on the
// renders; none is a target.
import { carry, STEP, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type El = 'fire' | 'ice';
const g = (...keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const white = (...keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const hidden: Gradient = g([0, '#000000', 0], [1, '#000000', 0]);

/** Loop period (s): one full orbit. */
const P = 4.8;
/** Chords per orbit and their time. */
const N = 12;
const T = P / N;
/** Hidden carrier life. */
const CARRY = 0.05;
/** Orbit: centre height above the source (the waist), radius. */
const CHEST = 0.26;
const R = 0.5;

const COL_A = { file: 'textures/procedural/smoke_column_a.png' } as const;
const COL_B = { file: 'textures/procedural/smoke_column_b.png' } as const;
/** Column brightness -> soot greys (the meteor's SOOT): never pale. */
const SOOT: Gradient = g([0, '#2a2522', 1], [0.45, '#4a423e', 1], [1, '#847a74', 1]);

/** Deterministic random (mulberry32). */
let s = 0x2f6b9d1;
const rnd = () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Runes: texture, start angle (deg), height offset, bob phase, fixed lean (deg), size, the chord of its surge. */
type Rune = { name: string; at: number; dy: number; bob: number; lean: number; size: number; surge: number };
const RUNES: Rune[] = [
  { name: 'dagaz', at: 10, dy: 0.02, bob: 0.3, lean: -6, size: 0.3, surge: 2 },
  { name: 'othala', at: 128, dy: 0.09, bob: 2.1, lean: 5, size: 0.32, surge: 7 },
  { name: 'thurs', at: 236, dy: -0.06, bob: 4.0, lean: 9, size: 0.29, surge: 10 },
];
/** Where rune `r` is at the start of chord `j` (j = N is j = 0 again). */
const pos = (r: Rune, j: number): Vec3 => {
  const a = ((r.at + (360 * j) / N) * Math.PI) / 180;
  return [R * Math.cos(a), CHEST + r.dy + 0.035 * Math.sin(2 * a + r.bob), R * Math.sin(a)];
};
const sub3 = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

/** Per-element looks of the shared layers, keyed by emitter id (absent = the emitter's own gradient in both). */
const LOOK: Record<El, Record<string, Gradient>> = { fire: {}, ice: {} };
const per = (id: string, fire: Gradient, ice: Gradient) => {
  LOOK.fire[id] = fire;
  LOOK.ice[id] = ice;
};
const onlyIn = (el: El, id: string, gr: Gradient) => per(id, el === 'fire' ? gr : hidden, el === 'ice' ? gr : hidden);

/** Scorch (stroke body), bleed colours: muted (defensive). */
const BODY = { fire: '#47160a', ice: '#123552' };
const BLEED = { fire: '#b4542a', ice: '#3f86b0' };

const subBase = {
  sub: true as const, anchor: 'source' as const, loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], speed: 0,
  shape: { type: 'point' as const }, space: 'world' as const,
};

const emitters: Emitter[] = [];
const carriers: Emitter[] = [];
const runeLayers: Emitter[][] = [[], [], []]; // bleed, body, core

RUNES.forEach((r, k) => {
  // Flicker of the line along the orbit: a value at each chord boundary (the last = the first), random keys between.
  const edge = Array.from({ length: N }, () => lerp(0.62, 0.9, rnd()));
  edge.push(edge[0]!);
  for (let j = 0; j < N; j++) {
    const id = `r${k}_${j}`;
    const a = pos(r, j);
    const b = pos(r, j + 1);
    const vel = carry(sub3(b, a), T);
    const surge = j === r.surge ? 1 : 0;
    const e0 = edge[j]!;
    const e1 = edge[j + 1]!;
    const m1 = surge ? 1 : lerp(0.5, 0.95, rnd());
    const m2 = surge ? 0.98 : lerp(0.5, 0.95, rnd());
    const line = white([0, e0], [0.3, m1], [0.62, m2], [1, e1]);
    const base = { ...subBase, maxParticles: 2, lifetime: T + STEP, velocity: vel, rotation: r.lean };
    const bleedA = (x: number) => 0.13 * x + 0.06 * surge * (x > 0.9 ? 1 : 0);
    const bleed = (c: string) => g([0, c, bleedA(e0)], [0.3, c, bleedA(m1)], [0.62, c, bleedA(m2)], [1, c, bleedA(e1)]);
    runeLayers[0]!.push({
      ...base, id: `${id}_bleed`, size: r.size * 2.1, rotation: [0, 360], colorOverLifetime: hidden,
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, material: 'bleed', order: 0 },
    });
    per(`${id}_bleed`, bleed(BLEED.fire), bleed(BLEED.ice));
    const bodyA = (x: number) => 0.62 + 0.14 * x;
    const body = (c: string) => g([0, c, bodyA(e0)], [0.3, c, bodyA(m1)], [0.62, c, bodyA(m2)], [1, c, bodyA(e1)]);
    runeLayers[1]!.push({
      ...base, id: `${id}_body`, size: r.size, colorOverLifetime: hidden,
      render: { mode: 'billboard', texture: { file: `textures/toon/rune_${r.name}_body.png` }, blend: 'alpha', intensity: 1, material: 'scorch', order: 1 },
    });
    per(`${id}_body`, body(BODY.fire), body(BODY.ice));
    runeLayers[2]!.push({
      ...base, id: `${id}_core`, size: r.size, colorOverLifetime: line,
      render: { mode: 'billboard', texture: { file: `textures/toon/rune_${r.name}_core.png` }, blend: 'additive', intensity: 2, material: 'burn', order: 2 },
    });
    // What the rune sheds on this chord: embers / glints every chord, soot / vapour and drips on some.
    const subs = [`${id}_bleed`, `${id}_body`, `${id}_core`, 'ember', 'glint'];
    if ((j + k) % 4 === 0) subs.push(((j + k) / 4) % 2 ? 'soot_a' : 'soot_b');
    if ((j + k) % 3 === 1) subs.push('vapour');
    if ((j + 2 * k) % 4 === 1) subs.push('drip', 'flake');
    carriers.push({
      id: `${id}_c`, phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, rate: 0, bursts: [{ time: +(j * T).toFixed(4), count: 1 }],
      lifetime: CARRY, speed: 0, size: 0.01, shape: { type: 'point' }, space: 'world', velocity: carry(a, CARRY),
      colorOverLifetime: hidden, subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
    });
  }
});

// ---- shed by the runes ----
const EMBER: Gradient = g(
  [0, '#ffe2a8', 0], [0.06, '#ffd890', 1], [0.2, '#e8883a', 1], [0.55, '#a8401a', 0.95], [0.85, '#5a1e0c', 0.7], [1, '#3a140a', 0],
);
const ember: Emitter = {
  // Fire: embers lifted off the burning strokes, wandering up on the heat and winking out.
  ...subBase, id: 'ember', maxParticles: 24, lifetime: [0.9, 1.5], speed: [0.05, 0.18], size: [0.04, 0.058],
  shape: { type: 'sphere', radius: 0.07 }, velocity: [0.04, 0.32, 0], gravity: -0.08,
  noise: { strength: 0.45, frequency: 1.5, scrollSpeed: 0.6, octaves: 2 }, colorOverLifetime: hidden,
  sizeOverLifetime: [[0, 0.7], [0.15, 1], [0.8, 0.85], [1, 0.3]],
  render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'alpha', intensity: 1.2, order: 3 },
};
onlyIn('fire', 'ember', EMBER);
const drip: Emitter = {
  // Fire: now and then a hot drop of the stroke falls away under gravity, cooling to a dark speck.
  ...ember, id: 'drip', maxParticles: 8, lifetime: [0.55, 0.75], speed: [0.1, 0.3], size: [0.028, 0.036], velocity: [0, 0.15, 0],
  gravity: 2.6, noise: undefined, sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0.4]],
  render: { ...ember.render, stretch: 0.07 },
};
onlyIn('fire', 'drip', g([0, '#fff0c8', 1], [0.15, '#f0a04a', 1], [0.5, '#b04a1c', 1], [0.85, '#4a1a0c', 0.8], [1, '#2a120a', 0]));
const glint: Emitter = {
  // Ice: frost glints shaken off the runes, sifting down slowly and twinkling out (pale point, blue body: reads on
  // light ground too).
  ...ember, id: 'glint', maxParticles: 24, lifetime: [1.0, 1.5], speed: [0.04, 0.12], size: [0.045, 0.06], velocity: [0, -0.12, 0],
  gravity: 0.05, noise: { strength: 0.25, frequency: 1.2, scrollSpeed: 0.4, octaves: 2 },
  sizeOverLifetime: [[0, 0.6], [0.12, 1.1], [0.3, 0.8], [0.55, 1], [1, 0.3]],
  render: { ...ember.render, stretch: 0.05, intensity: 1.4 },
};
onlyIn('ice', 'glint', g([0, '#f2fcff', 0], [0.08, '#f2fcff', 1], [0.3, '#b5ebf7', 0.95], [0.65, '#5a9cc4', 0.85], [1, '#2a6f9c', 0]));
const flake: Emitter = {
  // Ice: a heavier frost flake now and then, dropping off and tumbling down.
  ...glint, id: 'flake', maxParticles: 8, lifetime: [0.8, 1.1], speed: [0.05, 0.15], size: [0.03, 0.04], velocity: [0, -0.2, 0],
  gravity: 1.2, noise: { strength: 0.15, frequency: 1, scrollSpeed: 0.3, octaves: 1 },
};
onlyIn('ice', 'flake', g([0, '#e8f8ff', 1], [0.4, '#9fd4ec', 1], [0.8, '#3f7ea8', 0.8], [1, '#2a5f84', 0]));
const sootBase: Emitter = {
  // Fire: thin soot wisps off the burning strokes (the pre-lit column clip on dark soot greys), climbing, swelling and
  // leaning downwind for a few seconds, faint (defensive).
  ...subBase, id: 'soot_a', maxParticles: 10, lifetime: [2.5, 3.0], speed: [0.02, 0.06], size: [0.62, 0.78], rotation: [-8, 8],
  shape: { type: 'sphere', radius: 0.05 }, velocity: [0.09, 0.3, 0], noise: { strength: 0.08, frequency: 0.6, scrollSpeed: 0.25, octaves: 1 },
  colorOverLifetime: hidden, sizeOverLifetime: [[0, 0.8], [0.5, 1.05], [1, 1.3]],
  // From frame 14 on: the clip's first frames are a small round ball.
  textureSheet: { cols: 8, rows: 8, frames: 52, mode: 'lifetime', cycles: 0.72, startFrame: [13, 16] },
  render: { mode: 'billboard', texture: COL_A, blend: 'alpha', intensity: 1, material: 'soot', order: -1 },
};
const SOOT_LOOK = white([0, 0], [0.25, 0.19], [0.55, 0.14], [1, 0]);
const sootB: Emitter = { ...sootBase, id: 'soot_b', render: { ...sootBase.render, texture: COL_B } };
onlyIn('fire', 'soot_a', SOOT_LOOK);
onlyIn('fire', 'soot_b', SOOT_LOOK);
const vapour: Emitter = {
  // Ice: cold vapour rolling off the runes and sinking slowly, spreading and thinning (blue-grey, never white).
  ...subBase, id: 'vapour', maxParticles: 16, lifetime: [2.6, 3.2], speed: [0.02, 0.06], size: [0.5, 0.65], rotation: [0, 360],
  shape: { type: 'sphere', radius: 0.05 }, velocity: [0.04, -0.13, 0], noise: { strength: 0.06, frequency: 0.6, scrollSpeed: 0.25, octaves: 2 },
  colorOverLifetime: hidden, sizeOverLifetime: [[0, 0.7], [0.5, 1.3], [1, 1.9]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'mist', order: -1 },
};
const VAPOUR = g([0, '#8fb4cc', 0], [0.25, '#6690b0', 0.2], [0.6, '#5682a4', 0.13], [1, '#52809f', 0]);
onlyIn('ice', 'vapour', VAPOUR);

// ---- prewarm: what the runes shed before frame 1 ----
/** A hidden carrier that flies to `at` (spread `r`) at t = 0 and drops `count` particles of `sub` there. */
const preSeed = (id: string, at: Vec3, r: number, count: number, sub: string): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: false, maxParticles: count, rate: 0, bursts: [{ time: 0, count }], lifetime: CARRY,
  speed: 0, size: 0.01, shape: { type: 'sphere', radius: r }, space: 'world', velocity: carry(at, CARRY), colorOverLifetime: hidden,
  subEmitters: [{ trigger: 'death', emitter: sub }], render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
});
const sootPre: Emitter = {
  ...sootBase, id: 'soot_pre', maxParticles: 6, lifetime: [1.0, 1.6], size: [0.6, 0.8], sizeOverLifetime: [[0, 1], [1, 1.3]],
  textureSheet: { cols: 8, rows: 8, frames: 52, mode: 'lifetime', cycles: 0.6, startFrame: [18, 28] },
};
onlyIn('fire', 'soot_pre', white([0, 0.15], [0.5, 0.11], [1, 0]));
const vapourPre: Emitter = { ...vapour, id: 'vapour_pre', maxParticles: 8, lifetime: [1.0, 1.8], size: [0.7, 0.9], sizeOverLifetime: [[0, 1], [1, 1.4]] };
onlyIn('ice', 'vapour_pre', g([0, '#6690b0', 0.16], [0.5, '#5682a4', 0.12], [1, '#52809f', 0]));
const emberPre: Emitter = { ...ember, id: 'ember_pre', maxParticles: 8, lifetime: [0.3, 1.0] };
onlyIn('fire', 'ember_pre', g([0, '#e8883a', 1], [0.5, '#a8401a', 0.95], [0.85, '#5a1e0c', 0.7], [1, '#3a140a', 0]));
const glintPre: Emitter = { ...glint, id: 'glint_pre', maxParticles: 8, lifetime: [0.3, 1.0] };
onlyIn('ice', 'glint_pre', g([0, '#b5ebf7', 0.95], [0.5, '#5a9cc4', 0.85], [1, '#2a6f9c', 0]));

// ---- ground light and haze ----
const GROUND: Vec3 = [0, -0.97, 0];
/** The runes' light on the ground: two warped patches breathing out of step; same value at both ends of a copy. */
const pool = (id: string, size: number, rot: number): Emitter => ({
  ...subBase, id, maxParticles: 2, lifetime: P + STEP, size, rotation: rot, colorOverLifetime: hidden,
  render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1, material: 'pool', order: -2 },
});
const POOL_A: [number, number][] = [[0, 0.07], [0.2, 0.1], [0.45, 0.06], [0.7, 0.09], [1, 0.07]];
const POOL_B: [number, number][] = [[0, 0.06], [0.3, 0.04], [0.55, 0.08], [0.8, 0.045], [1, 0.06]];
const poolA = pool('pool_a', 1.5, 20);
const poolB = pool('pool_b', 1.1, 140);
for (const [p, keys] of [[poolA, POOL_A], [poolB, POOL_B]] as const) {
  per(p.id, keys.map(([t, a]) => ({ t, color: '#a8461e', a })), keys.map(([t, a]) => ({ t, color: '#2e78a8', a })));
}
/** The mark the runes leave on the ground under the unit (under their light): a faint, warped scorch (fire) or frost
 * (ice) patch, steady; it also keeps the ground light readable on a light ground. */
const mark: Emitter = {
  ...subBase, id: 'mark', maxParticles: 2, lifetime: P + STEP, size: 1.3, rotation: 75, colorOverLifetime: hidden,
  render: { mode: 'horizontal', texture: { file: 'textures/procedural/zone_surface_coat.png' }, blend: 'alpha', intensity: 1, order: -3 },
};
per('mark', g([0, '#2c1a12', 0.5], [1, '#2c1a12', 0.5]), g([0, '#2a5878', 0.52], [1, '#2a5878', 0.52]));
const poolSeed: Emitter = {
  ...preSeed('pool_seed', GROUND, 0, 1, 'pool_a'), loop: true,
  subEmitters: ['mark', 'pool_a', 'pool_b'].map((emitter) => ({ trigger: 'death' as const, emitter })),
};
const haze: Emitter = {
  // Fire: one faint heat shimmer rising through the orbit.
  id: 'haze', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4, rate: 1.2, bursts: [{ time: 0, count: 1 }], lifetime: 1.8,
  speed: 0, size: 1.0, shape: { type: 'point' }, space: 'local', velocity: [0, 0.35, 0], colorOverLifetime: hidden,
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: 4 },
};
onlyIn('fire', 'haze', white([0, 0], [0.3, 0.7], [0.7, 0.6], [1, 0]));

const PRE_AT: Vec3 = [0, CHEST + 0.25, 0];
emitters.push(
  poolSeed, mark, poolA, poolB,
  preSeed('soot_pre_seed', [0.05, CHEST + 0.5, 0], 0.35, 3, 'soot_pre'), sootPre,
  preSeed('vapour_pre_seed', [0, CHEST - 0.3, 0], 0.4, 3, 'vapour_pre'), vapourPre,
  ...carriers,
  sootBase, sootB, vapour,
  ...runeLayers[0]!, ...runeLayers[1]!, ...runeLayers[2]!,
  preSeed('ember_pre_seed', PRE_AT, 0.45, 6, 'ember_pre'), emberPre,
  preSeed('glint_pre_seed', [0, CHEST - 0.2, 0], 0.45, 6, 'glint_pre'), glintPre,
  ember, drip, glint, flake,
  haze,
);

const gradientsFor = (el: El): Record<string, Gradient> =>
  Object.fromEntries(emitters.map((e) => [e.id, LOOK[el][e.id] ?? e.colorOverLifetime]));
const ELEMENTS = { fire: gradientsFor('fire'), ice: gradientsFor('ice') };

/** Light: a soft breath, same value at both ends; it lifts with each rune's surge. */
const breath: [number, number][] = [[0, 0.32]];
for (const r of [...RUNES].sort((a, b) => a.surge - b.surge)) {
  const t = (r.surge + 0.45) / N;
  breath.push([t - 0.06, 0.3], [t, 0.42], [t + 0.07, 0.3]);
}
breath.push([1, 0.32]);

export default defineEffect({
  id: 'aura/runes',
  style: 'realistic',
  taxonomy: { role: 'aura', attach: ['unit'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  rigView: 'elevated',
  defaultElement: 'fire',
  elements: { fire: { gradients: ELEMENTS.fire }, ice: { gradients: ELEMENTS.ice } },
  materials: {
    // The line of light: warped stroke, its brightness mottled by scrolling noise on the element ramp (dark gaps,
    // body, a few near-white hot spots), so it reads as burning light, not a clean vector line.
    burn: { nodes: [
      { node: 'distortion', strength: 0.035, scale: 1.6, scroll: [0.05, 0.12] },
      { node: 'noise', scale: 0.55, scroll: [0.04, 0.22], octaves: 2, seed: 7 },
      { node: 'ramp', input: 'mask', gradient: 'element' },
      { node: 'soft', distance: 0.15 },
    ] },
    // The scorch under it: the same stroke, wider and warped.
    scorch: { nodes: [{ node: 'distortion', strength: 0.05, scale: 1.3, scroll: [0.03, 0.08] }, { node: 'soft', distance: 0.15 }] },
    // Bleed: the light spilling round the rune, ragged.
    bleed: { nodes: [
      { node: 'distortion', strength: 0.25, scale: 1.0, scroll: [0.02, 0.1] },
      { node: 'soft', distance: 0.25 },
    ] },
    pool: { nodes: [{ node: 'distortion', strength: 0.3, scale: 0.9, scroll: [0.02, 0.03] }] },
    soot: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.3 }] },
    mist: { nodes: [{ node: 'distortion', strength: 0.22, scale: 0.8, scroll: [0.04, 0.06] }, { node: 'soft', distance: 0.3 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.3 }, { node: 'refraction', strength: 0.006, scale: 3, scroll: [0, 0.5], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.fire[e.id]! })),
  lights: [{ id: 'breath', anchor: 'source', phase: 'loop', color: 'element', intensity: breath, range: 1.6 }],
});
