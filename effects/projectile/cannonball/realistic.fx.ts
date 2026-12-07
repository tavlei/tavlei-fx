// projectile/cannonball, realistic (damage; fire and physical): a heavy iron ball fired from `from` on a low, flat arc
// that slams into `to`. Anticipation: the cannon fires: a short hot muzzle flash stretched along the shot and a gout of
// grey powder smoke blown forward out of the mouth that hangs and drifts. Travel: a dark iron ball with a crisp edge,
// a cooler grey sheen on its upper front and a small white glint, still carrying the heat of the barrel: a hot glow
// trails off its back edge (fire: a dull red-orange heated shot; physical: a faint warm glow), a short grey smoke trail
// left behind it, a faint heat-haze quad riding it, and embers (fire) or a few metal sparks (physical) shed off it. Impact
// (a slam, not a splat): the ball buries itself in the hit under a one-frame hot burst of uneven shards around a small
// core; a low skirt of ragged dust sheets kicked out sideways; then fire: a torn fireball of several overlapping,
// stretched sheets (procedural textures/procedural/fireball_burst.png kept white, luma to a blackbody ramp), embers and
// burning fragments that arc down, and a soot plume; physical: dense jets of metal sparks, angular rock
// chips (textures/procedural/rock_chips.png) that arc down and bounce once, and a tan dust cloud that rolls up and
// settles. Smoke outlives the hit by more than a second. Each element switches on its own layers; the others stay at
// zero alpha. No rings, no discs as flashes. Numbers are art, tuned by eye on the factory renders; none is a target.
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
/** Procedural volumetric 8x8 atlas (white, padded cells, one-shot): the fireball. */
const BLAST = { file: 'textures/procedural/fireball_burst.png' } as const;
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
/** Burst brightness -> a hot blackbody (even mid values burn orange-yellow; the soot is the smoke layer's job). */
const BLACKBODY: Gradient = [
  { t: 0, color: '#3a2a20', a: 1 },
  { t: 0.03, color: '#7a3418', a: 1 },
  { t: 0.06, color: '#c85c1c', a: 1 },
  { t: 0.1, color: '#f6a044', a: 1 },
  { t: 0.16, color: '#ffd890', a: 1 },
  { t: 0.25, color: '#fff4dc', a: 1 },
  { t: 0.36, color: '#ffffff', a: 1 },
];

const FIRE_T = 0.12;
const HIT = 0.86;
const T_LINGER = 1.1;
const END = 2.4;
const BALL = 0.3;

const look = (p: Palette, el: 'fire' | 'physical'): Record<string, Gradient> => {
  const fire = el === 'fire';
  const smoke = '#5a5450';
  const dust = '#54493e';
  return {
    muzzle_smoke: g([[0, '#8a827a', 0], [0.06, '#7a726a', 0.75], [0.45, smoke, 0.5], [1, smoke, 0]]),
    trail_smoke: g([[0, '#8a8078', 0], [0.08, '#6e6862', 0.55], [0.45, smoke, 0.35], [1, smoke, 0]]),
    haze: w([[0, 0], [0.3, 0.8], [0.7, 0.8], [1, 0]]),
    hit_smoke: fire
      ? g([[0, '#5a4e48', 0], [0.12, '#544a44', 0.8], [0.5, '#5a524c', 0.55], [1, '#625c58', 0]])
      : g([[0, dust, 0], [0.08, '#62564a', 0.8], [0.5, dust, 0.55], [1, '#5e5852', 0]]),
    // The heat the ball carries out of the barrel, trailing off its back edge.
    heat: fire
      ? g([[0, p[3], 0.9], [0.3, p[2], 0.7], [1, p[1], 0]])
      : g([[0, '#ffd8a0', 0.45], [0.4, '#c88a4a', 0.3], [1, '#6e5a4a', 0]]),
    muzzle_flash: g([[0, '#ffffff', 1], [0.4, p[4], 0.85], [1, p[3], 0]]),
    shed: fire
      ? g([[0, p[4], 1], [0.3, p[3], 1], [0.75, p[2], 0.9], [1, p[1], 0]])
      : g([[0, '#ffffff', 1], [0.15, '#ffe0a0', 1], [0.5, '#d07a34', 0.9], [1, '#7a3a16', 0]]),
    ball: g([[0, '#2a2726', 1], [1, '#2a2726', 1]]),
    sheen: g([[0, '#77706a', 0.6], [1, '#77706a', 0.6]]),
    glint: g([[0, '#fff6e8', 1], [1, '#fff6e8', 1]]),
    // Impact.
    hit_flash: g([[0, '#ffffff', 1], [0.4, p[4], 0.9], [1, p[3], 0]]),
    heart: only(fire, g([[0, '#ffffff', 1], [0.45, '#fff4d0', 1], [0.75, '#ffc060', 0.75], [1, '#d06a20', 0]])),
    fireball: only(fire, w([[0, 1], [0.35, 0.9], [0.65, 0.35], [1, 0]])),
    dust: fire
      ? g([[0, '#6a5e54', 0], [0.06, '#5e544c', 0.6], [0.5, '#5a524c', 0.4], [1, '#5a524c', 0]])
      : g([[0, '#9a8268', 0], [0.06, '#86745e', 0.75], [0.5, '#6a5c4c', 0.5], [1, '#5e5650', 0]]),
    hit_core: g([[0, '#ffffff', 1], [0.5, p[4], 0.8], [1, p[3], 0]]),
    fragments: only(fire, g([[0, p[4], 1], [0.25, p[3], 1], [0.7, p[2], 0.85], [1, '#8a3a1c', 0]])),
    embers: only(fire, g([[0, p[4], 0], [0.1, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]])),
    sparks: fire
      ? g([[0, p[4], 1], [0.15, p[3], 1], [0.6, p[2], 0.9], [1, p[1], 0]])
      : g([[0, '#ffffff', 1], [0.08, '#ffe0a0', 1], [0.3, '#e08a3a', 1], [0.7, '#8a3e14', 0.9], [1, '#5a2a10', 0]]),
    hit_puff: fire
      ? g([[0, '#a0583a', 0], [0.05, '#8a5038', 0.85], [0.5, '#5a4a42', 0.5], [1, '#5a524c', 0]])
      : g([[0, '#9a8268', 0], [0.05, '#806c58', 0.85], [0.5, '#5e5246', 0.5], [1, '#5e5852', 0]]),
    chips: only(!fire, g([[0, '#d8b88a', 1], [0.1, '#6e5e50', 1], [0.85, '#4a4038', 1], [1, '#4a4038', 0]])),
  };
};

