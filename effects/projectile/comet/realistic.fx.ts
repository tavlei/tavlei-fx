// projectile/comet, realistic (damage; fire and ice): a comet flung from `from` on a shallow arc onto `to`.
// Anticipation: a hot kindling at the source, a few ragged flame tongues and a faint bloom. Travel: a large head (a
// white-hot stretched core inside a dense knot of ragged flame puffs, the brightest thing in frame) with a long tail
// that tapers behind it: a ribbon cooling from white-yellow through orange and deep red to soot (fire) or from white
// through pale cyan to steel blue (ice), broken up by lagging flame licks so it never reads as a straight streak; hot
// flecks peel off it and fall; a heat-haze quad rides the head; a long smoke (fire: warm soot; ice: cold slate
// vapour) trail of the pre-lit plume atlas (textures/procedural/smoke_plume.png) is left hanging on the arc, swelling,
// drifting and thinning for about two seconds. Impact: a two-frame white core, then a turbulent burst
// (textures/procedural/fireball_burst.png kept white, its brightness mapped to a blackbody ramp for fire or a cold
// vapour ramp for ice) in uneven lobes, sparks in three uneven jets, dark lit chips (fire) or ice shards (ice) that arc
// under gravity, bounce once and shrink away, embers riding up (fire) or frost motes sifting down (ice), a smoke column
// that outlives the burst, and a scorch (fire) or frost mark (ice) on the ground. Each element switches on its own
// layers; the others stay at zero alpha. No rings, no discs as flashes. Numbers are art, tuned by eye on the factory
// renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<'fire' | 'ice', Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const only = (on: boolean, gr: Gradient): Gradient => (on ? gr : gr.map((k) => ({ ...k, a: 0 })));
const w = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const BURST = { file: 'textures/procedural/fireball_burst.png' } as const;
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
/** Burst brightness -> blackbody: soot shell, deep red-brown, orange, pale yellow, white-hot core (shifted hot, so the
 * burst of a medium hit reads as fire, not as a dark smoke ball). */
const BLACKBODY: Gradient = [
  { t: 0, color: '#1c1816', a: 1 },
  { t: 0.1, color: '#33241e', a: 1 },
  { t: 0.2, color: '#6a2e18', a: 1 },
  { t: 0.33, color: '#b8541e', a: 1 },
  { t: 0.5, color: '#ec9a48', a: 1 },
  { t: 0.68, color: '#fcd696', a: 1 },
  { t: 0.85, color: '#fff6e4', a: 1 },
];
/** Burst brightness -> cold vapour: dark slate shell, steel blue body, pale ice and white at the dense core. */
const FROST: Gradient = [
  { t: 0, color: '#26384a', a: 1 },
  { t: 0.15, color: '#3c5872', a: 1 },
  { t: 0.3, color: '#5a86a6', a: 1 },
  { t: 0.5, color: '#8ebcd8', a: 1 },
  { t: 0.7, color: '#d0ecf8', a: 1 },
  { t: 0.88, color: '#f6fcff', a: 1 },
];
/** Plume brightness -> warm soot (fire) or cold slate vapour (ice); lit tops, shaded undersides, darker than the burst. */
const SOOT: Gradient = [
  { t: 0, color: '#2a2522', a: 1 },
  { t: 0.45, color: '#4a423e', a: 1 },
  { t: 1, color: '#706662', a: 1 },
];
const COLD_SMOKE: Gradient = [
  { t: 0, color: '#1e2a34', a: 1 },
  { t: 0.45, color: '#3a4c5c', a: 1 },
  { t: 1, color: '#6a8296', a: 1 },
];
/** Chip mesh: a small faceted pyramid, so each chip or shard turns a different face to the camera. */
const CHIP = { procedural: 'cone' as const, radiusBottom: 0.5, radiusTop: 0, height: 0.7, segments: 4 };

const LAUNCH = 0.18;
const HIT = 1.0;
const FLIGHT = HIT - LAUNCH;
const T_LINGER = 1.3;
const END = 3.4;
/** Tail ribbon length, in seconds of flight behind the head. */
const TAIL = 0.55;

