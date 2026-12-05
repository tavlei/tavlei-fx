// projectile/bouncing, realistic: a ball dropped from the hand that bounces along the ground, each bounce lower, and
// lands hard on the target spot (damage intensity). The ball is a real physics particle: thrown along the flight at
// the projectile's speed, pulled by gravity and bounced off the ground plane (FXIR collision, bounce < 1), so its arcs
// decay and its ground contacts are physical. Every ball layer shares the same spawn and physics, so they move as one
// body; a tapered streak ribbon (FXIR trail) draws the arc path behind it. At each contact (timed to the bounce) the
// ground takes a small hit: a puff, a spray thrown up off the ground and a mark that stays. The last contact is the
// hit: the brightest frame, a flash on the ground with sparks or drops and a dust burst thrown up from the contact.
// Element looks: fire is a glowing ember with flame licks and scorch marks; lightning a charged tracer with crackle
// sparks and burn marks; ice a frosted ball with shards and frost patches; poison a toxic gas glob (natural olive-green,
// not neon) with drops and splats; water a glossy drop with splashes and wet spots. Puffs and gas are soft blobs with
// warped, noise-eroded edges (a tintable material), tinted per element. Numbers are art, tuned by eye on the renders;
// none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  // Poison: a natural toxic olive-green (the taxonomy ramp's neon green reads as a toy here).
  poison: ['#161c08', '#3c5016', '#6e8a28', '#b4c45a', '#eef2cc'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const only = (el: string, els: string[], gr: Gradient): Gradient => (els.includes(el) ? gr : gr.map((k) => ({ ...k, a: 0 })));

// Flight: the ball leaves the hand at the flight height H (rig: 1 m over the ground) and falls for FALL; each bounce
// keeps BOUNCE of its upward speed, so the arcs last 2·BOUNCE·FALL, then 2·BOUNCE²·FALL. The third contact is the hit,
// right under the target.
const LAUNCH = 0.04;
const FALL = 0.3;
const BOUNCE = 0.72;
const contacts = [FALL, FALL * (1 + 2 * BOUNCE), FALL * (1 + 2 * BOUNCE + 2 * BOUNCE * BOUNCE)];
const FLIGHT = contacts[2]!;
const HIT = LAUNCH + FLIGHT;
const H = 1;
const GRAVITY = (2 * H) / (FALL * FALL);
/** Rig distance from `from` to `to` (2 m); the ball's forward speed matches the projectile's, so contacts sit under it. */
const SPAN = 2;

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
      ? g([[0, p[3], 0], [0.03, p[3], 0], [0.05, p[2], 1], [0.12, p[1], 1], [0.3, puff, 0.95], [0.6, puff, 0.7], [0.85, puff, 0.25], [1, puff, 0]])
      : el === 'water' || el === 'ice'
      ? g([[0, puff, 0], [0.03, puff, 0], [0.06, puff, 1], [0.35, puff, 0.85], [0.65, puff, 0], [1, puff, 0]])
      : g([[0, puff, 0], [0.03, puff, 0], [0.06, puff, 1], [0.45, puff, 0.85], [0.8, puff, 0.3], [1, puff, 0]]),
    body: g([[0, el === 'fire' ? p[1] : el === 'lightning' ? p[1] : p[2], 0], [0.03, el === 'fire' || el === 'lightning' ? p[1] : p[2], 0.95], [0.97, hot ? p[1] : p[2], 0.95], [1, p[2], 0]]),
    shade: only(el, ['ice', 'poison', 'water'], g([[0, p[1], 0], [0.03, p[1], 0.8], [0.97, p[1], 0.8], [1, p[1], 0]])),
    licks: only(el, ['fire', 'poison'], el === 'fire'
      ? g([[0, p[3], 0], [0.03, p[3], 0.9], [0.97, p[3], 0.9], [1, p[3], 0]])
      : g([[0, p[3], 0], [0.03, p[2], 0.7], [0.97, p[2], 0.7], [1, p[2], 0]])),
    core: g([[0, p[3], 0], [0.03, p[3], hot ? 0.9 : 0.6], [0.97, p[3], hot ? 0.9 : 0.6], [1, p[3], 0]]),
    glow: g([[0, p[3], 0], [0.03, p[3], hot ? 0.16 : 0.08], [0.97, p[3], hot ? 0.16 : 0.08], [1, p[3], 0]]),
    streak: g([[0, p[2], 0.85], [0.9, p[2], 0.85], [1, p[2], 0]]),
    streak_core: g([[0, p[4], 0.9], [0.92, p[4], 0.9], [1, p[4], 0]]),
    contact_flash: g([[0, p[4], 0], [0.08, p[4], 0], [0.15, p[3], hot ? 0.9 : 0.5], [1, p[2], 0]]),
    // Spray off the ground: hot sparks (fire, lightning) or alpha drops and shards (ice, poison, water).
    spray_hot: only(el, ['fire', 'lightning'], g([[0, p[4], 1], [0.5, p[3], 1], [1, p[2], 0]])),
    spray_drops: only(el, ['ice', 'poison', 'water'], g([[0, p[3], 1], [0.5, p[2], 1], [1, p[2], 0]])),
    contact_probe: g([[0, p[2], 0], [1, p[2], 0]]),
    hit_probe: g([[0, p[2], 0], [1, p[2], 0]]),
    // Hot elements flash hard; the wet and frozen ones only glint (their spray carries the hit).
    hit_flash: hot
      ? g([[0, p[4], 0], [0.05, p[4], 0], [0.08, p[4], 1], [0.5, p[3], 0.7], [1, p[2], 0]])
      : g([[0, p[4], 0], [0.05, p[4], 0], [0.08, p[4], 0.9], [0.4, p[3], 0.35], [0.7, p[2], 0], [1, p[2], 0]]),
    hit_hot: only(el, ['fire', 'lightning'], g([[0, p[4], 1], [0.4, p[3], 1], [1, p[2], 0]])),
    hit_drops: only(el, ['ice', 'poison', 'water'], g([[0, p[3], 1], [0.5, p[2], 1], [1, p[1], 0]])),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;

/** A ball layer: one particle thrown at launch with the ball's physics (all ball layers move as one body). */
const ball = (o: Pick<Emitter, 'id' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  phase: 'travel', anchor: 'projectile', aim: true, loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 1,
  lifetime: FLIGHT + 0.03, speed: 0, shape: { type: 'point' }, space: 'world', velocity: [SPAN / FLIGHT, 0, 0],
  gravity: GRAVITY, collision: { plane: 'ground', bounce: BOUNCE, dampen: 0, lifetimeLoss: 0 }, colorOverLifetime: [], ...o,
});
/** A contact layer: emitted on the projectile (right over the ball) at each contact and driven straight down to the
 * ground in two steps (hidden until it lands): `bounce` sets what it keeps going up. The collision looks one step
 * ahead, so the first step must not reach below ground: keep the spawn speed under 2 m/s and the shape a point. */
