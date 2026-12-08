// projectile/spread, realistic (damage; fire and physical): a shotgun-style fan of six small pellets fired from `from`
// toward `to`. Anticipation: the muzzle blast: a few ragged hot tongues of burning powder spat forward for a frame or
// two, a spray of powder sparks that fall away, a faint heat shimmer, and grey powder smoke blown forward out of the
// mouth (procedural lit plume textures/procedural/smoke_plume.png on a soot ramp) that hangs, swells and drifts.
// Travel: six pellets leave together (a few frames apart) on a fan that opens as they fly, each sagging a little under
// gravity: a small hot head stretched along its flight into a short streak, with a thin fading wake behind it (fire:
// incendiary pellets, white-yellow heads, orange streaks; physical: lead shot heated by the barrel, pale steel heads,
// a warm tan streak). Impact: each pellet peppers the target on its own: a one-frame contact flash, a short jet of
// sparks kicked back that falls and bounces (fire: embers; physical: metal sparks with a darker warm body), and a lit
// puff that rises and drifts for over a second (fire: a small torn flame lick of textures/procedural/fireball_burst.png
// on a blackbody ramp over a soot puff; physical: a tan dust puff and dark rock chips that arc down, land and shrink).
// Each element switches on its own layers; the others stay at zero alpha. No rings, no stars, no discs as flashes.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { reachSteps, STEP } from '../../../spec/src/bands';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<'fire' | 'physical', Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const only = (on: boolean, gr: Gradient): Gradient => (on ? gr : gr.map((k) => ({ ...k, a: 0 })));
const w = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const BURST = { file: 'textures/procedural/fireball_burst.png' } as const;
const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
/** Plume brightness -> warm soot greys (lit tops, shaded undersides), mid-dark. */
const SOOT: Gradient = [
  { t: 0, color: '#1e1a18', a: 1 },
  { t: 0.45, color: '#3a3330', a: 1 },
  { t: 1, color: '#6a625c', a: 1 },
];
/** Plume brightness -> tan dust. */
const DUST: Gradient = [
  { t: 0, color: '#241e1a', a: 1 },
  { t: 0.45, color: '#4e4438', a: 1 },
  { t: 1, color: '#706452', a: 1 },
];
/** Burst brightness -> desaturated blackbody: soot, deep red-brown, dull orange, pale yellow, white-yellow. */
const BLACKBODY: Gradient = [
  { t: 0, color: '#1c1816', a: 1 },
  { t: 0.12, color: '#2e2622', a: 1 },
  { t: 0.25, color: '#5a3220', a: 1 },
  { t: 0.4, color: '#a05a2a', a: 1 },
  { t: 0.58, color: '#e0a060', a: 1 },
  { t: 0.75, color: '#fbe0a8', a: 1 },
  { t: 0.9, color: '#fff6e4', a: 1 },
];

// Timeline (seconds).
const ANTIC = 0.1;
const FLIGHT = 0.42;
const TRAVEL = 0.47; // the last pellet lands at its launch time + FLIGHT
const IMPACT_END = 0.95;
const END = 2.3;
/** Rig throw (spec/render-rig.json from -> to): the pellets reach the target's plane after FLIGHT. */
const THROW = 2;
const SAG = 1.6;

/** The pellets: `deg` the angle off the line to `to` (+ up), `z` a sideways (depth) factor, `at` the launch time, `s` size. */
const PELLETS = [
  { deg: 1, z: 0.02, at: 0, s: 1.05 },
  { deg: -6, z: 0.1, at: 0.014, s: 0.95 },
  { deg: 7, z: -0.08, at: 0.006, s: 1 },
  { deg: -12, z: -0.05, at: 0.03, s: 0.9 },
  { deg: 12.5, z: 0.12, at: 0.022, s: 0.9 },
  { deg: -1.5, z: -0.14, at: 0.04, s: 0.85 },
] as const;

/** Launch velocity (aimed frame, +X at `to`) of a pellet that reaches the target's plane after FLIGHT, sagging under SAG. */
function velocityOf(deg: number, z: number): Vec3 {
  const n = reachSteps(FLIGHT);
  const T = n * STEP;
  const vx = THROW / T;
  // Semi-implicit Euler drop after n steps: SAG * STEP^2 * n(n+1)/2; lift the launch so the drop is made up.
  const lift = (SAG * STEP * STEP * n * (n + 1)) / 2 / T;
  return [vx, vx * Math.tan((deg * Math.PI) / 180) + lift, vx * z];
}

