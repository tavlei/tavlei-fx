// sky_strike/barrage, realistic (ultimate; fire and ice): a rain of many small rounds, not one body. Telegraph: a
// signal flare sputters on the marked spot (no smoke before the first shell lands). Travel: about twenty rounds come down near vertically,
// one after another at uneven times, each a tracer: a bright tapered head and a thin fading trail. Impact: every round
// lands at its own random spot in the area (never a pattern) with a sharp two-frame star of flash rays shot flat along
// the ground over a short hot ground patch, a small turbulent fireball (fire) or cold vapour burst (ice) from the
// procedural clip textures/procedural/fireball_burst.png, a sharp dust and debris kick (textures/procedural/debris_burst.png),
// a spray of sparks or glints, faceted debris chips that arc under gravity and bounce, and a smoke or frost-mist plume
// (textures/procedural/smoke_plume.png) left behind; the clips stay white and their brightness picks a ramp (materials).
// The hits run on for over a second and their smoke hangs and drifts for seconds over a field of small scorch or frost
// marks.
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
const only = (on: boolean, gr: Gradient): Gradient => (on ? gr : gr.map((k) => ({ ...k, a: 0 })));
const w = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const BURST = { file: 'textures/procedural/fireball_burst.png' } as const;
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
const KICK = { file: 'textures/procedural/debris_burst.png' } as const;
const ramp = (keys: [t: number, color: string][]): Gradient => keys.map(([t, color]) => ({ t, color, a: 1 }));
/** Fireball brightness -> desaturated blackbody (fire) or cold vapour (ice). */
const BLACKBODY = ramp([[0, '#2a2420'], [0.12, '#3e302a'], [0.22, '#7a3a18'], [0.35, '#d0601a'], [0.5, '#f8a040'], [0.68, '#ffd890'], [0.85, '#fff6e4']]);
const FROST = ramp([[0, '#1a222c'], [0.15, '#2a3a4a'], [0.3, '#46647e'], [0.5, '#7aa2c0'], [0.7, '#b8d8ec'], [0.9, '#f0f9ff']]);
/** Plume brightness -> warm soot greys (fire) or cold slate mist (ice). */
const SOOT = ramp([[0, '#2a2522'], [0.45, '#4e4642'], [1, '#8a817b']]);
const COLD_SMOKE = ramp([[0, '#25303a'], [0.45, '#4a5e6e'], [1, '#8aa2b4']]);
/** Debris-burst brightness -> brown earth dust (fire) or blue-grey frost dust (ice). */
const DUST = ramp([[0, '#16120f'], [0.45, '#2c261f'], [1, '#564a3e']]);
const FROST_DUST = ramp([[0, '#1c2630'], [0.45, '#46606e'], [1, '#9ab8c8']]);
/** Flight of a round: thrown up at V0 and pulled back by G, it lands 2 * V0 / G later; hidden until just after the apex. */
const V0 = 8;
const G = 15;
const FLIGHT = (2 * V0) / G;
const SHOW = 0.52;
/** Launch times (s after T_TRAVEL): uneven, so the hits come as a ragged barrage. */
// Short rests let the preceding flashes clear before the next group.
const LAUNCH = [
  0, 0.1, 0.18, 0.25, 0.32,
  0.55, 0.62, 0.69, 0.76, 0.83, 0.9, 0.97,
  1.21, 1.29, 1.36, 1.43, 1.5, 1.57, 1.64, 1.71,
];
/** Radius of the struck area (m). */
const AREA = 1.15;

const T_TRAVEL = 0.3;
const T_IMPACT = T_TRAVEL + FLIGHT;
const T_LINGER = T_TRAVEL + LAUNCH[LAUNCH.length - 1]! + FLIGHT + 0.25;
const T_DISS = 4.0;
const END = 5.0;