const withJets = (l: Record<string, Gradient>) => ({ ...l, sparks_b: l.sparks!, sparks_c: l.sparks! });
const ELEMENTS = { fire: withJets(look(RAMPS.fire, 'fire')), physical: withJets(look(RAMPS.physical, 'physical')) };

/** Re-spawned every step on the projectile, so it rides the flight (aimed: local +X is the flight). */
const ride = { phase: 'travel' as const, anchor: 'projectile' as const, aim: true, loop: true, rate: 90, bursts: [], maxParticles: 6, lifetime: 0.03, speed: 0, shape: { type: 'point' as const }, space: 'local' as const };
const one = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 2, bursts: [{ time, count: 1 }] });

/** Hot streaks thrown off the hit in one jet, arcing down and skipping on the ground. */
const jet = (id: string, count: number, v: Vec3, spread: [number, number], life: [number, number], size: [number, number]): Emitter => ({
  id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: count + 4, bursts: [{ time: 0, count }],
  lifetime: life, speed: spread, size, shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: v, gravity: 9.8,
  collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.3 }, colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.5]],
  render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.2, order: 1 },
});

const emitters: Emitter[] = [
  // ---- residue first: smoke under everything ----
  {
    // Powder smoke blown forward out of the cannon mouth, slowing, swelling and hanging.
    id: 'muzzle_smoke', phase: 'anticipation', anchor: 'source', aim: true, loop: false, rate: 0, bursts: [{ time: 0.02, count: 11 }, { time: 0.06, count: 6 }], maxParticles: 18,
    lifetime: [1.1, 1.5], speed: [0.4, 1.5], size: [0.2, 0.38], shape: { type: 'cone', angle: 22, radius: 0.05 },
    space: 'world', velocity: [0, 0.18, 0], noise: { strength: 0.08, frequency: 1, scrollSpeed: 0.3, octaves: 2 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.35], [0.25, 1], [1, 1.7]],
    render: { mode: 'stretched', stretch: 0.35, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // A short smoke trail left on the arc, swelling and thinning.
    // Wisps stretched back along the wake (dragged by the air), many and overlapping, so it reads as one ragged stream.
    id: 'trail_smoke', phase: 'travel', anchor: 'projectile', loop: true, rate: 110, bursts: [], maxParticles: 110,
    lifetime: [0.6, 0.85], speed: [0.02, 0.1], size: [0.12, 0.2], shape: { type: 'sphere', radius: 0.03 },
    space: 'world', velocity: [-0.35, 0.1, 0], colorOverLifetime: [], noise: { strength: 0.06, frequency: 1, scrollSpeed: 0.3, octaves: 2 },
    sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 2.1]],
    render: { mode: 'stretched', stretch: 0.4, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Soot (fire) or dust (physical) rolling up out of the hit, hanging, thinning out last.
    // Many overlapping, rising tongues of varied size (stretched up by their rise), one ragged mass, no single puffs.
    id: 'hit_smoke', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0.03, count: 12 }, { time: 0.12, count: 7 }, { time: 0.24, count: 4 }], maxParticles: 24,
    lifetime: [1.1, 1.45], speed: [0.15, 0.55], size: [0.32, 0.7], shape: { type: 'sphere', radius: 0.2 },
    space: 'world', velocity: [0.2, 0.6, 0], noise: { strength: 0.12, frequency: 0.8, scrollSpeed: 0.3, octaves: 2 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.5]],
    render: { mode: 'stretched', stretch: 0.3, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Faint heat haze riding the ball (screen-space shimmer, subtle).
    id: 'haze', ...ride, size: 0.55, velocity: [-1, 0, 0], colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'heat_haze', order: -1 },
  },
  // ---- flight ----
  {
    // The barrel's heat trailing off the back of the ball: lagging glow puffs, so the back edge glows, the front does not.
    id: 'heat', phase: 'travel', anchor: 'projectile', loop: true, rate: 110, bursts: [], maxParticles: 16,
    lifetime: [0.05, 0.08], speed: 0, size: [0.3, 0.36], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.3 },
  },
  {
    // Embers (fire) or metal sparks (physical) shed off the hot ball, falling behind it.
    id: 'shed', phase: 'travel', anchor: 'projectile', loop: true, rate: 34, bursts: [], maxParticles: 24,
    lifetime: [0.3, 0.5], speed: [0.2, 0.7], size: [0.018, 0.026], shape: { type: 'sphere', radius: 0.1 }, space: 'world',
    velocity: [-0.4, 0.2, 0], gravity: 5, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  },
  // The ball: a crisp dark iron disc, a cooler sheen up front and top, a small glint.
  { id: 'ball', ...ride, size: BALL, velocity: [0.3, 0, 0], colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 } },
  { id: 'sheen', ...ride, size: BALL * 0.62, velocity: [1.8, 2.2, 0], colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 2 } },
  { id: 'glint', ...ride, size: 0.05, velocity: [3.2, 3.8, 0], colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.6, order: 3 } },
  // ---- fire: muzzle flash ----
  {
    // Muzzle flash: a few ragged tongues of burning powder spat forward in a narrow cone, gone in two frames.
    id: 'muzzle_flash', phase: 'anticipation', anchor: 'source', aim: true, loop: false, rate: 0, bursts: [{ time: 0.06, count: 10 }], maxParticles: 12,
    lifetime: [0.06, 0.1], speed: [2, 4], size: [0.15, 0.24], rotation: [0, 360], shape: { type: 'cone', angle: 14, radius: 0.02 },
    space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.5]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'additive', intensity: 1.7, material: 'flash', order: 3 },
  },
  // ---- impact ----
  {
    // Fire: the hot shot bursts into a torn fireball: several overlapping sheets of the explosion clip (every frame once),
    // of varied size and turn, stretched along their own throw, so the burst has a ragged, uneven outline, never one ball.
    // Short-lived: it burns out into the soot tongues of hit_smoke instead of rolling on as a dense round cloud.
    id: 'fireball', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0.02, count: 5 }, { time: 0.06, count: 3 }], maxParticles: 9,
    lifetime: [0.45, 0.7], speed: [0.8, 1.7], size: [0.42, 0.85], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.22 }, space: 'world', velocity: [-0.1, 0.35, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.2, 1], [1, 1.2]], textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'stretched', stretch: 0.3, texture: BLAST, blend: 'alpha', intensity: 1.25, material: 'burst', order: 1 },
  },
  {
    // Fire: the white-yellow heart of the fireball, a few warped hot blobs inside the sheets, cooling to orange.
    id: 'heart', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4, bursts: [{ time: 0.01, count: 3 }],
    lifetime: [0.38, 0.52], speed: [0.1, 0.35], size: [0.26, 0.4], rotation: [0, 360], shape: { type: 'sphere', radius: 0.1 }, space: 'world',
    velocity: [-0.1, 0.4, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.8], [0.4, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1.3, material: 'flash', order: 2 },
  },
  {
    // A puff of hot dust and smoke punched out of the hit at once, so the slam has mass on a light ground too.
    id: 'hit_puff', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count: 9 }], maxParticles: 10,
    lifetime: [0.5, 0.75], speed: [0.6, 1.4], size: [0.36, 0.56], shape: { type: 'sphere', radius: 0.1 },
    space: 'world', velocity: [-0.5, 0.3, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.3]],
    render: { mode: 'stretched', stretch: 0.25, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  },
  jet('sparks', 28, [-1.6, 2.6, 0.3], [0.6, 1.8], [0.3, 0.55], [0.034, 0.05]),
  jet('sparks_b', 18, [0.9, 2.2, -0.5], [0.5, 1.6], [0.3, 0.5], [0.03, 0.044]),
  jet('sparks_c', 12, [-0.6, -0.4, 0.9], [0.4, 1.1], [0.25, 0.45], [0.026, 0.036]),
  {
    // Fire: burning fragments of the hit thrown out, arcing down and skipping.
    id: 'fragments', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0.01, count: 9 }], maxParticles: 10,
    lifetime: [0.7, 1.0], speed: [1.0, 1.8], size: [0.035, 0.05], shape: { type: 'sphere', radius: 0.06 }, space: 'world',
    velocity: [-0.4, 2.3, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.2 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  },
  {
    // Fire: embers drifting up off the fireball.
    id: 'embers', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0.1, count: 14 }], maxParticles: 16,
    lifetime: [0.9, 1.3], speed: [0.4, 1.0], size: [0.02, 0.03], shape: { type: 'sphere', radius: 0.28 }, space: 'world',
    velocity: [0, 0.9, 0], noise: { strength: 0.15, frequency: 1.5, scrollSpeed: 0.5, octaves: 2 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.03, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, order: 1 },
  },
  {
    // Physical: angular rock chips knocked out of the hit (one random chip each), arcing down, bouncing once.
    id: 'chips', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0.01, count: 16 }], maxParticles: 18,
    lifetime: [0.9, 1.2], speed: [0.8, 1.9], size: [0.08, 0.14], rotation: [0, 360], shape: { type: 'sphere', radius: 0.08 },
    space: 'world', velocity: [-0.5, 2.3, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.35, dampen: 0.6, lifetimeLoss: 0.5 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.85, 0.9], [1, 0.4]],
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Contact flash: uneven hot shards thrown out of the contact point for a frame or two, around a small core.
    id: 'hit_flash', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count: 8 }], maxParticles: 9,
    lifetime: [0.05, 0.1], speed: [2.5, 6], size: [0.1, 0.22], shape: { type: 'sphere', radius: 0.04 }, space: 'world',
    velocity: [-0.6, 0.8, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.8], [0.3, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'soft_circle', blend: 'additive', intensity: 2.4, material: 'flash', order: 3 },
  },
  {
    id: 'hit_core', phase: 'impact', anchor: 'target', ...one(), lifetime: 0.07, size: 0.16, rotation: [0, 360],
    shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2.6, material: 'flash', order: 3 },
  },
  {
    // Ground dust skirt: ragged dust sheets kicked out low and sideways from the hit, stretched along their throw,
    // eroded at the edges, settling and thinning (no atlas: no flat-bottomed slab).
    id: 'dust', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0.01, count: 9 }, { time: 0.08, count: 5 }], maxParticles: 15,
    lifetime: [0.9, 1.3], speed: [0.5, 1.2], size: [0.26, 0.46], shape: { type: 'sphere', radius: 0.1 },
    space: 'world', velocity: [0, 0.15, 0], noise: { strength: 0.1, frequency: 0.9, scrollSpeed: 0.3, octaves: 2 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.5]],
    render: { mode: 'stretched', stretch: 0.5, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
];

