// projectile/missile, realistic (damage; fire and physical): a small rocket fired from `from` that climbs in an arc
// and dives onto `to`. Anticipation: the motor lights in the launcher, a hot ignition flash stretched along the launch
// and a gout of grey launch smoke blown back. Travel: a slim dark casing aimed along the flight; behind it a
// white-hot motor core and a short ragged exhaust flame (white-yellow, orange, dull red), and a thick smoke trail
// left hanging on the arc, that swells, sags and thins over about a second and a half. Fire: an incendiary round:
// burning drips fall off the trail, and it bursts into a turbulent fireball (procedural volumetric atlas
// textures/procedural/fireball_burst.png kept white, its brightness mapped to a blackbody ramp), with burning fragments
// that arc down and skip, embers, and a dark soot plume (textures/procedural/smoke_plume.png on a soot ramp). Physical: a kinetic round: a pale cold-grey trail; it hits
// with a one-frame white contact flash, a dense spray of metal sparks, dark angular debris that falls and bounces, and a tan dust
// burst (textures/procedural/debris_burst.png: ridged jets and chips) that rolls out and settles. Each element switches on its own layers; the others stay at zero alpha.
// No rings, no discs. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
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
const DUST_BURST = { file: 'textures/procedural/debris_burst.png' } as const;
/** Plume brightness -> warm soot greys (the plume stays darker than the fireball). */
const SOOT: Gradient = [
  { t: 0, color: '#1a1716', a: 1 },
  { t: 0.45, color: '#332d2a', a: 1 },
  { t: 1, color: '#5c5450', a: 1 },
];
/** Dust-burst brightness -> tan dust. */
const DUST: Gradient = [
  { t: 0, color: '#241e1a', a: 1 },
  { t: 0.45, color: '#4e4438', a: 1 },
  { t: 1, color: '#8c7c66', a: 1 },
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

const LAUNCH = 0.2;
const HIT = 1.0;
const T_LINGER = 1.25;
const END = 2.8;

const look = (p: Palette, el: 'fire' | 'physical'): Record<string, Gradient> => {
  const fire = el === 'fire';
  // Smoke: warm soot for the incendiary, pale cold grey for the kinetic round.
  const trail = fire ? '#57504b' : '#6c6c72';
  const dust = '#5e5244';
  // Exhaust flame: desaturated blackbody; the kinetic round burns a paler, whiter motor.
  const flame = fire
    ? g([[0, p[4], 1], [0.2, p[3], 0.95], [0.5, p[2], 0.8], [0.8, '#7a3418', 0.4], [1, '#3a2a24', 0]])
    : g([[0, '#fff8ec', 1], [0.25, '#ffd89a', 0.9], [0.55, '#d88a4a', 0.65], [0.85, '#6a5040', 0.3], [1, '#4a4038', 0]]);
  return {
    launch_smoke: g([[0, trail, 0], [0.08, trail, 0.7], [0.5, trail, 0.45], [1, trail, 0]]),
    launch_flash: g([[0, '#ffffff', 1], [0.4, p[4], 0.85], [1, p[3], 0]]),
    trail_smoke: g([[0, '#b0a090', 0], [0.06, trail, 0.62], [0.4, trail, 0.42], [1, trail, 0]]),
    exhaust: flame,
    exhaust_hot: g([[0, '#ffffff', 1], [0.5, p[4], 0.9], [1, p[3], 0]]),
    casing: g([[0, '#3a3430', 1], [1, '#3a3430', 1]]),
    nose: g([[0, '#6a625c', 1], [1, '#6a625c', 1]]),
    drips: only(fire, g([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 0.9], [1, p[1], 0]])),
    // Impact, both.
    hit_flash: g([[0, '#ffffff', 1], [0.4, p[4], 0.9], [1, p[3], 0]]),
    hit_back: g([[0, fire ? '#7a2a10' : '#5e4630', 0.9], [0.5, fire ? '#5a2a18' : '#4a3a2e', 0.5], [1, '#3a2e2a', 0]]),
    sparks: fire
      ? g([[0, p[4], 1], [0.15, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]])
      : g([[0, '#ffffff', 1], [0.1, '#fff0c8', 1], [0.35, '#f2b060', 1], [0.8, '#9a4a1c', 0.8], [1, '#6a3010', 0]]),
    // Fire: fireball, burning fragments, embers, soot.
    // The fireball plays the generated fire burst atlas kept white; its brightness picks the blackbody ramp (material
    // 'burst'), so the mass is turbulent: a white-yellow heart, dull orange licks and soot that rolls into the smoke.
    fireball: only(fire, w([[0, 0], [0.03, 1], [0.6, 0.95], [1, 0]])),
    fireball_b: only(fire, w([[0, 0], [0.05, 0.9], [0.6, 0.8], [1, 0]])),
    fragments: only(fire, g([[0, p[4], 1], [0.25, p[3], 1], [0.7, p[2], 0.8], [1, '#b0441c', 0]])),
    embers: only(fire, g([[0, p[4], 0], [0.1, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]])),
    soot: only(fire, w([[0, 0], [0.1, 0.85], [0.6, 0.7], [1, 0]])),
    // Physical: debris, dust.
    debris: only(!fire, g([[0, '#f2c98a', 1], [0.08, '#6a5848', 1], [0.75, '#4a3e34', 1], [1, '#4a3e34', 0]])),
    dust: only(!fire, w([[0, 0], [0.04, 1], [0.6, 0.85], [1, 0]])),
    dust_low: only(!fire, g([[0, dust, 0], [0.1, '#7a6a58', 0.65], [0.6, '#7a6a58', 0.35], [1, '#7a6a58', 0]])),
  };
};