const look = (p: Palette, el: 'fire' | 'ice'): Record<string, Gradient> => {
  const fire = el === 'fire';
  const fall = (c: Gradient): Gradient => [{ t: 0, color: c[0]!.color, a: 0 }, { t: SHOW - 0.01, color: c[0]!.color, a: 0 }, ...c.map((k) => ({ ...k, t: SHOW + k.t * (1 - SHOW) }))];
  return {
    spotter_late: g([[0, '#000000', 0], [1, '#000000', 0]]),
    spotter: g([[0, '#000000', 0], [1, '#000000', 0]]),
    // Telegraph: a signal flare on the marked spot.
    flare: fire
      ? g([[0, '#ffffff', 0], [0.03, '#ffffff', 1], [0.3, '#ffd0c0', 1], [0.85, '#ff9a80', 0.9], [1, '#ff9a80', 0]])
      : g([[0, '#ffffff', 0], [0.03, '#ffffff', 1], [0.3, '#d8f6ff', 1], [0.85, '#a8e4f8', 0.9], [1, '#a8e4f8', 0]]),
    flare_glow: fire
      ? g([[0, '#ff6a40', 0], [0.05, '#ff6a40', 0.8], [0.85, '#ff6a40', 0.7], [1, '#ff6a40', 0]])
      : g([[0, '#60c8f0', 0], [0.05, '#60c8f0', 0.8], [0.85, '#60c8f0', 0.7], [1, '#60c8f0', 0]]),
    // The rounds.
    round: fall(fire ? g([[0, '#ffffff', 1], [1, p[4], 1]]) : g([[0, '#ffffff', 1], [1, p[4], 1]])),
    round_trail: fall(fire ? g([[0, '#ffb070', 1], [1, '#ffb070', 1]]) : g([[0, '#8ad0f0', 1], [1, '#8ad0f0', 1]])),
    // The hits.
    hit_flash: g([[0, '#ffffff', 1], [0.35, p[4], 1], [1, p[3], 0]]),
    hit_glow: g([[0, p[3], 0.8], [0.3, p[2], 0.5], [1, p[1], 0]]),
    hit_burst: only(fire, w([[0, 1], [0.3, 1], [0.42, 0.35], [0.55, 0]])),
    hit_fire: only(fire, w([[0, 1], [0.22, 0.9], [0.4, 0]])),
    hit_burst_ice: only(!fire, w([[0, 1], [0.3, 0.95], [0.5, 0.45], [0.65, 0]])),
    hit_core: g([[0, '#ffffff', 1], [0.3, p[4], 0.9], [1, p[3], 0]]),
    hit_kick: only(fire, w([[0, 0.85], [0.7, 0.7], [1, 0]])),
    hit_kick_ice: only(!fire, w([[0, 0.85], [0.7, 0.7], [1, 0]])),
    hit_sparks: fire
      ? g([[0, p[4], 1], [0.15, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]])
      : g([[0, '#ffffff', 1], [0.2, p[3], 1], [0.6, '#7ec4e0', 0.95], [1, p[2], 0]]),
    hit_chips: fire
      ? g([[0, '#d08040', 1], [0.12, '#6a4030', 1], [0.35, '#3a2e28', 1], [0.85, '#3a2e28', 1], [1, '#3a2e28', 0]])
      : g([[0, '#ffffff', 1], [0.2, '#c8ecf8', 1], [0.6, '#8cc6e0', 1], [0.9, p[2], 0.9], [1, p[2], 0]]),
    hit_smoke: only(fire, w([[0, 0], [0.12, 0.75], [0.5, 0.6], [0.7, 0.2], [0.78, 0]])),
    hit_smoke_ice: only(!fire, w([[0, 0], [0.12, 0.7], [0.5, 0.55], [0.7, 0.2], [0.78, 0]])),
    hit_mark: fire
      ? g([[0, '#1c1412', 0], [0.02, '#1c1412', 0.75], [0.85, '#1c1412', 0.6], [1, '#1c1412', 0]])
      : g([[0, p[1], 0], [0.02, p[1], 0.55], [0.85, '#6a9ab8', 0.45], [1, '#6a9ab8', 0]]),
  };
};
const ELEMENTS = { fire: look(RAMPS.fire, 'fire'), ice: look(RAMPS.ice, 'ice') };

/** Chip mesh: a small three-sided pyramid, so each chip shows hard facets and turns a different face to the camera. */
const CHIP = { procedural: 'cone' as const, radiusBottom: 0.5, radiusTop: 0, height: 0.8, segments: 3 };
const once = { loop: false, rate: 0, speed: 0 } as const;
/** A hit layer: released by the spotter where the round lands. */
const hit = { sub: true, anchor: 'target' as const, loop: false, rate: 0, space: 'world' as const };

/** Each hit's fireball (fire) or vapour burst (ice): one small lobe of the procedural fireball clip, played once, its
 * size varied per hit. */
