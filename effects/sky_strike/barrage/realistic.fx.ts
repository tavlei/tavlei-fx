// sky_strike/barrage, realistic (ultimate; fire and ice): a rain of many small rounds, not one body. Telegraph: a
// signal flare sputters on the marked spot and puts up a thin plume. Travel: about twenty rounds come down near vertically,
// one after another at uneven times, each a small white-hot tracer with a short flame ribbon (fire) or a frost-vapour
// ribbon (ice). Impact: every round lands at its own random spot in the area (never a pattern) with a short flash, a
// small burst of flame licks (white-yellow, orange, dull red, soot) or frost-vapour licks, a spray of sparks or ice
// splinters, dirt chips that arc and bounce, and a puff of smoke or frost mist; the hits run on for over a second and
// their smoke merges into a low haze that hangs and drifts for seconds over a field of small scorch or frost marks.
// How it lands where it falls: a hidden spotter particle is placed at a random point of the area; on birth it releases
// the round, thrown straight up and hidden until the apex, falling back onto the spotter; on death (exactly the flight
// time later) the spotter releases the hit there. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<'fire' | 'ice', Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
/** Flight of a round: thrown up at V0 and pulled back by G, it lands 2 * V0 / G later; hidden until just after the apex. */
const V0 = 8;
const G = 15;
const FLIGHT = (2 * V0) / G;
const SHOW = 0.52;
/** Launch times (s after T_TRAVEL): uneven, so the hits come as a ragged barrage. */
const LAUNCH = [0, 0.07, 0.16, 0.22, 0.3, 0.41, 0.46, 0.55, 0.63, 0.7, 0.74, 0.83, 0.92, 1.0, 1.06, 1.15, 1.24, 1.35];
/** Radius of the struck area (m). */
const AREA = 1.3;

const T_TRAVEL = 0.3;
const T_IMPACT = T_TRAVEL + FLIGHT;
const T_LINGER = T_TRAVEL + 1.35 + FLIGHT + 0.25;
const T_DISS = 4.0;
const END = 5.0;