const contact = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>, count = 1, bounce = 0, dampen = 1): Emitter => ({
  phase: 'travel', anchor: 'projectile', loop: false, rate: 0, speed: 0, maxParticles: 3 * count,
  bursts: contacts.map((time) => ({ time: time - 0.02, count })), shape: { type: 'point' }, space: 'world',
  velocity: [0, -57, 0], collision: { plane: 'ground', bounce, dampen, lifetimeLoss: 0 }, colorOverLifetime: [], ...o,
});
/** A hit layer: the same trick at the hit, from the target (over the last contact) straight down to the ground. */
const atHit = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>, count = 1, bounce = 0, dampen = 1): Emitter => ({
  phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: count,
  bursts: [{ time: 0, count }], shape: { type: 'point' }, space: 'world',
  velocity: [0, -57, 0], collision: { plane: 'ground', bounce, dampen, lifetimeLoss: 0 }, colorOverLifetime: [], ...o,
});

/** A spray: a sub emitter thrown off the ground where a probe lands; each bit falls back and dies where it lands, so
 * nothing hangs in the air or lies about. */
const spray = (o: Pick<Emitter, 'id' | 'lifetime' | 'speed' | 'size' | 'velocity' | 'render'> & Partial<Emitter>, count: number): Emitter => ({
  sub: true, anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count }], maxParticles: 4 * count,
  shape: { type: 'sphere', radius: 0.04 }, space: 'world', gravity: 9.8,
  collision: { plane: 'ground', bounce: 0.2, dampen: 0.5, lifetimeLoss: 0.8 }, colorOverLifetime: [], ...o,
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
  atHit({
    // Hit: a dust burst thrown up and out from the last contact, hanging and drifting up.
    id: 'hit_puff', lifetime: [0.9, 1.1], speed: [0.6, 1.2], size: [0.5, 0.7], rotation: [0, 360], gravity: -0.8,
    shape: { type: 'point' }, sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  }, 6, 0, 0.6),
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
    render: { mode: 'billboard', texture: 'streak', blend: 'additive', intensity: 0.9 },
  }),
  ball({ id: 'body', size: 0.32, render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 } }),
  ball({
    // Shade: the lower rim of the liquid and frosted balls, a touch darker so they read as round.
    id: 'shade', size: 0.22, render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  }),
  ball({
    // Licks: flame (fire) or gas (poison) puffs wrapped round the ball, riding it.
    id: 'licks', size: [0.2, 0.26], maxParticles: 3, bursts: [{ time: 0, count: 3 }], rotation: [0, 360],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  }),
  ball({ id: 'glow', size: 0.22, render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: 1 } }),
  ball({ id: 'core', size: 0.08, render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: 1 } }),
  contact({
    // A quick glow on the ground at each contact.
    id: 'contact_flash', lifetime: 0.2, size: 0.5,
    render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1.4, order: 1 },
  }),
  contact({
    // Probe: an unseen point driven to the ground at each contact; where it lands it throws the contact spray.
    id: 'contact_probe', lifetime: 0.5, size: 0.01, collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
    subEmitters: [{ trigger: 'death', emitter: 'spray_hot' }, { trigger: 'death', emitter: 'spray_drops' }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  }),
  spray({
    // Embers (fire) / crackle sparks (lightning) thrown up off the ground at each contact.
    id: 'spray_hot', lifetime: [0.5, 0.7], speed: [0.8, 1.6], size: [0.02, 0.03], velocity: [0, 1.6, 0],
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.2, order: 1 },
  }, 8),
  spray({
    // Shards (ice) / drops (poison, water) splashed up off the ground at each contact.
    id: 'spray_drops', lifetime: [0.5, 0.7], speed: [0.8, 1.4], size: [0.03, 0.045], velocity: [0, 1.5, 0],
    render: { mode: 'stretched', stretch: 0.04, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  }, 8),
  atHit({
    // Hit flash on the ground at the last contact: the brightest moment of the effect.
    id: 'hit_flash', lifetime: 0.3, size: 0.45, rotation: [0, 360], sizeOverLifetime: [[0, 0.6], [0.25, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 3, material: 'cloud', order: 1 },
  }),
  atHit({
    // Probe: an unseen point driven to the ground at the hit; where it lands it throws the hit spray.
    id: 'hit_probe', lifetime: 0.5, size: 0.01, collision: { plane: 'ground', bounce: 0, dampen: 1, lifetimeLoss: 1 },
    subEmitters: [{ trigger: 'death', emitter: 'hit_hot' }, { trigger: 'death', emitter: 'hit_drops' }],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
  }),
  spray({
    // Hit spray, hot: sparks thrown up and out off the contact, falling back.
    id: 'hit_hot', lifetime: [0.6, 0.9], speed: [1.1, 1.9], size: [0.02, 0.035], velocity: [0, 2.4, 0],
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.4, order: 1 },
  }, 24),
  spray({
    // Hit spray, wet / frozen: drops and shards thrown up and out off the contact, falling back.
    id: 'hit_drops', lifetime: [0.6, 0.9], speed: [1.0, 1.7], size: [0.035, 0.05], velocity: [0, 2.2, 0],
    render: { mode: 'stretched', stretch: 0.04, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  }, 18),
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
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  lights: [
    { id: 'hit', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 2], [1, 0]], range: 1.2 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.02, frequency: 24, seconds: 0.12 }] },
});