const look = (p: Palette, el: 'fire' | 'physical'): Record<string, Gradient> => {
  const fire = el === 'fire';
  const out: Record<string, Gradient> = {
    muzzle_smoke: w([[0, 0], [0.08, 0.8], [0.55, 0.6], [1, 0]]),
    haze: w([[0, 0], [0.2, 0.8], [0.6, 0.6], [1, 0]]),
    muzzle_flash: g([[0, '#ffffff', 1], [0.4, p[4], 0.85], [1, p[3], 0]]),
    muzzle_sparks: fire
      ? g([[0, p[4], 1], [0.15, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]])
      : g([[0, '#ffffff', 1], [0.1, '#ffe0a0', 1], [0.4, '#d07a34', 0.95], [1, '#6a3414', 0]]),
    // Impact, per pellet.
    hit_soot: only(fire, w([[0, 0], [0.1, 0.8], [0.55, 0.55], [1, 0]])),
    hit_dust: only(!fire, w([[0, 0], [0.08, 0.8], [0.55, 0.5], [1, 0]])),
    hit_puff: fire
      ? g([[0, '#a0583a', 0], [0.06, '#8a5a44', 0.75], [0.5, '#5e5450', 0.4], [1, '#5a5450', 0]])
      : g([[0, '#9a8268', 0], [0.06, '#7a6854', 0.8], [0.5, '#5a5046', 0.45], [1, '#56504a', 0]]),
    hit_flame: only(fire, w([[0, 0], [0.04, 1], [0.35, 0.85], [0.7, 0.2], [1, 0]])),
    hit_flash: g([[0, '#ffffff', 1], [0.4, p[4], 0.9], [1, p[3], 0]]),
    hit_sparks: fire
      ? g([[0, p[4], 1], [0.15, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]])
      : g([[0, '#ffffff', 1], [0.08, '#fff0c8', 1], [0.3, '#f0a050', 1], [0.75, '#8a3e14', 0.9], [1, '#5a2a10', 0]]),
    chips: only(!fire, g([[0, '#d8b88a', 1], [0.1, '#6e5e50', 1], [0.8, '#4a4038', 1], [1, '#4a4038', 0]])),
  };
  PELLETS.forEach((_, i) => {
    // The streak body: orange (fire) or warm steel-tan (physical), with a white-hot head drawn over its front.
    out[`pellet_${i}`] = fire
      ? g([[0, p[3], 1], [0.4, '#f8963a', 1], [1, '#e8782c', 1]])
      : g([[0, '#e0c49a', 1], [0.4, '#c8a478', 1], [1, '#b8946a', 1]]);
    out[`head_${i}`] = fire
      ? g([[0, '#ffffff', 1], [1, p[4], 1]])
      : g([[0, '#ffffff', 1], [1, '#fff4e0', 1]]);
  });
  return out;
};
const ELEMENTS = { fire: look(RAMPS.fire, 'fire'), physical: look(RAMPS.physical, 'physical') };

const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
const N = PELLETS.length;
/** Each pellet's landing (fired on its death where it stopped). */
const HIT_SUBS = ['hit_puff', 'hit_flame', 'hit_flash', 'hit_sparks', 'chips']
  .map((emitter) => ({ trigger: 'death' as const, emitter }));
/** The wake behind a pellet (t = 0 at the head): hot near it, cooling to a faint dark smoke line (times the pellet colour). */
const WAKE: Gradient = g([[0, '#ffffff', 1], [0.2, '#b07850', 0.85], [0.55, '#4a3a32', 0.5], [1, '#383030', 0]]);

/** One pellet: a world-space flight from the hand (aimed, so +X points at `to`), sagging, stretched into a streak. */
function pellet(i: number): Emitter {
  const d = PELLETS[i]!;
  return {
    id: `pellet_${i}`, phase: 'travel', anchor: 'source', aim: true, ...once(d.at), lifetime: FLIGHT, size: 0.075 * d.s,
    shape: { type: 'point' }, space: 'world', velocity: velocityOf(d.deg, d.z), gravity: SAG, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.1, 1], [1, 0.9]],
    trail: { lifetime: 0.2, width: [[0, 1], [0.4, 0.9], [1, 0.5]], colorOverTrail: WAKE, minVertexDistance: 0 },
    subEmitters: HIT_SUBS,
    render: { mode: 'stretched', stretch: 0.06, texture: 'soft_circle', blend: 'alpha', intensity: 1.6, order: 1 },
  };
}

