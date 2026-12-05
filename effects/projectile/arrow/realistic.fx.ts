// projectile/arrow, realistic: a fast arrow from `from` to `to` (damage intensity). Release: a short pale air streak
// and a puff of dust off the bow hand. Travel: a slim dark shaft with a bright element tip, aimed along the flight,
// drawing a narrow tapered streak ribbon (FXIR trail) behind it, and shedding its element: fire drops embers and
// flame licks that turn to grey smoke wisps, physical leaves a faint dust wake and steel glints, ice leaves cold frost
// mist and falling ice needles. Impact: a tight flash and a spray thrown back off the hit (fire: a flame burst, embers
// and a smoke tail; physical: splinters, metal sparks and a dust puff; ice: needle shards, a frost puff and glitter).
// Smoke and mist are soft blobs with warped, noise-eroded edges (a tintable material), tinted per element.
// Each element switches on its own flavour layers; the others keep them
// at zero alpha. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const only = (el: string, els: string[], gr: Gradient): Gradient => (els.includes(el) ? gr : gr.map((k) => ({ ...k, a: 0 })));

const RELEASE = 0.12;
const HIT = 0.62;
const FLIGHT = HIT - RELEASE;

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const fire = el === 'fire';
  const ice = el === 'ice';
  // Shaft: dark wood (fire, physical) or a frosted pale-blue shaft (ice); always darker than the tip.
  const shaft = ice ? p[1] : '#3c3028';
  // Smoke tint: soot for fire, warm dust for physical, cold mist for ice.
  const smoke = fire ? '#403834' : ice ? '#305e84' : '#574838';
  return {
    release_dust: g([[0, smoke, 0], [0.1, smoke, 0.6], [1, smoke, 0]]),
    release: g([[0, p[4], 0.9], [1, p[3], 0]]),
    wake_smoke: g([[0, smoke, 0], [0.15, smoke, fire ? 0.5 : ice ? 0.62 : 0.38], [0.5, smoke, fire ? 0.36 : ice ? 0.46 : 0.26], [1, smoke, 0]]),
    licks: only(el, ['fire'], g([[0, p[4], 0.9], [0.25, p[3], 0.85], [0.6, p[2], 0.6], [1, p[1], 0]])),
    streak: g([[0, p[2], 0], [0.03, p[2], 0.95], [0.97, p[2], 0.95], [1, p[2], 0]]),
    streak_core: g([[0, p[4], 0], [0.03, p[4], 1], [0.97, p[4], 1], [1, p[4], 0]]),
    shaft: g([[0, shaft, 1], [1, shaft, 1]]),
    head: g([[0, ice ? p[2] : '#5a5450', 1], [1, ice ? p[2] : '#5a5450', 1]]),
    tip: g([[0, p[4], 0.8], [1, p[4], 0.8]]),
    embers: only(el, ['fire'], g([[0, p[4], 1], [0.4, p[3], 1], [1, p[2], 0]])),
    glints: only(el, ['physical'], g([[0, '#ffffff', 1], [0.3, p[4], 1], [1, p[3], 0]])),
    needles: only(el, ['ice'], g([[0, p[4], 1], [0.5, p[3], 0.9], [1, p[2], 0]])),
    hit_flash: g([[0, p[4], 1], [0.5, p[4], 0.85], [0.8, p[3], 0.4], [1, p[2], 0]]),
    hit_smoke: g([[0, ice ? p[2] : smoke, 0], [0.06, ice ? p[2] : smoke, fire ? 0.95 : 0.95], [0.3, smoke, 0.8], [1, smoke, 0]]),
    // Desaturated blackbody: white-yellow to a dull orange, then straight to grey-brown soot (no saturated red).
    hit_burst: only(el, ['fire'], g([[0, p[4], 1], [0.25, p[3], 0.9], [0.5, '#b07a4a', 0.6], [0.75, '#5a4a40', 0.35], [1, '#3a3430', 0]])),
    hit_sparks: fire
      ? g([[0, p[4], 1], [0.4, p[3], 1], [1, p[2], 0]])
      : ice
        ? g([[0, p[4], 1], [0.5, p[3], 1], [1, p[2], 0]])
        : g([[0, '#ffffff', 1], [0.3, p[4], 1], [1, p[3], 0]]),
    // Splinters (physical: wood) and shards (ice): alpha so they read on a light background too.
    hit_chunks: only(el, ['physical', 'ice'], ice
      ? g([[0, p[3], 1], [0.6, p[2], 1], [1, p[2], 0]])
      : g([[0, '#7a6450', 1], [0.6, '#4a3c30', 1], [1, '#4a3c30', 0]])),
    hit_glitter: only(el, ['ice'], g([[0, p[4], 0], [0.15, p[4], 1], [0.6, p[3], 0.8], [1, p[3], 0]])),
  };
};