const look = (p: Palette, el: 'fire' | 'ice'): Record<string, Gradient> => {
  const fire = el === 'fire';
  // Hot puffs: blackbody for fire; white to pale cyan to steel blue for ice (never brighter at the cool end).
  const flame = fire
    ? g([[0, p[4], 1], [0.2, p[3], 0.95], [0.5, p[2], 0.8], [0.8, '#7a3418', 0.45], [1, '#3a2a24', 0]])
    : g([[0, '#ffffff', 1], [0.2, p[3], 0.9], [0.5, '#7ec0de', 0.7], [0.8, '#3f6f90', 0.4], [1, '#2a3c4c', 0]]);
  const fade = (c: string, a: number) => g([[0, c, 0], [0.08, c, a], [FLIGHT / (FLIGHT + TAIL), c, a], [1, c, 0]]);
  return {
    // Anticipation.
    kindle: flame,
    // Flight. Smoke left on the arc (plume atlas, ramp-coloured; the gradient only fades it).
    // It fades in only once the hot tail has passed, so the smoke sits behind the fire, not over it.
    trail_smoke: only(fire, w([[0, 0], [0.16, 0], [0.32, 0.42], [0.65, 0.3], [1, 0]])),
    trail_vapour: only(!fire, w([[0, 0], [0.16, 0], [0.32, 0.42], [0.65, 0.3], [1, 0]])),
    haze: g([[0, '#ffffff', 1], [1, '#ffffff', 1]]),
    // The tail ribbon: its colour fades in, holds through the flight and peels off after the hit; the cooling along
    // its length comes from colorOverTrail (white at the head to dark at the tip), multiplied by this tint.
    tail: fade(fire ? '#ffb070' : '#9ad6f0', 0.9),
    tail_dark: fade(fire ? '#5a2214' : '#1e4a6a', 0.8),
    licks: flame,
    // The knot around the core is a cooler shell (orange to deep red / steel blue), so the head keeps a dark warm or
    // cold body on light ground while the additive core stays the white-hot heart.
    head_flame: fire
      ? g([[0, p[3], 1], [0.3, p[2], 0.95], [0.7, '#a3300e', 0.7], [1, '#5a2010', 0]])
      : g([[0, p[3], 1], [0.3, '#6ab8dc', 0.95], [0.7, '#2e6c94', 0.7], [1, '#1c3c54', 0]]),
    hit_flame: flame,
    shed: fire
      ? g([[0, p[4], 1], [0.2, p[3], 1], [0.6, p[2], 0.9], [1, '#6a2410', 0]])
      : g([[0, '#ffffff', 1], [0.25, p[3], 1], [0.7, '#5aa0c8', 0.85], [1, '#2e5a78', 0]]),
    head: g([[0, '#ffffff', 0], [0.05, '#ffffff', 1], [1, p[4], 1]]),
    // Impact.
    scorch: fire
      ? g([[0, '#1c1412', 0], [0.03, '#1c1412', 0.8], [0.8, '#1c1412', 0.65], [1, '#1c1412', 0]])
      : g([[0, '#5a88a8', 0], [0.03, '#5a88a8', 0.6], [0.8, '#6a96b4', 0.5], [1, '#6a96b4', 0]]),
    smoke: only(fire, w([[0, 0], [0.12, 0.75], [0.5, 0.6], [0.8, 0.25], [1, 0]])),
    vapour: only(!fire, w([[0, 0], [0.12, 0.75], [0.5, 0.6], [0.8, 0.25], [1, 0]])),
    fireball: only(fire, w([[0, 1], [0.35, 1], [0.6, 0.5], [1, 0]])),
    frostball: only(!fire, w([[0, 1], [0.3, 0.9], [0.5, 0.35], [0.8, 0]])),
    flash: g([[0, '#ffffff', 1], [0.4, p[4], 0.85], [1, p[3], 0]]),
    sparks: fire
      ? g([[0, p[4], 1], [0.15, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]])
      : g([[0, '#ffffff', 1], [0.15, p[3], 1], [0.6, '#5aa8d0', 0.9], [1, p[1], 0]]),
    // Fire: dark lit chips that glow at first. Ice: pale shards with blue depth.
    chips: fire
      ? g([[0, p[3], 1], [0.1, '#7a3a1c', 1], [0.3, '#3a2c26', 1], [0.85, '#2e2622', 1], [1, '#2e2622', 0]])
      : g([[0, '#ffffff', 1], [0.15, '#d8f2fc', 1], [0.5, '#8cc6e0', 1], [0.85, '#5a9ec4', 0.9], [1, '#5a9ec4', 0]]),
    embers: fire
      ? g([[0, p[4], 0], [0.1, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]])
      : g([[0, '#ffffff', 0], [0.1, '#ffffff', 0.95], [0.7, p[3], 0.8], [1, '#7ab8d8', 0]]),
  };
};