/** The smoke the peppering leaves: a few large lit plume sprites over the whole hit spread (the procedural plume atlas,
 * every frame once), merging into one ragged bank that rises, shears off downwind and thins; `material` maps it. */
const bank = (id: string, material: string): Emitter => ({
  id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
  bursts: [{ time: 0.03, count: 2 }, { time: 0.12, count: 1 }, { time: 0.22, count: 1 }],
  lifetime: [1.5, 1.8], speed: [0.1, 0.3], size: [0.85, 1.15], rotation: [-60, 60], shape: { type: 'sphere', radius: 0.12 },
  space: 'world', velocity: [-0.32, 0.36, 0], noise: { strength: 0.1, frequency: 0.7, scrollSpeed: 0.3, octaves: 2 },
  colorOverLifetime: [], sizeOverLifetime: [[0, 0.45], [0.3, 1], [1, 1.55]],
  textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
  render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material, order: -1 },
});

const emitters: Emitter[] = [
  // ---- residue first: smoke under everything ----
  {
    // Powder smoke blown forward out of the mouth: a few large lit plume sprites slowing, swelling, rising and drifting.
    id: 'muzzle_smoke', phase: 'anticipation', anchor: 'source', aim: true, loop: false, rate: 0,
    bursts: [{ time: 0.02, count: 3 }, { time: 0.07, count: 2 }], maxParticles: 6,
    lifetime: [1.6, 2.0], speed: [0.35, 0.9], size: [0.42, 0.6], rotation: [-25, 25], shape: { type: 'cone', angle: 20, radius: 0.04 },
    space: 'world', velocity: [0.05, 0.22, 0], noise: { strength: 0.08, frequency: 0.8, scrollSpeed: 0.3, octaves: 2 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.35], [0.25, 1], [1, 1.5]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume', order: -1 },
  },
  bank('hit_soot', 'plume'),
  bank('hit_dust', 'dustplume'),
  {
    // Each hit's own puff: soot or dust knocked back off it, ragged (eroded cloud), gone into the bank in half a second.
    id: 'hit_puff', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 2 * N + 2, bursts: [{ time: 0, count: 2 }],
    lifetime: [0.45, 0.65], speed: [0.3, 0.7], size: [0.2, 0.28], rotation: [0, 360], shape: { type: 'sphere', radius: 0.03 },
    space: 'world', velocity: [-0.6, 0.25, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.4]],
    render: { mode: 'stretched', stretch: 0.25, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // A faint heat shimmer hanging at the mouth after the blast (one subtle quad).
    id: 'haze', phase: 'anticipation', anchor: 'source', aim: true, ...once(0.03), lifetime: 0.5, size: 0.55,
    shape: { type: 'point' }, space: 'world', velocity: [0.3, 0.12, 0], colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: -1 },
  },
  // ---- fire: a small torn flame lick at each hit, burning out into the soot puff ----
  {
    id: 'hit_flame', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 2 * N + 2, bursts: [{ time: 0, count: 2 }],
    lifetime: [0.5, 0.75], speed: [0.3, 0.9], size: [0.26, 0.5], rotation: [0, 360], shape: { type: 'sphere', radius: 0.04 },
    space: 'world', velocity: [-0.6, 0.45, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.25, 1], [1, 1.15]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'stretched', stretch: 0.3, texture: BURST, blend: 'alpha', intensity: 1.1, material: 'burst' },
  },
  // ---- muzzle ----
  {
    // Powder sparks spat out of the mouth in a narrow cone, falling away.
    id: 'muzzle_sparks', phase: 'anticipation', anchor: 'source', aim: true, loop: false, rate: 0,
    bursts: [{ time: 0.05, count: 14 }], maxParticles: 16,
    lifetime: [0.22, 0.4], speed: [1.4, 3], size: [0.018, 0.026], shape: { type: 'cone', angle: 18, radius: 0.02 },
    space: 'world', gravity: 6, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.035, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  },
  // ---- flight ----
  ...PELLETS.map((_, i) => pellet(i)),
  // The white-hot head of each pellet, riding the front of its streak (no trail, no hit of its own).
  ...PELLETS.map((_, i): Emitter => {
    const { trail: _t, subEmitters: _s, ...base } = pellet(i);
    return { ...base, id: `head_${i}`, size: 0.045 * PELLETS[i]!.s,
      render: { mode: 'stretched', stretch: 0.015, texture: 'soft_circle', blend: 'alpha', intensity: 1.8, order: 2 } };
  }),
  // ---- impact, per pellet ----
  {
    // A short jet of sparks (fire: embers) kicked back off each hit, arcing down and skipping on the ground.
    id: 'hit_sparks', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 8 * N + 4, bursts: [{ time: 0, count: 8 }],
    lifetime: [0.28, 0.55], speed: [0.8, 2.2], size: [0.02, 0.03], shape: { type: 'sphere', radius: 0.03 },
    space: 'world', velocity: [-1.3, 1.1, 0], gravity: 9.8, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.45]],
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.3 },
    render: { mode: 'stretched', stretch: 0.04, texture: 'soft_circle', blend: 'alpha', intensity: 1.25, order: 1 },
  },
  {
    // Physical: dark angular chips knocked off each hit, arcing down, bouncing once, shrinking out.
    id: 'chips', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: 3 * N + 2, bursts: [{ time: 0.01, count: 3 }],
    lifetime: [0.8, 1.1], speed: [0.6, 1.4], size: [0.055, 0.085], rotation: [0, 360], shape: { type: 'sphere', radius: 0.03 },
    space: 'world', velocity: [-0.7, 1.5, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.4 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.75, 0.9], [1, 0]],
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Muzzle flash: a few ragged hot tongues spat forward in a narrow cone, gone in two frames.
    id: 'muzzle_flash', phase: 'anticipation', anchor: 'source', aim: true, loop: false, rate: 0,
    bursts: [{ time: 0.04, count: 7 }], maxParticles: 8,
    lifetime: [0.07, 0.11], speed: [1.6, 3.4], size: [0.12, 0.2], rotation: [0, 360], shape: { type: 'cone', angle: 16, radius: 0.02 },
    space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'additive', intensity: 1.7, material: 'flash', order: 2 },
  },
  {
    // Contact flash at each hit: one small ragged hot blink.
    id: 'hit_flash', sub: true, anchor: 'target', loop: false, rate: 0, maxParticles: N + 2, bursts: [{ time: 0, count: 1 }],
    lifetime: 0.07, speed: 0, size: [0.16, 0.22], rotation: [0, 360], shape: { type: 'point' }, space: 'world',
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.2, material: 'flash', order: 2 },
  },
];