/** Hit spark jets: id and jet velocity (m/s; the arrow flies +X, so the jets throw back and up off the hit). */
const JETS: [string, Vec3][] = [
  ['hit_sparks', [-3.4, 1.2, 0.4]],
  ['hit_sparks_b', [-1.6, 3.2, -0.4]],
  ['hit_sparks_c', [-2.6, -1.4, 0.6]],
  ['hit_sparks_d', [1.0, 2.6, -0.6]],
];
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => {
  const l = look(p, k);
  for (const [id] of JETS.slice(1)) l[id] = l.hit_sparks!;
  return [k, l];
}));
const BASE = ELEMENTS.physical!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** A sprite re-spawned every step on the projectile, so it rides the flight (aimed: local +X is the flight). */
const ride = { anchor: 'projectile' as const, aim: true, loop: true, rate: 90, bursts: [], maxParticles: 6, lifetime: 0.03, speed: 0, shape: { type: 'point' as const }, space: 'local' as const };
/** A streak ribbon: one particle rides the projectile for the flight and draws `len` seconds of trail behind it. */
const ribbon = (id: string, size: number, len: number, order: number, blend: 'alpha' | 'additive'): Emitter => ({
  id, phase: 'travel', anchor: 'projectile', ...once(), lifetime: FLIGHT + len, size, shape: { type: 'point' }, space: 'local',
  colorOverLifetime: [],
  trail: { lifetime: len / (FLIGHT + len), width: [[0, 1], [1, 0.8]], colorOverTrail: g([[0, '#ffffff', 1], [0.5, '#ffffff', 0.75], [1, '#ffffff', 0.2]]), minVertexDistance: 0 },
  render: { mode: 'billboard', texture: 'streak', blend, intensity: blend === 'additive' ? 1.6 : 1, order },
});