const look = (p: Palette, el: 'fire' | 'ice'): Record<string, Gradient> => {
  const fire = el === 'fire';
  const smoke = fire ? '#5e5650' : '#5a7084';
  const fall = (c: Gradient): Gradient => [{ t: 0, color: c[0]!.color, a: 0 }, { t: SHOW - 0.01, color: c[0]!.color, a: 0 }, ...c.map((k) => ({ ...k, t: SHOW + k.t * (1 - SHOW) }))];
  return {
    spotter: g([[0, '#000000', 0], [1, '#000000', 0]]),
    // Telegraph: a signal flare on the marked spot and its thin plume.
    flare: fire
      ? g([[0, '#ffffff', 0], [0.03, '#ffffff', 1], [0.3, '#ffd0c0', 1], [0.85, '#ff9a80', 0.9], [1, '#ff9a80', 0]])
      : g([[0, '#ffffff', 0], [0.03, '#ffffff', 1], [0.3, '#d8f6ff', 1], [0.85, '#a8e4f8', 0.9], [1, '#a8e4f8', 0]]),
    flare_glow: fire
      ? g([[0, '#ff6a40', 0], [0.05, '#ff6a40', 0.8], [0.85, '#ff6a40', 0.7], [1, '#ff6a40', 0]])
      : g([[0, '#60c8f0', 0], [0.05, '#60c8f0', 0.8], [0.85, '#60c8f0', 0.7], [1, '#60c8f0', 0]]),
    flare_smoke: fire
      ? g([[0, '#c09088', 0], [0.08, '#a8807a', 0.75], [0.6, '#8a7e7a', 0.45], [1, '#8a7e7a', 0]])
      : g([[0, '#9ab8c8', 0], [0.08, '#8eacbe', 0.75], [0.6, '#8aa0ae', 0.45], [1, '#8aa0ae', 0]]),
    // The rounds.
    round: fall(fire ? g([[0, '#ffffff', 1], [1, p[4], 1]]) : g([[0, '#ffffff', 1], [1, p[4], 1]])),
    round_trail: fall(fire ? g([[0, '#ff9a50', 0.95], [1, '#ff9a50', 0.95]]) : g([[0, '#4aa8d4', 0.95], [1, '#4aa8d4', 0.95]])),
    // The hits.
    hit_flash: fire ? g([[0, '#ffffff', 1], [0.4, p[4], 0.85], [1, p[3], 0]]) : g([[0, '#ffffff', 1], [0.4, p[4], 0.85], [1, p[3], 0]]),
    hit_fire: fire
      ? g([[0, p[4], 0], [0.04, p[4], 1], [0.18, p[3], 1], [0.38, '#d07a38', 0.95], [0.58, '#8a3a1c', 0.8], [0.8, '#3e302a', 0.55], [1, '#3e302a', 0]])
      : g([[0, '#ffffff', 0], [0.04, '#ffffff', 1], [0.2, p[4], 0.95], [0.42, p[3], 0.85], [0.65, '#8ab8d0', 0.65], [0.85, '#7890a0', 0.4], [1, '#7890a0', 0]]),
    hit_sparks: fire
      ? g([[0, p[4], 1], [0.15, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]])
      : g([[0, '#ffffff', 1], [0.2, p[3], 1], [0.6, '#7ec4e0', 0.95], [1, p[2], 0]]),
    hit_chips: fire
      ? g([[0, p[3], 1], [0.12, '#6a4030', 1], [0.35, '#3a2e28', 1], [0.85, '#3a2e28', 1], [1, '#3a2e28', 0]])
      : g([[0, '#ffffff', 1], [0.2, '#c8ecf8', 1], [0.6, '#8cc6e0', 1], [0.9, p[2], 0.9], [1, p[2], 0]]),
    hit_smoke: g([[0, smoke, 0], [0.06, smoke, 0.7], [0.5, smoke, 0.5], [1, smoke, 0]]),
    hit_mark: fire
      ? g([[0, '#1c1412', 0], [0.02, '#1c1412', 0.75], [0.85, '#1c1412', 0.6], [1, '#1c1412', 0]])
      : g([[0, p[1], 0], [0.02, p[1], 0.55], [0.85, '#6a9ab8', 0.45], [1, '#6a9ab8', 0]]),
    haze: g([[0, smoke, 0], [0.15, smoke, 0.4], [0.7, smoke, 0.3], [1, smoke, 0]]),
  };
};
const ELEMENTS = { fire: look(RAMPS.fire, 'fire'), ice: look(RAMPS.ice, 'ice') };

const once = { loop: false, rate: 0, speed: 0 } as const;
/** A hit layer: released by the spotter where the round lands. */
const hit = { sub: true, anchor: 'target' as const, loop: false, rate: 0, space: 'world' as const };

