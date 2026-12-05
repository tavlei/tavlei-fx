// projectile/bouncing, realistic: a ball dropped from the hand that bounces three times along the ground to the target
// (damage intensity). The ball is a real physics particle: thrown along the flight at the projectile's speed, pulled by
// gravity and bounced off the ground plane (FXIR collision), so its arcs and ground contacts are physical and it rises
// back to the target height at the end. Every ball layer shares the same spawn and physics, so they move as one body;
// a tapered streak ribbon (FXIR trail) draws the arc path behind it. At each contact (timed to the bounce) the ground
// takes a small hit: a puff, a spray thrown up off the ground and a mark that stays. Element looks: fire is a burning
// ember with flame licks, embers and scorch marks; lightning a crackling knot (generated electric-arc loop, Kandinsky 6
// Lite video, textures/flipbooks/k6lite/electric_arc_c_s702.png) with sparks and burn marks; ice a frosted ball with
// shards and frost patches; poison a gas glob with green drops and splats; water a glossy drop with splashes and wet
// spots. Puffs and gas are soft blobs with warped, noise-eroded edges (a tintable material), tinted per element.
// On hit: a flash, a burst puff and a spray that falls and settles. Numbers are art, tuned by eye on the renders;
// none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
};
const ARC = { file: 'textures/flipbooks/k6lite/electric_arc_c_s702.png' } as const;
/** The arc atlas: 64 frames at 28.981 fps (its provenance), a seamless loop. */
const ARC_FPS = 28.981;
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const only = (el: string, els: string[], gr: Gradient): Gradient => (els.includes(el) ? gr : gr.map((k) => ({ ...k, a: 0 })));

// Flight: the ball leaves the hand at the flight height H (rig: 1 m over the ground), falls, and bounces elastically.
// Fall time FALL, so contacts come at FALL, 3·FALL, 5·FALL and it is back at H over the target at 6·FALL.
const LAUNCH = 0.04;
const FALL = 0.175;
const FLIGHT = 6 * FALL;
const HIT = LAUNCH + FLIGHT;
const H = 1;
const GRAVITY = (2 * H) / (FALL * FALL);
/** Rig distance from `from` to `to` (2 m); the ball's forward speed matches the projectile's, so contacts sit under it. */
const SPAN = 2;
const contacts = [FALL, 3 * FALL, 5 * FALL];

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const hot = el === 'fire' || el === 'lightning';
  // Puff tint: ash, ozone haze, frost mist, green gas, white spray.
  const puff = { fire: '#48403c', lightning: '#3c3c5a', ice: '#3a6a92', poison: '#4c7a1c', water: '#3e7ab4' }[el]!;
  const mark = { fire: '#1c1412', lightning: '#16142a', ice: '#4a7ea0', poison: '#2e4a10', water: '#0e2a4a' }[el]!;
  return {
    mark: g([[0, mark, 0], [0.04, mark, 0], [0.06, mark, el === 'ice' ? 0.6 : 0.7], [0.8, mark, el === 'ice' ? 0.5 : 0.55], [1, mark, 0]]),
    contact_puff: g([[0, puff, 0], [0.05, puff, 0], [0.1, puff, 0.9], [0.5, puff, 0.55], [1, puff, 0]]),
    vapour: g([[0, puff, 0.7], [0.85, puff, 0.7], [1, puff, 0]]),
    // Water: spray that falls out of the air fast; the others hang.
    hit_puff: el === 'fire'
      ? g([[0, p[3], 0], [0.04, p[2], 1], [0.12, p[1], 1], [0.3, puff, 0.95], [0.6, puff, 0.7], [0.85, puff, 0.25], [1, puff, 0]])
      : el === 'water' || el === 'ice'
      ? g([[0, puff, 0], [0.05, puff, 1], [0.35, puff, 0.85], [0.65, puff, 0], [1, puff, 0]])
      : g([[0, puff, 0], [0.05, puff, 1], [0.45, puff, 0.85], [0.8, puff, 0.3], [1, puff, 0]]),
    body: g([[0, el === 'fire' ? p[1] : el === 'lightning' ? p[1] : p[2], 0], [0.03, el === 'fire' || el === 'lightning' ? p[1] : p[2], 0.95], [0.97, hot ? p[1] : p[2], 0.95], [1, p[2], 0]]),
    shade: only(el, ['ice', 'poison', 'water'], g([[0, p[1], 0], [0.03, p[1], 0.8], [0.97, p[1], 0.8], [1, p[1], 0]])),
    licks: only(el, ['fire', 'poison'], el === 'fire'
      ? g([[0, p[3], 0], [0.03, p[3], 0.9], [0.97, p[3], 0.9], [1, p[3], 0]])
      : g([[0, p[3], 0], [0.03, p[2], 0.7], [0.97, p[2], 0.7], [1, p[2], 0]])),
    arcs: only(el, ['lightning'], g([[0, '#ffffff', 0], [0.03, '#ffffff', 1], [0.97, '#ffffff', 1], [1, '#ffffff', 0]])),
    core: g([[0, p[4], 0], [0.03, p[4], hot ? 1 : 0.8], [0.97, p[4], hot ? 1 : 0.8], [1, p[4], 0]]),
    glow: g([[0, p[3], 0], [0.03, p[3], hot ? 0.5 : 0.18], [0.97, p[3], hot ? 0.35 : 0.18], [1, p[3], 0]]),
    streak: g([[0, p[2], 0.85], [0.9, p[2], 0.85], [1, p[2], 0]]),
    streak_core: g([[0, p[4], 0.9], [0.92, p[4], 0.9], [1, p[4], 0]]),
    contact_flash: g([[0, p[4], 0], [0.08, p[4], 0], [0.15, p[3], hot ? 0.9 : 0.5], [1, p[2], 0]]),
    // Spray off the ground: hot sparks (fire, lightning) or alpha drops and shards (ice, poison, water).
    spray_hot: only(el, ['fire', 'lightning'], g([[0, p[4], 0], [0.1, p[4], 0], [0.15, p[4], 1], [0.6, p[3], 1], [1, p[2], 0]])),
    spray_drops: only(el, ['ice', 'poison', 'water'], g([[0, p[3], 0], [0.1, p[3], 0], [0.15, p[3], 1], [0.6, p[2], 1], [1, p[2], 0]])),
    // Hot elements flash hard; the wet and frozen ones only glint (their spray carries the hit).
    hit_flash: hot ? g([[0, p[4], 1], [0.5, p[3], 0.7], [1, p[2], 0]]) : g([[0, p[4], 0.8], [0.3, p[3], 0.3], [0.6, p[2], 0], [1, p[2], 0]]),
    hit_hot: only(el, ['fire', 'lightning'], g([[0, p[4], 1], [0.4, p[3], 1], [1, p[2], 0]])),
    hit_drops: only(el, ['ice', 'poison', 'water'], g([[0, p[3], 1], [0.5, p[2], 1], [1, p[1], 0]])),
    hit_arcs: only(el, ['lightning'], g([[0, '#ffffff', 1], [0.6, '#ffffff', 0.8], [1, '#ffffff', 0]])),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;

/** A ball layer: one particle thrown at launch with the ball's physics (all ball layers move as one body). */
const ball = (o: Pick<Emitter, 'id' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  phase: 'travel', anchor: 'projectile', aim: true, loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1,
  lifetime: FLIGHT + 0.03, speed: 0, shape: { type: 'point' }, space: 'world', velocity: [SPAN / FLIGHT, 0, 0],
  gravity: GRAVITY, collision: { plane: 'ground', bounce: 1, dampen: 0, lifetimeLoss: 0 }, colorOverLifetime: [], ...o,
});
/** A contact layer: emitted on the projectile (right over the ball) at each contact and driven straight down to the
 * ground in one or two steps (hidden until it lands): `bounce` sets what it keeps going up. */