const burst = (id: string, material: string, additive = false): Emitter => ({
  id, ...hit, maxParticles: 34, bursts: [{ time: 0, count: 1 }], speed: [0.1, 0.3],
  lifetime: [0.8, 1.0], size: [0.67, 0.94], rotation: [-20, 20], shape: { type: 'sphere', radius: 0.05 },
  velocity: [0, 0.5, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.75], [0.3, 1], [1, 1.1]],
  textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
  render: additive
    ? { mode: 'billboard', texture: BURST, blend: 'additive', intensity: 1.5, material, order: 2 }
    : { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1, material, order: 1 },
});
/** Each hit's ground kick: the procedural debris burst (ridged dust jets and chips thrown up, settling). */
const kick = (id: string, material: string): Emitter => ({
  id, ...hit, maxParticles: 34, bursts: [{ time: 0.01, count: 1 }], speed: 0,
  lifetime: [0.9, 1.2], size: [0.52, 0.72], rotation: [-8, 8], shape: { type: 'point' },
  velocity: [0, 0.08, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.9], [1, 1.1]],
  textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: KICK, blend: 'alpha', intensity: 1, material, order: -1 },
});
/** Each hit's residue: a smoke (fire) or frost-mist (ice) plume that climbs, drifts and thins out. */
const plume = (id: string, material: string): Emitter => ({
  id, ...hit, maxParticles: 34, bursts: [{ time: 0.1, count: 1 }], speed: [0.05, 0.15],
  lifetime: [1.65, 1.88], size: [0.62, 0.84], rotation: [-15, 15], shape: { type: 'sphere', radius: 0.08 },
  velocity: [0.18, 0.4, -0.15], colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.4, 1], [1, 1.25]],
  textureSheet: { cols: 8, rows: 8, frames: 64, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material, order: -1 },
});