export default defineEffect({
  id: 'projectile/spread',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: ANTIC },
    { name: 'travel', start: ANTIC, end: ANTIC + TRAVEL },
    { name: 'impact', start: ANTIC + TRAVEL, end: IMPACT_END },
    { name: 'linger', start: IMPACT_END, end: END },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, v]) => [k, { gradients: v }])),
  materials: {
    // Tintable cloud: a soft blob with warped, noise-eroded edges that break up as it ages.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.26, scale: 1.1, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.9, scroll: [0, 0.05], octaves: 3, seed: 5 },
      { node: 'dissolve', from: 0.05, to: 0.4, edge: 0.3, edgeColor: '#4a3e38' },
      { node: 'soft', distance: 0.3 },
    ] },
    // The plume atlases: brightness (their baked top light) picks a soot or dust ramp.
    plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.3 }] },
    dustplume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: DUST }, { node: 'soft', distance: 0.3 }] },
    // The burst atlas: its brightness picks the blackbody ramp.
    burst: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.3 }] },
    // Ragged flash: a warped soft sprite, so it is never a clean disc.
    flash: { nodes: [{ node: 'distortion', strength: 0.16, scale: 1.1, scroll: [0, 0] }, { node: 'soft', distance: 0.2 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.008, scale: 3, scroll: [0.6, 0.3], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.fire[e.id]! })),
  lights: [
    { id: 'muzzle', anchor: 'source', phase: 'anticipation', color: '#ffc890', intensity: [[0, 0], [0.4, 1.4], [1, 0.2]], range: 1.1 },
    { id: 'hit', anchor: 'target', phase: 'impact', color: '#ffc27a', intensity: [[0, 1.4], [0.4, 0.6], [1, 0]], range: 1.1 },
  ],
  feel: { hitstop: { seconds: 0.03 }, shake: [{ phase: 'impact', amplitude: 0.015, frequency: 24, seconds: 0.1 }] },
});