const withJets = (l: Record<string, Gradient>) => ({ ...l, sparks_b: l.sparks!, sparks_c: l.sparks! });
const ELEMENTS = { fire: withJets(look(RAMPS.fire, 'fire')), physical: withJets(look(RAMPS.physical, 'physical')) };

/** Re-spawned every step on the projectile, so it rides the flight (aimed: local +X is the flight). */
const ride = { anchor: 'projectile' as const, aim: true, loop: true, rate: 90, bursts: [], maxParticles: 6, lifetime: 0.03, speed: 0, shape: { type: 'point' as const }, space: 'local' as const };
const one = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 2, bursts: [{ time, count: 1 }] });

/** Hot streaks thrown off the hit in one jet, arcing down and skipping on the ground. */
const jet = (id: string, count: number, v: Vec3, spread: [number, number], life: [number, number], size: [number, number]): Emitter => ({
  id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: count + 4, bursts: [{ time: 0, count }],
  lifetime: life, speed: spread, size, shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: v, gravity: 9.8,
  collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.3 }, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.5]],
  render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.2, order: 1 },
});

const emitters: Emitter[] = [
  // ---- residue first: smoke under everything ----
  {
    id: 'launch_smoke', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0.04, count: 6 }], maxParticles: 8,
    lifetime: [0.9, 1.2], speed: [0.15, 0.35], size: [0.35, 0.5], rotation: [0, 360], shape: { type: 'sphere', radius: 0.08 },
    space: 'world', velocity: [-0.35, 0.3, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.5]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // The smoke trail: puffs left hanging on the arc, swelling, sagging and thinning.
    id: 'trail_smoke', phase: 'travel', anchor: 'projectile', loop: true, rate: 80, bursts: [], maxParticles: 120,
    lifetime: [1.2, 1.5], speed: [0.02, 0.08], size: [0.16, 0.22], rotation: [0, 360], shape: { type: 'sphere', radius: 0.02 },
    space: 'world', velocity: [0, 0.12, 0], colorOverLifetime: [], noise: { strength: 0.06, frequency: 1, scrollSpeed: 0.3, octaves: 2 },
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 2.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Fire: a dark soot plume that climbs out of the fireball (procedural plume atlas, every frame once).
    id: 'soot', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0.1, count: 1 }, { time: 0.2, count: 1 }], maxParticles: 2,
    lifetime: [1.5, 1.7], speed: [0.05, 0.15], size: [1.3, 1.5], rotation: [-12, 12], shape: { type: 'sphere', radius: 0.12 },
    space: 'world', velocity: [0.12, 0.45, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.8], [0.4, 1], [1, 1.15]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume', order: -1 },
  },
  {
    // Physical: a sharp dust burst: ridged jets thrown up and out with chips, spreading into a low settling roll.
    id: 'dust', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0.01, count: 1 }], maxParticles: 1,
    lifetime: 1.4, speed: 0, size: 1.5, rotation: [-6, 6], shape: { type: 'point' },
    space: 'world', velocity: [0.05, 0.12, 0], colorOverLifetime: [],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: DUST_BURST, blend: 'alpha', intensity: 1, material: 'dustburst', order: -1 },
  },
  {
    id: 'dust_low', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0.1, count: 5 }], maxParticles: 6,
    lifetime: [1.1, 1.4], speed: [0.1, 0.3], size: [0.6, 0.75], rotation: [0, 360], shape: { type: 'sphere', radius: 0.12 },
    space: 'world', velocity: [-0.1, -0.1, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.3]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  // ---- launch ----
  {
    id: 'launch_flash', phase: 'anticipation', anchor: 'source', aim: true, ...one(0.06), lifetime: 0.12, size: 0.16,
    shape: { type: 'point' }, space: 'local', velocity: [0.3, 0.2, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.8]],
    render: { mode: 'stretched', stretch: 1.3, texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: 1 },
  },
  // ---- flight: exhaust flame, motor core, casing ----
  {
    id: 'exhaust', phase: 'travel', anchor: 'projectile', loop: true, rate: 140, bursts: [], maxParticles: 30,
    lifetime: [0.09, 0.15], speed: [0.05, 0.25], size: [0.13, 0.18], rotation: [0, 360], shape: { type: 'sphere', radius: 0.015 },
    space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.25]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.4, material: 'flame' },
  },
  {
    id: 'drips', phase: 'travel', anchor: 'projectile', loop: true, rate: 26, bursts: [], maxParticles: 30,
    lifetime: [0.4, 0.7], speed: [0.1, 0.4], size: [0.02, 0.03], shape: { type: 'sphere', radius: 0.03 }, space: 'world',
    gravity: 6, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.04, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  },
  {
    id: 'casing', phase: 'travel', ...ride, size: 0.06, velocity: [1, 0, 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.2, texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'nose', phase: 'travel', ...ride, size: 0.045, velocity: [1, 0, 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.2, order: 1 },
  },
  {
    // Motor core: white-hot, left just behind the casing (it lives a few steps where it was lit), the brightest point.
    id: 'exhaust_hot', phase: 'travel', anchor: 'projectile', loop: true, rate: 120, bursts: [], maxParticles: 12,
    lifetime: [0.04, 0.07], speed: 0, size: [0.08, 0.1], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.4, order: 2 },
  },
  // ---- impact ----
  {
    // Fire: a turbulent fireball (generated burst atlas, every frame once): it blooms, cools and rolls into soot.
    id: 'fireball', phase: 'impact', anchor: 'target', ...one(0), lifetime: 1.0, size: 1.5, rotation: [-15, 15],
    shape: { type: 'point' }, space: 'world', velocity: [0.1, 0.35, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.55], [0.2, 1], [1, 1.2]], textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1, material: 'burst', order: 2 },
  },
  {
    // A second, smaller lobe thrown up and forward a beat later, so the mass is lumpy and not one round ball.
    id: 'fireball_b', phase: 'impact', anchor: 'target', ...one(0.04), lifetime: 0.9, size: 1.0, rotation: [150, 200],
    shape: { type: 'point' }, space: 'world', velocity: [0.35, 0.75, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1], [1, 1.25]], textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1, material: 'burst', order: 2 },
  },
  {
    id: 'hit_back', phase: 'impact', anchor: 'target', ...one(), lifetime: 0.07, size: 0.42,
    shape: { type: 'point' }, space: 'world', velocity: [0.3, -0.3, 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.35, texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  },
  {
    // Contact flash: one frame, stretched a little along the dive at the contact point.
    id: 'hit_flash', phase: 'impact', anchor: 'target', ...one(), lifetime: 0.07, size: 0.36,
    shape: { type: 'point' }, space: 'world', velocity: [0.3, -0.3, 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.35, texture: 'soft_circle', blend: 'additive', intensity: 2.8, order: 3 },
  },
  jet('sparks', 22, [0.8, 2.8, 0.3], [0.6, 1.6], [0.3, 0.55], [0.026, 0.04]),
  jet('sparks_b', 14, [-1.8, 2.0, -0.4], [0.5, 1.8], [0.3, 0.6], [0.022, 0.034]),
  jet('sparks_c', 10, [0.1, -0.6, 0.8], [0.4, 1.0], [0.25, 0.5], [0.022, 0.03]),
  {
    // Fire: burning fragments thrown out, arcing down and skipping.
    id: 'fragments', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0.01, count: 9 }], maxParticles: 10,
    lifetime: [0.7, 1.0], speed: [1.0, 1.9], size: [0.04, 0.055], shape: { type: 'sphere', radius: 0.06 }, space: 'world',
    velocity: [0.2, 2.4, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  },
  {
    // Physical: dark angular debris, up at about 45 degrees, falling, bouncing once and settling.
    id: 'debris', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0.01, count: 18 }], maxParticles: 20,
    lifetime: [1.0, 1.2], speed: [0.9, 1.9], size: [0.07, 0.1], rotation: [0, 360], shape: { type: 'sphere', radius: 0.08 }, space: 'world',
    velocity: [0.05, 2.3, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.4, dampen: 0.5, lifetimeLoss: 0.7 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.8, 0.9], [1, 0.4]],
    // Angular chips: a short hard sliver at a random angle; one bounce takes most of their life.
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'embers', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0.1, count: 14 }], maxParticles: 16,
    lifetime: [0.9, 1.4], speed: [0.4, 1.1], size: [0.022, 0.032], shape: { type: 'sphere', radius: 0.3 }, space: 'world',
    velocity: [0.15, 0.9, 0], noise: { strength: 0.15, frequency: 1.5, scrollSpeed: 0.5, octaves: 2 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  },
];