const emitters: Emitter[] = [
  // ---- ground and residue, under everything ----
  {
    id: 'hit_mark', ...hit, maxParticles: 34, bursts: [{ time: 0, count: 1 }], speed: 0,
    lifetime: [1.7, 1.9], size: [0.6, 0.82], rotation: [0, 360], shape: { type: 'point' }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.05, 1], [1, 1.05]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -2 },
  },
  {
    // The flare's glow on the ground.
    id: 'flare_glow', phase: 'telegraph', anchor: 'target', ...once, maxParticles: 2, bursts: [{ time: 0, count: 1 }],
    lifetime: T_IMPACT + 0.3, size: 0.7, rotation: [0, 360], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 0.6, material: 'glow', order: -1 },
  },
  plume('hit_smoke', 'plume'),
  plume('hit_smoke_ice', 'cold_plume'),
  // ---- the rounds ----
  // Burst times are relative to the owning phase. The last group starts after telegraph ends.
  ...(['telegraph', 'impact'] as const).map((phase): Emitter => ({
    // Hidden spotter: one per round, at a random point of the area; releases the round on birth and the hit on death.
    id: phase === 'telegraph' ? 'spotter' : 'spotter_late', phase, anchor: 'target', ...once, maxParticles: 32,
    bursts: LAUNCH.filter(time => (time < FLIGHT) === (phase === 'telegraph'))
      .map(time => ({ time: phase === 'telegraph' ? T_TRAVEL + time : time - FLIGHT, count: 1 })),
    lifetime: FLIGHT, size: 0.01, shape: { type: 'circle', radius: AREA }, space: 'world', colorOverLifetime: [],
    subEmitters: [
      { trigger: 'birth', emitter: 'round_trail' },
      { trigger: 'birth', emitter: 'round' },
      { trigger: 'death', emitter: 'hit_mark' },
      { trigger: 'death', emitter: 'hit_smoke' },
      { trigger: 'death', emitter: 'hit_smoke_ice' },
      { trigger: 'death', emitter: 'hit_glow' },
      { trigger: 'death', emitter: 'hit_kick' },
      { trigger: 'death', emitter: 'hit_kick_ice' },
      { trigger: 'death', emitter: 'hit_burst' },
      { trigger: 'death', emitter: 'hit_burst_ice' },
      { trigger: 'death', emitter: 'hit_fire' },
      { trigger: 'death', emitter: 'hit_core' },
      { trigger: 'death', emitter: 'hit_chips' },
      { trigger: 'death', emitter: 'hit_sparks' },
      { trigger: 'death', emitter: 'hit_flash' },
    ],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  })),
  {
    // A short ribbon behind each round: flame (fire) or frost vapour (ice), cooling toward its tail.
    id: 'round_trail', ...hit, maxParticles: 34, bursts: [{ time: 0, count: 1 }], speed: 0,
    lifetime: FLIGHT, size: 0.045, shape: { type: 'point' }, velocity: [0, V0, 0], gravity: G, colorOverLifetime: [],
    trail: { lifetime: 0.1, width: [[0, 1], [0.3, 0.7], [1, 0]], colorOverTrail: [{ t: 0, color: '#ffffff', a: 1 }, { t: 0.3, color: '#d0d0d0', a: 0.8 }, { t: 0.7, color: '#7a7a7a', a: 0.4 }, { t: 1, color: '#404040', a: 0 }], minVertexDistance: 0 },
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.6 },
  },
  {
    // The round: a white-hot tracer stretched along its fall, the brightest point in the air.
    id: 'round', ...hit, maxParticles: 34, bursts: [{ time: 0, count: 1 }], speed: 0,
    lifetime: FLIGHT, size: 0.06, shape: { type: 'point' }, velocity: [0, V0, 0], gravity: G, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.03, texture: 'spark', blend: 'additive', intensity: 3, order: 2 },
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
    // Ground glow under each hit: a short hot patch lying on the ground (never a disc in the air).
    id: 'hit_glow', ...hit, maxParticles: 34, bursts: [{ time: 0, count: 1 }], speed: 0,
    lifetime: 0.2, size: [0.55, 0.75], rotation: [0, 360], shape: { type: 'point' }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1.2, material: 'glow', order: -1 },
  },
  burst('hit_burst', 'burst'),
  burst('hit_burst_ice', 'frost'),
  burst('hit_fire', 'burst', true),
  {
    // Hit core: the white-hot flash at the contact point, the brightest value of each hit, two or three frames long.
    id: 'hit_core', ...hit, maxParticles: 34, bursts: [{ time: 0, count: 1 }], speed: 0,
    lifetime: [0.09, 0.12], size: [0.45, 0.6], shape: { type: 'point' }, velocity: [0, 0.4, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.6, material: 'glow', order: 2 },
  },
  kick('hit_kick', 'dustburst'),
  kick('hit_kick_ice', 'frostkick'),
  {
    // Debris (fire: dirt and stone; ice: ice chunks): small hard-faceted chips thrown up, arcing down and bouncing.
    id: 'hit_chips', ...hit, maxParticles: 240, bursts: [{ time: 0, count: 7 }], speed: [1.0, 2.0],
    lifetime: [0.8, 1.1], size: [0.05, 0.09], rotation3d: [[0, 360], [0, 360], [0, 360]], shape: { type: 'sphere', radius: 0.06 },
    velocity: [0, 2.6, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.3 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.85, 0.9], [1, 0.4]],
    render: { mode: 'mesh', mesh: CHIP, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Sparks (fire) or glints (ice): a dense, uneven spray of short streaks arcing down.
    id: 'hit_sparks', ...hit, maxParticles: 400, bursts: [{ time: 0, count: 12 }], speed: [1.5, 3.2],
    lifetime: [0.25, 0.5], size: [0.02, 0.035], shape: { type: 'sphere', radius: 0.05 },
    velocity: [0, 2.0, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.3 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 1.8, order: 1 },
  },
  {
    // Hit flash: a sharp star of short rays shot out flat along the ground, gone in two frames.
    id: 'hit_flash', ...hit, maxParticles: 360, bursts: [{ time: 0, count: 11 }], speed: [3, 5.5],
    lifetime: [0.05, 0.09], size: [0.07, 0.11], shape: { type: 'circle', radius: 0.02 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'additive', intensity: 2.4, order: 2 },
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
    // The procedural clips stay white: their brightness picks the element's ramp.
    burst: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.3 }] },
    frost: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: FROST }, { node: 'soft', distance: 0.3 }] },
    plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.3 }] },
    cold_plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: COLD_SMOKE }, { node: 'soft', distance: 0.3 }] },
    dustburst: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: DUST }, { node: 'soft', distance: 0.3 }] },
    frostkick: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: FROST_DUST }, { node: 'soft', distance: 0.3 }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.fire[e.id]! })),
  lights: [
    { id: 'flare', anchor: 'target', phase: 'telegraph', color: 'element', intensity: [[0, 1], [1, 1.5]], range: 3 },
    { id: 'hits', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 4], [0.14, 7], [0.24, 2], [0.4, 8], [0.58, 2], [0.8, 8], [1, 1.5]], range: 7 },
  ],
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.12, frequency: 24, seconds: 1.4 }] },
});