const withJets = (l: Record<string, Gradient>) => ({ ...l, sparks_b: l.sparks!, sparks_c: l.sparks! });
const ELEMENTS = { fire: withJets(look(RAMPS.fire, 'fire')), ice: withJets(look(RAMPS.ice, 'ice')) };

/** Re-spawned every step on the head, so it rides the flight (aimed: local +X is the flight). */
const ride = { phase: 'travel' as const, anchor: 'projectile' as const, aim: true, loop: true, rate: 90, bursts: [], maxParticles: 6, lifetime: 0.03, speed: 0, shape: { type: 'point' as const }, space: 'local' as const };
const one = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 2, bursts: [{ time, count: 1 }] });
const once = { loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' as const } };

/** One particle rides the head and draws a continuous ribbon `TAIL` seconds of flight long; after the hit it keeps
 * recording the stopped point and peels away from its tip. Width runs head (0) to tip (1). */
const ribbon = (id: string, size: number, width: [number, number][], blend: 'alpha' | 'additive', intensity: number, order?: number): Emitter => {
  const life = FLIGHT + TAIL;
  return {
    id, phase: 'travel', anchor: 'projectile', ...once, space: 'local', lifetime: life, size, colorOverLifetime: [],
    trail: { lifetime: TAIL / life, width, colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 0.3, color: '#d8d8d8', a: 0.85 }, { t: 0.7, color: '#6a6a6a', a: 0.4 }, { t: 1, color: '#3a3a3a', a: 0 }], minVertexDistance: 0 },
    render: { mode: 'billboard', texture: 'soft_circle', blend, intensity, ...(order === undefined ? {} : { order }) },
  };
};

/** Hot streaks thrown off the hit in one jet, arcing down and skipping on the ground. */
const jet = (id: string, count: number, v: Vec3, spread: [number, number], life: [number, number], size: [number, number]): Emitter => ({
  id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: count + 4, bursts: [{ time: 0, count }],
  lifetime: life, speed: spread, size, shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: v, gravity: 9.8,
  collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.3 }, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.5]],
  render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.25, order: 1 },
});
/** Smoke left hanging on the arc: few, large plume sprites that swell, drift up and shear, and thin out. */
const trailSmoke = (id: string, material: string): Emitter => ({
  id, phase: 'travel', anchor: 'projectile', loop: true, rate: 46, bursts: [], maxParticles: 100,
  lifetime: [1.7, 2.2], speed: [0.03, 0.1], size: [0.34, 0.48], rotation: [0, 360], shape: { type: 'sphere', radius: 0.05 },
  space: 'world', velocity: [0.12, 0.22, 0], noise: { strength: 0.08, frequency: 0.8, scrollSpeed: 0.3, octaves: 2 }, colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.35], [0.3, 0.9], [1, 1.8]], textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material, order: -1 },
});
/** The column: plume climbing out of the hit and outliving the burst by seconds. */
const column = (id: string, material: string): Emitter => ({
  id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
  bursts: [{ time: 0.08, count: 2 }, { time: 0.25, count: 2 }, { time: 0.45, count: 1 }],
  lifetime: [2.0, 2.4], speed: [0.08, 0.2], size: [0.9, 1.2], rotation: [-25, 25], shape: { type: 'sphere', radius: 0.2 },
  space: 'world', velocity: [0.15, 0.5, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.55], [0.4, 1], [1, 1.35]],
  textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material, order: -1 },
});
/** The burst: two uneven lobes and a third boiling up a beat later (generated atlas, every frame once). */
const lobes = (id: string, material: string): Emitter => ({
  id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4,
  bursts: [{ time: 0, count: 2 }, { time: 0.08, count: 1 }],
  lifetime: [0.9, 1.1], speed: [0.15, 0.4], size: [0.9, 1.25], rotation: [-20, 20], shape: { type: 'sphere', radius: 0.15 },
  space: 'world', velocity: [0.05, 0.45, 0], colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.6], [0.25, 1], [1, 1.15]], textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1, material, order: 2 },
});