export default defineEffect({
  id: 'projectile/cannonball',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: FIRE_T },
    { name: 'travel', start: FIRE_T, end: HIT },
    { name: 'impact', start: HIT, end: T_LINGER },
    { name: 'linger', start: T_LINGER, end: END },
  ],
  motion: { kind: 'arc', height: 0.3 },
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
    // The burst atlas: its brightness picks the blackbody ramp.
    burst: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: BLACKBODY }, { node: 'soft', distance: 0.3 }] },
    // Ragged flash: a warped soft sprite, so it is never a clean disc.
    flash: { nodes: [{ node: 'distortion', strength: 0.16, scale: 1.1, scroll: [0, 0] }, { node: 'soft', distance: 0.2 }] },
    heat_haze: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.008, scale: 3, scroll: [0.6, 0.3], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.fire[e.id]! })),
  lights: [
    { id: 'muzzle', anchor: 'source', phase: 'anticipation', color: '#ffc890', intensity: [[0, 0], [0.3, 1.6], [1, 0.3]], range: 1.2 },
    { id: 'ball', anchor: 'projectile', phase: 'travel', color: 'element', intensity: [[0, 0.4], [1, 0.25]], range: 0.7 },
    { id: 'hit', anchor: 'target', phase: 'impact', color: '#ffc27a', intensity: [[0, 2.2], [0.4, 0.9], [1, 0]], range: 1.4 },
  ],
  feel: { hitstop: { seconds: 0.04 }, shake: [{ phase: 'impact', amplitude: 0.03, frequency: 22, seconds: 0.16 }] },
});