const contact = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>, count = 1, bounce = 0, dampen = 1): Emitter => ({
  phase: 'travel', anchor: 'projectile', loop: false, rate: 0, speed: 0, maxParticles: 3 * count,
  bursts: contacts.map((time) => ({ time: time - 0.02, count })), shape: { type: 'point' }, space: 'world',
  velocity: [0, -60, 0], collision: { plane: 'ground', bounce, dampen, lifetimeLoss: 0 }, colorOverLifetime: [], ...o,
});

// Draw order: marks under everything (-2); puffs (-1); ball and ribbons; flashes and sparks on top (1).
const emitters: Emitter[] = [
  contact({
    // Mark: scorch / burn / frost / splat / wet spot left at each contact, stays to the end.
    id: 'mark', lifetime: 2.0 - LAUNCH - FALL, size: 0.5, rotation: [0, 360],
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2 },
  }),
  contact({
    // Puff kicked up at each contact: ash, ozone haze, frost mist, gas or spray, rising and hanging.
    id: 'contact_puff', lifetime: [0.8, 1.1], size: [0.3, 0.45], rotation: [0, 360], gravity: -0.8,
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.5]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  }, 2, 0, 0.9),
  {
    // Hit: a burst puff where the ball strikes, hanging and drifting up.
    id: 'hit_puff', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4,
    lifetime: [0.9, 1.1], speed: [0.3, 0.6], size: [0.45, 0.6], bursts: [{ time: 0, count: 4 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 0.4, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.15]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  ball({
    // Vapour ribbon: smoke, haze, mist, gas or spray left along the arc path.
    id: 'vapour', size: 0.24,
    trail: { lifetime: 0.4, width: [[0, 1], [1, 1.4]], colorOverTrail: g([[0, '#ffffff', 0.8], [0.5, '#ffffff', 0.4], [1, '#ffffff', 0]]), minVertexDistance: 0 },
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  ball({
    id: 'streak', size: 0.1,
    trail: { lifetime: 0.25, width: [[0, 1], [1, 0.8]], colorOverTrail: g([[0, '#ffffff', 1], [0.5, '#ffffff', 0.7], [1, '#ffffff', 0.1]]), minVertexDistance: 0 },
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  ball({
    id: 'streak_core', size: 0.04,
    trail: { lifetime: 0.15, width: [[0, 1], [1, 0.8]], colorOverTrail: g([[0, '#ffffff', 1], [1, '#ffffff', 0]]), minVertexDistance: 0 },
    render: { mode: 'billboard', texture: 'streak', blend: 'additive', intensity: 1.6 },
  }),
  ball({ id: 'body', size: 0.44, render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 } }),
  ball({
    // Shade: the lower rim of the liquid and frosted balls, a touch darker so they read as round.
    id: 'shade', size: 0.3, render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  }),
  ball({
    // Licks: flame (fire) or gas (poison) puffs wrapped round the ball, riding it.
    id: 'licks', size: [0.26, 0.34], maxParticles: 3, bursts: [{ time: 0, count: 3 }], rotation: [0, 360],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  }),
  ball({
    // Lightning: the generated arc loop crackling round the ball.
    id: 'arcs', size: 0.48, textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: ARC_FPS },
    render: { mode: 'billboard', texture: ARC, blend: 'additive', intensity: 1.5, material: 'clip', order: 1 },
  }),
  ball({ id: 'glow', size: 0.46, render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: 1 } }),
  ball({ id: 'core', size: 0.14, render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.8, order: 1 } }),
  contact({
    // A quick glow on the ground at each contact.
    id: 'contact_flash', lifetime: 0.2, size: 0.5,
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1.4, order: 1 },
  }),
  contact({
    // Embers (fire) / crackle sparks (lightning) thrown up off the ground at each contact.
    id: 'spray_hot', lifetime: [0.3, 0.5], speed: [1.6, 2.6], size: [0.02, 0.03], gravity: 9.8,
    shape: { type: 'sphere', radius: 0.05 },
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.2, order: 1 },
  }, 8, 0.04, 0),
  contact({
    // Shards (ice) / drops (poison, water) splashed up off the ground at each contact.
    id: 'spray_drops', lifetime: [0.35, 0.55], speed: [1.4, 2.2], size: [0.03, 0.045], gravity: 9.8,
    shape: { type: 'sphere', radius: 0.05 },
    render: { mode: 'stretched', stretch: 0.04, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  }, 8, 0.04, 0),
  {
    id: 'hit_flash', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1,
    lifetime: 0.22, size: 0.42, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.05]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.6, order: 1 },
  },
  {
    // Lightning: the arc knot bursts out over the hit and dies.
    id: 'hit_arcs', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1,
    lifetime: 0.3, size: 0.62, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 1.1]], textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: ARC_FPS },
    render: { mode: 'billboard', texture: ARC, blend: 'additive', intensity: 1.5, material: 'clip', order: 1 },
  },
  {
    // Hit spray, hot: sparks thrown out, falling and skipping on the ground.
    id: 'hit_hot', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 26,
    lifetime: [0.45, 0.8], speed: [1.6, 2.8], size: [0.02, 0.035], bursts: [{ time: 0, count: 22 }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.35, dampen: 0.4, lifetimeLoss: 0.3 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.2, order: 1 },
  },
  {
    // Hit spray, wet / frozen: drops and shards thrown out, falling and settling.
    id: 'hit_drops', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 22,
    lifetime: [0.5, 0.85], speed: [1.3, 2.3], size: [0.035, 0.05], bursts: [{ time: 0, count: 18 }],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.2, dampen: 0.6, lifetimeLoss: 0.2 }, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.04, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  },
];

export default defineEffect({
  id: 'projectile/bouncing',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2.0,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: LAUNCH },
    { name: 'travel', start: LAUNCH, end: HIT },
    { name: 'impact', start: HIT, end: HIT + 0.25 },
    { name: 'linger', start: HIT + 0.25, end: 2.0 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, gr]) => [k, { gradients: gr }])),
  materials: {
    // Tintable cloud: a soft blob with warped, noise-eroded edges that break up as it ages.
    cloud: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 0.9, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.05], octaves: 3, seed: 5 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.3, edgeColor: '#2a2420' },
      { node: 'soft', distance: 0.3 },
    ] },
    clip: { nodes: [{ node: 'flipbook', blend: true }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  lights: [
    { id: 'hit', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 1.5], [1, 0]], range: 1 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.02, frequency: 24, seconds: 0.12 }] },
});