const emitters: Emitter[] = [
  // ---- ground and residue, under everything ----
  {
    id: 'hit_mark', ...hit, maxParticles: 24, bursts: [{ time: 0, count: 1 }], speed: 0,
    lifetime: [2.6, 3.0], size: [0.7, 1.0], rotation: [0, 360], shape: { type: 'point' }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.05, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -2 },
  },
  {
    // The flare's glow on the ground.
    id: 'flare_glow', phase: 'telegraph', anchor: 'target', ...once, maxParticles: 2, bursts: [{ time: 0, count: 1 }],
    lifetime: T_IMPACT + 0.3, size: 0.7, rotation: [0, 360], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 0.6, material: 'glow', order: -1 },
  },
  {
    // The flare's plume: a thin wisp leaning in the wind.
    id: 'flare_smoke', phase: 'telegraph', anchor: 'target', loop: true, rate: 18, bursts: [], maxParticles: 50, speed: [0.05, 0.15],
    lifetime: [1.8, 2.3], size: [0.28, 0.36], rotation: [0, 360], shape: { type: 'sphere', radius: 0.05 }, space: 'world',
    velocity: [0.25, 0.9, 0], colorOverLifetime: [], noise: { strength: 0.15, frequency: 1, scrollSpeed: 0.4, octaves: 2 },
    sizeOverLifetime: [[0, 0.5], [1, 2.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Smoke or frost mist off each hit; they merge into a low haze over the area.
    id: 'hit_smoke', ...hit, maxParticles: 60, bursts: [{ time: 0.04, count: 3 }], speed: [0.3, 0.7],
    lifetime: [2.0, 2.5], size: [0.6, 0.85], rotation: [0, 360], shape: { type: 'sphere', radius: 0.15 },
    velocity: [0.15, 0.35, -0.15], colorOverLifetime: [], noise: { strength: 0.2, frequency: 0.7, scrollSpeed: 0.3, octaves: 2 },
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.5]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Haze: the barrage's smoke hanging low over the whole area after the hits.
    id: 'haze', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10, bursts: [{ time: 0.5, count: 5 }, { time: 1.0, count: 4 }],
    speed: [0.1, 0.3], lifetime: [2.4, 3.0], size: [1.5, 2.0], rotation: [0, 360], shape: { type: 'circle', radius: AREA * 0.7 },
    space: 'world', velocity: [0.25, 0.3, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  // ---- the rounds ----
  {
    // Hidden spotter: one per round, at a random point of the area; releases the round on birth and the hit on death.
    id: 'spotter', phase: 'telegraph', anchor: 'target', ...once, maxParticles: 24,
    bursts: LAUNCH.map((time, i) => ({ time: T_TRAVEL + time, count: i % 5 === 2 ? 2 : 1 })),
    lifetime: FLIGHT, size: 0.01, shape: { type: 'circle', radius: AREA }, space: 'world', colorOverLifetime: [],
    subEmitters: [
      { trigger: 'birth', emitter: 'round_trail' },
      { trigger: 'birth', emitter: 'round' },
      { trigger: 'death', emitter: 'hit_mark' },
      { trigger: 'death', emitter: 'hit_smoke' },
      { trigger: 'death', emitter: 'hit_fire' },
      { trigger: 'death', emitter: 'hit_chips' },
      { trigger: 'death', emitter: 'hit_sparks' },
      { trigger: 'death', emitter: 'hit_flash' },
    ],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // A short ribbon behind each round: flame (fire) or frost vapour (ice), cooling toward its tail.
    id: 'round_trail', ...hit, maxParticles: 24, bursts: [{ time: 0, count: 1 }], speed: 0,
    lifetime: FLIGHT, size: 0.2, shape: { type: 'point' }, velocity: [0, V0, 0], gravity: G, colorOverLifetime: [],
    trail: { lifetime: 0.12, width: [[0, 0.1], [0.2, 0.8], [0.6, 0.5], [1, 0]], colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 0.3, color: '#d0d0d0', a: 0.8 }, { t: 0.7, color: '#7a7a7a', a: 0.4 }, { t: 1, color: '#404040', a: 0 }], minVertexDistance: 0 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.2 },
  },
  {
    // The round: a white-hot tracer stretched along its fall, the brightest point in the air.
    id: 'round', ...hit, maxParticles: 24, bursts: [{ time: 0, count: 1 }], speed: 0,
    lifetime: FLIGHT, size: 0.09, shape: { type: 'point' }, velocity: [0, V0, 0], gravity: G, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'additive', intensity: 2.6, order: 2 },
  },
  {
    // The flare itself: a small sputtering hot point on the ground.
    id: 'flare', phase: 'telegraph', anchor: 'target', ...once, maxParticles: 2, bursts: [{ time: 0, count: 1 }],
    lifetime: T_IMPACT + 0.3, size: 0.2, shape: { type: 'point' }, space: 'world', velocity: [0, 0.01, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.2, 1.1], [0.35, 0.9], [0.5, 1.2], [0.65, 0.85], [0.8, 1.1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.4, material: 'glow', order: 2 },
  },
  // ---- the hits ----
  {
    // A small burst per hit: a few flame licks (fire) or frost-vapour licks (ice) thrown up and out, cooling as they rise.
    id: 'hit_fire', ...hit, maxParticles: 90, bursts: [{ time: 0, count: 2 }, { time: 0.05, count: 2 }], speed: [0.15, 0.45],
    lifetime: [0.6, 0.9], size: [0.55, 0.8], rotation: [0, 360], shape: { type: 'sphere', radius: 0.12 },
    velocity: [0.05, 0.8, 0], gravity: -0.4, colorOverLifetime: [], sizeOverLifetime: [[0, 0.45], [0.2, 1], [1, 1.4]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.15, material: 'flame', order: 1 },
  },
  {
    // Dirt chips (fire) or ice splinters (ice): short slivers thrown up, falling and bouncing once.
    id: 'hit_chips', ...hit, maxParticles: 140, bursts: [{ time: 0, count: 6 }], speed: [0.8, 1.7],
    lifetime: [0.8, 1.1], size: [0.05, 0.09], rotation: [0, 360], shape: { type: 'sphere', radius: 0.08 },
    velocity: [0, 2.2, -0.4], gravity: 9.8, collision: { plane: 'ground', bounce: 0.3, dampen: 0.55, lifetimeLoss: 0.4 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.85, 0.9], [1, 0.4]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Sparks (fire) or glints (ice): a dense, uneven spray of short streaks arcing down.
    id: 'hit_sparks', ...hit, maxParticles: 300, bursts: [{ time: 0, count: 12 }], speed: [1.0, 2.5],
    lifetime: [0.3, 0.6], size: [0.02, 0.035], shape: { type: 'sphere', radius: 0.05 },
    velocity: [0.3, 2.2, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.3 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  },
  {
    // Hit flash: a ragged one-to-two-frame flare at the contact point.
    id: 'hit_flash', ...hit, maxParticles: 24, bursts: [{ time: 0, count: 1 }], speed: 0,
    lifetime: 0.09, size: [0.45, 0.62], rotation: [0, 360], shape: { type: 'point' }, velocity: [0, 0.4, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.4, material: 'glow', order: 2 },
  },
];