const emitters: Emitter[] = [
  // ---- residue under everything ----
  {
    id: 'scorch', phase: 'impact', anchor: 'target', ...one(0.02), lifetime: END - HIT - 0.05, size: 1.3, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.05, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -2 },
  },
  trailSmoke('trail_smoke', 'plume'),
  trailSmoke('trail_vapour', 'cold_plume'),
  column('smoke', 'plume'),
  column('vapour', 'cold_plume'),
  {
    // Faint heat haze riding the head (screen-space shimmer, subtle).
    id: 'haze', ...ride, size: 0.6, velocity: [-1, 0, 0], colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: -1 },
  },
  // ---- anticipation ----
  {
    id: 'kindle', phase: 'anticipation', anchor: 'source', aim: true, loop: false, rate: 0, bursts: [{ time: 0.02, count: 7 }, { time: 0.09, count: 5 }], maxParticles: 14,
    lifetime: [0.14, 0.24], speed: [0.3, 0.9], size: [0.14, 0.22], rotation: [0, 360], shape: { type: 'sphere', radius: 0.06 },
    space: 'world', velocity: [0.2, 0.35, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.4, material: 'flame' },
  },
  // ---- flight: the tail, then the head on top ----
  // The tail: a dark cooling sheath (reads on light ground) under a hot inner ribbon, both tapering to nothing.
  ribbon('tail_dark', 0.44, [[0, 0.7], [0.1, 1], [0.5, 0.7], [1, 0.15]], 'alpha', 1),
  ribbon('tail', 0.34, [[0, 0.9], [0.08, 1], [0.45, 0.5], [1, 0]], 'alpha', 1.3),
  {
    // Lagging flame licks along the tail, so its outline is ragged and it never reads as one straight streak.
    id: 'licks', phase: 'travel', anchor: 'projectile', loop: true, rate: 90, bursts: [], maxParticles: 60,
    lifetime: [0.25, 0.5], speed: [0.05, 0.3], size: [0.14, 0.24], rotation: [0, 360], shape: { type: 'sphere', radius: 0.05 },
    space: 'world', velocity: [0, 0.2, 0], noise: { strength: 0.1, frequency: 2, scrollSpeed: 0.6, octaves: 2 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.4, 0.9], [1, 0.4]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.3, material: 'flame' },
  },
  {
    // The head: a dense knot of ragged hot puffs around the core.
    id: 'head_flame', phase: 'travel', anchor: 'projectile', loop: true, rate: 150, bursts: [], maxParticles: 24,
    lifetime: [0.06, 0.11], speed: [0.05, 0.3], size: [0.24, 0.32], rotation: [0, 360], shape: { type: 'sphere', radius: 0.03 },
    space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.5, material: 'flame' },
  },
  {
    // Hot flecks peeling off the head: they fall behind it and scatter, a darker body as they cool.
    id: 'shed', phase: 'travel', anchor: 'projectile', loop: true, rate: 40, bursts: [], maxParticles: 36,
    lifetime: [0.35, 0.65], speed: [0.2, 0.8], size: [0.02, 0.032], shape: { type: 'sphere', radius: 0.08 }, space: 'world',
    velocity: [0, 0.2, 0], gravity: 4, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  },
  {
    // The core: white-hot, stretched along the flight, the brightest point.
    id: 'head', ...ride, size: 0.13, velocity: [1, 0, 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.12, texture: 'soft_circle', blend: 'additive', intensity: 2.4, order: 3 },
  },
  // ---- impact ----
  lobes('fireball', 'burst'),
  lobes('frostball', 'frost'),
  {
    // Hot flame tongues torn out of the contact: the white-yellow heart of the burst that holds a few frames.
    id: 'hit_flame', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count: 10 }, { time: 0.06, count: 6 }], maxParticles: 18,
    lifetime: [0.3, 0.55], speed: [0.4, 1.2], size: [0.2, 0.34], rotation: [0, 360], shape: { type: 'sphere', radius: 0.1 },
    space: 'world', velocity: [0.1, 0.55, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.5, material: 'flame', order: 2 },
  },
  {
    // A small white-hot core at contact, gone in two frames.
    id: 'flash', phase: 'impact', anchor: 'target', ...one(0), lifetime: 0.08, size: 0.55, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', velocity: [0, 0.3, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.4, order: 3 },
  },
  jet('sparks', 22, [0.9, 2.8, 0.3], [0.7, 1.6], [0.35, 0.6], [0.026, 0.04]),
  jet('sparks_b', 14, [-1.8, 2.1, -0.4], [0.5, 1.7], [0.3, 0.6], [0.022, 0.034]),
  jet('sparks_c', 9, [0.3, 1.2, 0.9], [0.4, 1.1], [0.25, 0.5], [0.022, 0.03]),
  {
    // Chips (fire) or shards (ice) thrown out at about 45 degrees, falling, bouncing once and shrinking away.
    id: 'chips', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 14, bursts: [{ time: 0.01, count: 11 }],
    lifetime: [1.1, 1.4], speed: [1.0, 2.0], size: [0.07, 0.12], rotation3d: [[0, 360], [0, 360], [0, 360]], shape: { type: 'sphere', radius: 0.1 },
    space: 'world', velocity: [0.2, 2.5, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.3, dampen: 0.55, lifetimeLoss: 0.4 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0]],
    render: { mode: 'mesh', mesh: CHIP, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Fire: embers riding the heat up. Ice: frost motes sifting down through the vapour.
    id: 'embers', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 22, bursts: [{ time: 0.12, count: 12 }, { time: 0.4, count: 7 }],
    lifetime: [1.1, 1.6], speed: [0.2, 0.6], size: [0.02, 0.032], shape: { type: 'sphere', radius: 0.35 }, space: 'world',
    velocity: [0.12, 0.7, 0], noise: { strength: 0.2, frequency: 1.5, scrollSpeed: 0.5, octaves: 2 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  },
];