// Draw order: smoke and mist (-1) under the streak; the streak ribbons; shaft; tip and glow on top (1).
const emitters: Emitter[] = [
  {
    // Release: a small dust puff off the bow hand.
    id: 'release_dust', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, maxParticles: 3,
    lifetime: [0.5, 0.7], speed: [0.2, 0.4], size: [0.3, 0.45], bursts: [{ time: 0, count: 2 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0.3, 0.25, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Wake: smoke wisps (fire), faint dust (physical) or frost mist (ice) left hanging along the flight line.
    id: 'wake_smoke', phase: 'travel', anchor: 'projectile', loop: true, rate: 70, bursts: [], maxParticles: 80,
    lifetime: [0.7, 1.0], speed: [0.05, 0.15], size: [0.28, 0.42], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [0, 0.18, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.4, 1], [1, 1.5]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Fire: short flame licks peeling off the tip, rising and cooling.
    id: 'licks', phase: 'travel', anchor: 'projectile', loop: true, rate: 45, bursts: [], maxParticles: 16,
    lifetime: [0.14, 0.22], speed: [0.1, 0.3], size: [0.16, 0.24], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.03 }, space: 'world', velocity: [0, 0.8, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  },
  ribbon('streak', 0.08, 0.22, 0, 'alpha'),
  ribbon('streak_core', 0.025, 0.1, 0, 'additive'),
  {
    // Shaft: a slim dark stick behind the tip, aimed along the flight.
    id: 'shaft', phase: 'travel', ...ride, size: 0.045, velocity: [1, 0, 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.7, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Head: a short tapered steel point at the front of the shaft (alpha, so it reads as a solid tip, not a light).
    id: 'head', phase: 'travel', ...ride, size: 0.08, velocity: [1, 0, 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.11, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Tip: a thin element-hot edge along the head.
    id: 'tip', phase: 'travel', ...ride, size: 0.04, velocity: [1, 0, 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.1, texture: 'streak', blend: 'additive', intensity: 1.8, order: 2 },
  },
  {
    // Release: a pale air streak snapping forward off the hand.
    id: 'release', phase: 'anticipation', anchor: 'source', aim: true, ...once(0.02),
    lifetime: 0.1, size: 0.05, shape: { type: 'point' }, space: 'local', velocity: [7, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'additive', intensity: 1.6 },
  },
  {
    // Fire: embers dropped along the flight, falling and fading.
    id: 'embers', phase: 'travel', anchor: 'projectile', loop: true, rate: 40, bursts: [], maxParticles: 30,
    lifetime: [0.35, 0.6], speed: [0.2, 0.6], size: [0.02, 0.035], shape: { type: 'sphere', radius: 0.04 },
    space: 'world', gravity: 1.5, noise: { strength: 0.6, frequency: 2, scrollSpeed: 0.5, octaves: 1 }, colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: 1 },
  },
  {
    // Physical: tiny steel glints flicking off the shaft.
    id: 'glints', phase: 'travel', anchor: 'projectile', loop: true, rate: 22, bursts: [], maxParticles: 10,
    lifetime: [0.08, 0.14], speed: [0.4, 0.9], size: [0.015, 0.025], shape: { type: 'sphere', radius: 0.05 },
    space: 'world', colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.2, order: 1 },
  },
  {
    // Ice: thin ice needles shed behind the tip, falling.
    id: 'needles', phase: 'travel', anchor: 'projectile', loop: true, rate: 30, bursts: [], maxParticles: 20,
    lifetime: [0.3, 0.45], speed: [0.3, 0.7], size: [0.02, 0.03], shape: { type: 'sphere', radius: 0.05 },
    space: 'world', gravity: 5, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.08, texture: 'spark', blend: 'additive', intensity: 1.8, order: 1 },
  },
  {
    // Impact smoke / dust / frost: a puff thrown back off the hit that hangs and drifts.
    id: 'hit_smoke', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.8, 1.0], speed: [0.2, 0.5], size: [0.6, 0.8], bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [-0.6, 0.35, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.35]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Fire: a small flame burst where the arrow strikes, burning out into the smoke.
    id: 'hit_burst', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 5,
    lifetime: [0.16, 0.24], speed: [0.4, 0.9], size: [0.4, 0.55], bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [-0.6, 0.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  },
  {
    // Splinters (physical) / shards (ice): thrown back and down off the hit, falling and settling.
    id: 'hit_chunks', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.6, 0.9], speed: [1.2, 2.4], size: [0.035, 0.055], bursts: [{ time: 0.01, count: 12 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [-1.6, 1.0, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'hit_flash', phase: 'impact', anchor: 'target', ...once(),
    lifetime: 0.2, size: 0.42, shape: { type: 'point' }, space: 'local', colorOverLifetime: [], rotation: [0, 360],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.4, material: 'cloud', order: 1 },
  },
  // Sparks (fire embers, steel sparks, frost glints): a few tight jets thrown back off the hit, stretched along their
  // speed, falling and skipping on the ground.
  ...JETS.map(([id, v]) => ({
    id, phase: 'impact' as const, anchor: 'target' as const, loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.25, 0.5] as [number, number], speed: [0, 0.35] as [number, number], size: [0.02, 0.032] as [number, number],
    bursts: [{ time: 0, count: 5 }], shape: { type: 'sphere' as const, radius: 0.02 }, space: 'world' as const, velocity: v, gravity: 7,
    collision: { plane: 'ground' as const, bounce: 0.35, dampen: 0.4, lifetimeLoss: 0.3 }, colorOverLifetime: [],
    render: { mode: 'stretched' as const, stretch: 0.07, texture: 'spark', blend: 'additive' as const, intensity: 2.4, order: 1 },
  })),
  {
    // Ice: frost glitter hanging where it hit.
    id: 'hit_glitter', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 12,
    lifetime: [0.5, 0.8], speed: [0.2, 0.5], size: [0.02, 0.03], bursts: [{ time: 0.03, count: 8 }],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', gravity: 0.4, colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2, order: 1 },
  },
];

export default defineEffect({
  id: 'projectile/arrow',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.6,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: RELEASE },
    { name: 'travel', start: RELEASE, end: HIT },
    { name: 'impact', start: HIT, end: 0.85 },
    { name: 'linger', start: 0.85, end: 1.6 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, gr]) => [k, { gradients: gr }])),
  materials: {
    // Tintable cloud: a soft blob with warped, noise-eroded edges that break up as it ages.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 0.9, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.05], octaves: 3, seed: 5 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.3, edgeColor: '#2a2420' },
      { node: 'soft', distance: 0.3 },
    ] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  lights: [
    { id: 'tip', anchor: 'projectile', phase: 'travel', color: 'element', intensity: [[0, 0.2], [1, 0.2]], range: 0.8 },
    { id: 'hit', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 1.5], [1, 0]], range: 1.2 },
  ],
  feel: { hitstop: { seconds: 0.03 } },
});