export default defineEffect({
  id: 'sky_strike/barrage',
  style: 'realistic',
  taxonomy: { role: 'sky_strike', attach: ['point', 'area'], lifecycle: 'one_shot', intensity: 'ultimate', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'telegraph', start: 0, end: T_IMPACT },
    { name: 'impact', start: T_IMPACT, end: T_LINGER },
    { name: 'linger', start: T_LINGER, end: T_DISS },
    { name: 'dissipation', start: T_DISS, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, v]) => [k, { gradients: v }])),
  materials: {
    // Tintable cloud: a soft blob with warped, noise-eroded edges that break up as it ages.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.16, scale: 0.9, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.05], octaves: 3, seed: 13 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.3, edgeColor: '#3a3430' },
      { node: 'soft', distance: 0.4 },
    ] },
    // Hot glows (flare, flashes): warped and ragged, no erosion.
    glow: { nodes: [
      { node: 'distortion', strength: 0.2, scale: 1.1, scroll: [0, 0.15] },
      { node: 'noise', scale: 0.8, scroll: [0, 0.1], octaves: 3, seed: 3 },
      { node: 'soft', distance: 0.3 },
    ] },
    // Flame or vapour licks: warped and noisy; no erosion (eroded flame went to black specks as it cooled).
    flame: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 1.1, scroll: [0, 0.3] },
      { node: 'noise', scale: 0.6, scroll: [0, 0.2], octaves: 3, seed: 7 },
      { node: 'soft', distance: 0.3 },
    ] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.fire[e.id]! })),
  lights: [
    { id: 'flare', anchor: 'target', phase: 'telegraph', color: 'element', intensity: [[0, 1], [1, 1.5]], range: 3 },
    { id: 'hits', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 4], [0.15, 7], [0.3, 3], [0.45, 8], [0.6, 4], [0.75, 6], [1, 1.5]], range: 7 },
  ],
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.12, frequency: 24, seconds: 1.4 }] },
});