export default defineEffect({
  id: 'projectile/comet',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: LAUNCH },
    { name: 'travel', start: LAUNCH, end: HIT },
    { name: 'impact', start: HIT, end: T_LINGER },
    { name: 'linger', start: T_LINGER, end: END },
  ],
  motion: { kind: 'arc', height: 0.35 },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, v]) => [k, { gradients: v }])),
  materials: {
    // Tintable cloud (scorch / frost mark): a soft blob with warped, noise-eroded edges.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.2, scale: 1.0, scroll: [0, 0] },
      { node: 'noise', scale: 0.8, scroll: [0, 0], octaves: 3, seed: 9 },
      { node: 'dissolve', from: 0.1, to: 0.45, edge: 0.3, edgeColor: '#2a2220' },
      { node: 'soft', distance: 0.3 },
    ] },
    // Flame puffs: warped and noisy; no erosion (eroded flame went to black specks as it cooled).
    flame: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 1.1, scroll: [0, 0.3] },
      { node: 'noise', scale: 0.6, scroll: [0, 0.2], octaves: 3, seed: 7 },
      { node: 'soft', distance: 0.3 },
    ] },
    burst: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.3 }] },
    frost: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: FROST }, { node: 'soft', distance: 0.3 }] },
    plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.4 }] },
    cold_plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: COLD_SMOKE }, { node: 'soft', distance: 0.4 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.008, scale: 3, scroll: [0.6, 0.3], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.fire[e.id]! })),
  lights: [
    { id: 'kindle', anchor: 'source', phase: 'anticipation', color: 'element', intensity: [[0, 0], [0.4, 1.2], [1, 0.4]], range: 1 },
    { id: 'head', anchor: 'projectile', phase: 'travel', color: 'element', intensity: [[0, 1.2], [1, 1.2]], range: 1.1 },
    { id: 'hit', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 2.2], [0.4, 1], [1, 0]], range: 1.5 },
  ],
  feel: { hitstop: { seconds: 0.04 }, shake: [{ phase: 'impact', amplitude: 0.03, frequency: 22, seconds: 0.15 }] },
});