export default defineEffect({
  id: 'projectile/missile',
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
  motion: { kind: 'arc', height: 0.55 },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, v]) => [k, { gradients: v }])),
  materials: {
    // Tintable cloud: a soft blob with warped, noise-eroded edges that break up as it ages.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 0.9, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.05], octaves: 3, seed: 5 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.3, edgeColor: '#4a3e38' },
      { node: 'soft', distance: 0.3 },
    ] },
    // The burst atlas: its brightness picks the blackbody ramp.
    burst: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.3 }] },
    // The plume and dust atlases: brightness (their baked top light) picks a soot or dust ramp.
    plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: SOOT }, { node: 'soft', distance: 0.3 }] },
    dustburst: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: DUST }, { node: 'soft', distance: 0.3 }] },
    // Flame puffs: lightly warped; no erosion (eroded flame went to black specks as it cooled).
    flame: { nodes: [
      { node: 'distortion', strength: 0.1, scale: 1.2, scroll: [0, 0.3] },
      { node: 'noise', scale: 0.6, scroll: [0, 0.2], octaves: 2, seed: 7 },
      { node: 'soft', distance: 0.3 },
    ] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.fire[e.id]! })),
  lights: [
    { id: 'motor', anchor: 'projectile', phase: 'travel', color: '#ffc890', intensity: [[0, 1.2], [1, 1.2]], range: 0.9 },
    { id: 'hit', anchor: 'target', phase: 'impact', color: '#ffc27a', intensity: [[0, 2], [0.4, 1], [1, 0]], range: 1.3 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.025, frequency: 24, seconds: 0.15 }] },
});
