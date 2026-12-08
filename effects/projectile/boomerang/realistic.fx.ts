// projectile/boomerang, realistic (damage; physical and wind): a curved hardwood-and-steel blade thrown from `from` on a
// rising arc, it bites `to` and curves back up toward the thrower. Spin: a particle cannot turn while it lives, so the
// blade is a run of one-step windows (one emitter each, all riding the same path), each at a new angle, with the two
// steps before it left as faint ghosts: a fast spin with a little motion blur, one clear silhouette per frame. The blade
// is a dark lit crescent (shaded body, a warm sheen on its upper limb) under a faint ragged air-bend riding it.
// Travel: a soft air-wake ribbon draws the arc; physical: dust pulled into the wake and a few metal sparks off the
// edge; wind: curved dust streaks (procedural vortex_dust_streaks) and torn leaves (procedural leaf_torn) carried along.
// Impact: a one-frame contact flash stretched along the cut; physical: jets of metal sparks with dark bodies, angular
// chips (procedural rock_chips) that arc, bounce and settle, a ridged dust burst (procedural debris_burst) and a lit dust
// plume (procedural smoke_plume) that hangs for seconds; wind: a swept gust of dust streaks, leaves flung out that
// flutter down, a pale blue-grey dust plume. Return: the blade flies back up toward the caster, still spinning, with
// its own wake. Each element switches on its own layers; the others stay at zero alpha. No rings, no stars.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type El = 'physical' | 'wind';
type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<El, Palette> = {
  physical: ['#2a2420', '#6e5a4a', '#c88a4a', '#f2c98a', '#fff4e0'],
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const only = (on: boolean, gr: Gradient): Gradient => (on ? gr : gr.map((k) => ({ ...k, a: 0 })));
const w = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const once = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 1, bursts: [{ time, count: 1 }] });

const PLUME = { file: 'textures/procedural/smoke_plume.png' } as const;
const DUST_BURST = { file: 'textures/procedural/debris_burst.png' } as const;
const STREAKS = { file: 'textures/procedural/vortex_dust_streaks.png' } as const;
const CHIPS = { file: 'textures/procedural/rock_chips.png' } as const;
const LEAF = { file: 'textures/procedural/leaf_torn.png' } as const;
/** Plume / burst brightness (their baked top light) -> warm dust, mid-dark so it reads on a light ground too. */
const DUST: Gradient = [
  { t: 0, color: '#1e1916', a: 1 },
  { t: 0.45, color: '#3e352c', a: 1 },
  { t: 1, color: '#6c5c4a', a: 1 },
];

const T_TRAVEL = 0.12;
const TRAVEL = 0.5;
const HIT = T_TRAVEL + TRAVEL;
const T_LINGER = 1.15;
const END = 3.2;
const ARC_H = 0.6;

/** Spin: a new blade angle every DT; SPIN degrees a step (not a divisor of 360: no strobing). */
const DT = 1 / 30;
const SPIN = -52;
const BLADE = 0.42;
/** Each spin step is one short-lived blade: full for its own step, then left behind as a faint ghost for one more
 * (the motion blur of the spin, and of the flight: a ghost stays where it was set down). Only two are ever alive. */
const GHOST = 0.34;
const STEP_LIFE = 2 * DT;
const stepGrad = (color: string, a: number): Gradient =>
  g([[0, color, a], [0.5, color, a], [0.5, color, GHOST * a], [1, color, 0.1 * a]]);

/** Blade layers, back to front: the shaded body (a bent crescent mesh, 150 deg of arc, spinning about the hollow of
 * its elbow as a real one does) and a warm sheen along its
 * outer limb. The mesh lies in its xz plane; rotation3d tips it up toward the camera (TIP) after turning it. */
const R = 0.18;
const crescent = (radius: number, width: number, arc: number) => ({ procedural: 'crescent' as const, radius, width, arc, segments: 48 });
const LAYERS = [
  { id: 'body', mesh: crescent(R, 0.11, 150), order: 1 },
  { id: 'sheen', mesh: crescent(R + 0.028, 0.034, 124), order: 2 },
] as const;
const TIP = 80;
const bladeColor = (el: El, layer: string): [string, number] => {
  if (layer === 'body') return [el === 'wind' ? '#2e4a4a' : '#4e3626', 1];
  return el === 'wind' ? ['#cdf1ee', 0.85] : ['#f2c98a', 0.85];
};
const spinAt = (k: number) => ((((40 + k * SPIN) % 360) + 360) % 360);
const bladeRender = (l: (typeof LAYERS)[number]) =>
  ({ mode: 'mesh' as const, mesh: l.mesh, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order: l.order });

/** Return flight: from the target back and up toward the thrower, under gravity. Unseen carriers fly that curve and
 * set down one spin step each on death (spec/src/bands.ts pattern, as in the toon boomerang). */
const RET_T = 0.02;
const RET_LIFE = 0.5;
const RET_V: Vec3 = [-3.3, 3.6, 0];
const RET_G = 8.5;

const bladeEmitters: Emitter[] = [];
const bladeKeys: Record<string, string> = {};
const steps: { key: string; phase: 'anticipation' | 'travel'; anchor: 'source' | 'projectile'; t: number }[] = [];
for (let i = 0; i * DT < T_TRAVEL - 1e-6; i++) steps.push({ key: 'hand', phase: 'anticipation', anchor: 'source', t: i * DT });
for (let i = 0; i * DT < TRAVEL - 1e-6; i++) steps.push({ key: 'fly', phase: 'travel', anchor: 'projectile', t: i * DT });
steps.forEach((s, k) => {
  for (const l of LAYERS) {
    const id = `${s.key}_${l.id}_${k}`;
    bladeKeys[id] = l.id;
    bladeEmitters.push({
      id, phase: s.phase, anchor: s.anchor, ...once(s.t), lifetime: STEP_LIFE, size: 1,
      rotation3d: [TIP, spinAt(k), 0], shape: { type: 'point' }, space: 'world', colorOverLifetime: [], render: bladeRender(l),
    });
  }
});
const RN = Math.round((RET_LIFE - 0.05) / DT);
for (let i = 0; i < RN; i++) {
  const k = steps.length + 3 + i;
  const shrink = 1 - 0.25 * (i / (RN - 1));
  const subs = LAYERS.map((l) => `ret_${l.id}_${i}`);
  bladeKeys[`ret_carrier_${i}`] = 'hidden';
  bladeEmitters.push({
    id: `ret_carrier_${i}`, phase: 'impact', anchor: 'target', ...once(RET_T), lifetime: 0.035 + i * DT, size: 0.01,
    shape: { type: 'point' }, space: 'world', velocity: RET_V, gravity: RET_G, colorOverLifetime: [],
    subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
    // unseen; drawn in the wake-dust batch so it costs no draw call of its own
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'wisp', order: -1 },
  });
  LAYERS.forEach((l, j) => {
    bladeKeys[subs[j]!] = l.id;
    bladeEmitters.push({
      id: subs[j]!, sub: true, anchor: 'target', ...once(0), lifetime: STEP_LIFE, size: shrink,
      rotation3d: [TIP, spinAt(k), 0], shape: { type: 'point' }, space: 'world', colorOverLifetime: [], render: bladeRender(l),
    });
  });
}
const bladeGrads = (el: El): Record<string, Gradient> => Object.fromEntries(Object.entries(bladeKeys).map(([id, key]) => {
  if (key === 'hidden') return [id, g([[0, '#ffffff', 0], [1, '#ffffff', 0]])];
  const [c, a] = bladeColor(el, key);
  return [id, stepGrad(c, a)];
}));


const look = (p: Palette, el: El): Record<string, Gradient> => {
  const wind = el === 'wind';
  const wake = wind ? '#9cc4c2' : '#a89480';
  const dust = wind ? '#6e8a8a' : '#7a6a58';
  return {
    wake: g([[0, wake, 0], [0.5, wake, 0.35], [1, wake, 0.55]]),
    ret_wake: g([[0, wake, 0.55], [0.7, wake, 0.4], [1, wake, 0]]),
    air: w([[0, 0.9], [1, 0.9]]),
    ret_air: w([[0, 0.8], [0.8, 0.6], [1, 0]]),
    wake_dust: g([[0, dust, 0], [0.12, dust, wind ? 0.24 : 0.42], [0.55, dust, wind ? 0.14 : 0.25], [1, dust, 0]]),
    shed_sparks: only(!wind, g([[0, '#ffffff', 1], [0.12, '#ffe0a0', 1], [0.45, '#d07a34', 0.9], [1, '#5a2a10', 0]])),
    streaks: only(wind, g([[0, p[3], 0], [0.12, p[2], 0.75], [0.55, p[1], 0.5], [1, p[1], 0]])),
    leaves: only(wind, g([[0, '#5e8a52', 0], [0.08, '#6a9858', 1], [0.8, '#4e7a44', 1], [1, '#4e7a44', 0]])),
    // impact
    flash: g([[0, '#ffffff', 1], [0.4, p[4], 0.85], [1, p[3], 0]]),
    sparks: only(!wind, g([[0, '#ffffff', 1], [0.08, '#fff0c8', 1], [0.3, '#f2a050', 1], [0.75, '#9a4a1c', 0.85], [1, '#5a2a10', 0]])),
    spark_tails: only(!wind, g([[0, '#2e2018', 0], [0.1, '#2e2018', 0.8], [0.7, '#3a2a20', 0.5], [1, '#3a2a20', 0]])),
    chips: only(!wind, g([[0, '#e0c090', 1], [0.08, '#6a5848', 1], [0.85, '#4a3e34', 1], [1, '#4a3e34', 0]])),
    burst: only(!wind, w([[0, 0], [0.04, 1], [0.6, 0.8], [1, 0]])),
    plume: only(!wind, w([[0, 0], [0.08, 1], [0.45, 0.8], [1, 0]])),
    drift: only(wind, g([[0, '#5e7c7e', 0], [0.08, '#4e7276', 0.7], [0.5, '#56787a', 0.45], [1, '#5e7c7e', 0]])),
    gust: only(wind, g([[0, p[3], 0], [0.06, p[2], 0.9], [0.5, p[1], 0.55], [1, p[1], 0]])),
    hit_leaves: only(wind, g([[0, '#6a9858', 0], [0.05, '#6a9858', 1], [0.85, '#4e7a44', 1], [1, '#4e7a44', 0]])),
    ret_dust: g([[0, dust, 0], [0.12, dust, 0.35], [0.55, dust, 0.2], [1, dust, 0]]),
  };
};

const withJets = (l: Record<string, Gradient>) => ({ ...l, sparks_b: l.sparks!, spark_tails_b: l.spark_tails! });
const ELEMENTS: Record<El, Record<string, Gradient>> = {
  physical: { ...withJets(look(RAMPS.physical, 'physical')), ...bladeGrads('physical') },
  wind: { ...withJets(look(RAMPS.wind, 'wind')), ...bladeGrads('wind') },
};

const ribbon = { lifetime: 0.6, width: [[0, 0.15], [0.6, 0.7], [1, 1]] as [number, number][],
  colorOverTrail: g([[0, '#ffffff', 0], [0.5, '#ffffff', 0.7], [1, '#ffffff', 1]]), minVertexDistance: 0 };

/** Metal sparks off the bite in one jet: a hot additive core over a dark alpha body (reads on a light ground). */
const jet = (id: string, count: number, v: Vec3, body: boolean): Emitter => ({
  id, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: count + 4, bursts: [{ time: 0, count }],
  lifetime: [0.3, 0.55], speed: [0.6, 1.8], size: body ? [0.04, 0.055] : [0.022, 0.034], shape: { type: 'sphere', radius: 0.05 },
  space: 'world', velocity: v, gravity: 9.8, collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.3 },
  colorOverLifetime: [], sizeOverLifetime: [[0, 1], [1, 0.5]],
  render: body
    ? { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'alpha', intensity: 1, order: 1 }
    : { mode: 'stretched', stretch: 0.045, texture: 'spark', blend: 'additive', intensity: 2.2, order: 3 },
});

const emitters: Emitter[] = [
  // ---- residue first: dust and plumes under everything ----
  {
    // A lit dust plume rolling up out of the bite and hanging for seconds (procedural plume atlas, every frame once).
    id: 'plume', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0.06, count: 1 }], maxParticles: 1,
    lifetime: 2.4, speed: 0.05, size: 1.05, rotation: [-14, 14], shape: { type: 'sphere', radius: 0.22 },
    space: 'world', velocity: [-0.25, 0.28, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.55], [0.35, 1], [1, 1.45]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: PLUME, blend: 'alpha', intensity: 1, material: 'plume', order: -1 },
  },
  {
    // Wind: the dust the gust carried, hanging in a few large swept tufts that drift on and unravel into wisps for
    // seconds (procedural vortex_dust_streaks, every frame once over a long life).
    id: 'drift', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0.08, count: 3 }, { time: 0.2, count: 2 }], maxParticles: 6,
    lifetime: [1.9, 2.4], speed: [0.1, 0.3], size: [0.75, 1.05], rotation: [0, 360], shape: { type: 'sphere', radius: 0.25 },
    space: 'world', velocity: [-0.2, 0.2, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.35]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: STREAKS, blend: 'alpha', intensity: 1, material: 'streaks' },
  },
  {
    // Physical: a ridged dust burst kicked out of the bite with chips in it, spreading and settling.
    id: 'burst', phase: 'impact', anchor: 'target', ...once(0.01), lifetime: 1.3, size: 1.05, rotation: [-8, 8],
    shape: { type: 'point' }, space: 'world', velocity: [-0.05, 0.1, 0], colorOverLifetime: [],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: DUST_BURST, blend: 'alpha', intensity: 1, material: 'dustburst', order: -1 },
  },
  {
    // Dust pulled into the wake of the spinning blade, hanging along the arc, swelling and thinning.
    id: 'wake_dust', phase: 'travel', anchor: 'projectile', loop: true, rate: 34, bursts: [], maxParticles: 40,
    lifetime: [0.8, 1.1], speed: [0.03, 0.12], size: [0.18, 0.28], rotation: [0, 360], shape: { type: 'sphere', radius: 0.08 },
    space: 'world', velocity: [-0.2, 0.06, 0], noise: { strength: 0.08, frequency: 1, scrollSpeed: 0.3, octaves: 2 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.3, 1.1], [1, 1.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'wisp', order: -1 },
  },
  {
    id: 'ret_dust', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: RET_T + 0.05, count: 6 }, { time: RET_T + 0.15, count: 6 }, { time: RET_T + 0.25, count: 5 }], maxParticles: 18,
    lifetime: [0.7, 1.0], speed: [0.03, 0.12], size: [0.16, 0.24], rotation: [0, 360], shape: { type: 'sphere', radius: 0.05 },
    space: 'world', velocity: [RET_V[0] * 0.45, RET_V[1] * 0.3, 0], gravity: 1.5, noise: { strength: 0.08, frequency: 1, scrollSpeed: 0.3, octaves: 2 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.8], [0.3, 1.1], [1, 1.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'wisp', order: -1 },
  },
  // ---- the arc: air wake ribbons and the air bent by the blade ----
  {
    id: 'wake', phase: 'travel', anchor: 'projectile', ...once(0), lifetime: TRAVEL - 0.02, size: 0.2,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], trail: ribbon,
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'wake' },
  },
  {
    id: 'ret_wake', phase: 'impact', anchor: 'target', ...once(RET_T), lifetime: RET_LIFE, size: 0.14,
    shape: { type: 'point' }, space: 'world', velocity: RET_V, gravity: RET_G, colorOverLifetime: [], trail: ribbon,
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'wake' },
  },
  {
    id: 'air', phase: 'travel', anchor: 'projectile', ...once(0), lifetime: TRAVEL, size: BLADE * 1.5,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'air_bend' },
  },
  {
    id: 'ret_air', phase: 'impact', anchor: 'target', ...once(RET_T), lifetime: RET_LIFE, size: BLADE * 1.4,
    shape: { type: 'point' }, space: 'world', velocity: RET_V, gravity: RET_G, colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'air_bend' },
  },
  // ---- wind: streaks and leaves carried in the wake ----
  {
    id: 'streaks', phase: 'travel', anchor: 'projectile', loop: true, rate: 16, bursts: [], maxParticles: 14,
    lifetime: [0.45, 0.6], speed: [0.1, 0.3], size: [0.3, 0.42], rotation: [0, 360], shape: { type: 'sphere', radius: 0.1 },
    space: 'world', velocity: [-0.4, 0.15, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.4, 1], [1, 1.25]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: STREAKS, blend: 'alpha', intensity: 1, material: 'streaks' },
  },
  {
    id: 'leaves', phase: 'travel', anchor: 'projectile', loop: true, rate: 10, bursts: [], maxParticles: 10,
    lifetime: [0.7, 1.0], speed: [0.3, 0.8], size: [0.06, 0.09], rotation: [0, 360], shape: { type: 'sphere', radius: 0.12 },
    space: 'world', velocity: [-0.3, 0.4, 0], gravity: 1.4, noise: { strength: 0.5, frequency: 2, scrollSpeed: 0.8, octaves: 2 },
    colorOverLifetime: [], render: { mode: 'billboard', texture: LEAF, blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Physical: a few metal sparks scraped off the edge, falling behind it.
    id: 'shed_sparks', phase: 'travel', anchor: 'projectile', loop: true, rate: 14, bursts: [], maxParticles: 10,
    lifetime: [0.25, 0.4], speed: [0.4, 1.0], size: [0.02, 0.028], shape: { type: 'sphere', radius: 0.18 }, space: 'world',
    velocity: [-0.5, 0.4, 0], gravity: 6, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'alpha', intensity: 1.3, order: 1 },
  },
  // ---- the blade ----
  ...bladeEmitters,
  // ---- impact ----
  {
    // Wind: a gust of curved dust streaks swept out of the bite along the throw.
    id: 'gust', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count: 6 }, { time: 0.06, count: 4 }], maxParticles: 11,
    lifetime: [0.6, 0.85], speed: [0.6, 1.4], size: [0.45, 0.7], rotation: [0, 360], shape: { type: 'sphere', radius: 0.12 },
    space: 'world', velocity: [0.6, 0.5, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 1.3]],
    textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: STREAKS, blend: 'alpha', intensity: 1, material: 'streaks' },
  },
  {
    // Wind: torn leaves flung out of the hit, fluttering down and settling.
    id: 'hit_leaves', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0.01, count: 14 }], maxParticles: 15,
    lifetime: [1.2, 1.6], speed: [0.7, 1.5], size: [0.06, 0.1], rotation: [0, 360], shape: { type: 'sphere', radius: 0.1 },
    space: 'world', velocity: [-0.1, 1.5, 0], gravity: 3.4, noise: { strength: 0.4, frequency: 1.8, scrollSpeed: 0.8, octaves: 2 },
    collision: { plane: 'ground', bounce: 0.1, dampen: 0.9, lifetimeLoss: 0 }, colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0.5]],
    render: { mode: 'billboard', texture: LEAF, blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Physical: angular chips knocked out of the bite, arcing down, bouncing once and settling.
    id: 'chips', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0.01, count: 14 }], maxParticles: 16,
    lifetime: [0.9, 1.2], speed: [0.8, 1.8], size: [0.07, 0.12], rotation: [0, 360], shape: { type: 'sphere', radius: 0.08 },
    space: 'world', velocity: [0.3, 2.2, 0], gravity: 9.8, collision: { plane: 'ground', bounce: 0.35, dampen: 0.6, lifetimeLoss: 0.5 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 1], [0.85, 0.9], [1, 0.3]],
    textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
    render: { mode: 'billboard', texture: CHIPS, blend: 'alpha', intensity: 1, order: 1 },
  },
  jet('spark_tails', 22, [0.9, 2.4, 0.3], true),
  jet('spark_tails_b', 14, [-1.6, 1.8, -0.4], true),
  jet('sparks', 22, [0.9, 2.4, 0.3], false),
  jet('sparks_b', 14, [-1.6, 1.8, -0.4], false),
  {
    // Contact: a white-hot nick stretched along the blade's bite, gone in two frames.
    id: 'flash', phase: 'impact', anchor: 'target', ...once(), lifetime: 0.06, size: 0.18,
    shape: { type: 'point' }, space: 'world', velocity: [0.5, -0.2, 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.15, texture: 'spark', blend: 'additive', intensity: 2.2, order: 3 },
  },
];

export default defineEffect({
  id: 'projectile/boomerang',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_TRAVEL },
    { name: 'travel', start: T_TRAVEL, end: HIT },
    { name: 'impact', start: HIT, end: T_LINGER },
    { name: 'linger', start: T_LINGER, end: END },
  ],
  motion: { kind: 'arc', height: ARC_H },
  defaultElement: 'physical',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, v]) => [k, { gradients: v }])),
  materials: {
    // Soft wake dust: warped, lightly eroded late in life (no hard specks).
    wisp: { nodes: [
      { node: 'distortion', strength: 0.1, scale: 0.6, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.5, scroll: [0, 0.05], octaves: 3, seed: 5 },
      { node: 'soft', distance: 0.3 },
    ] },
    wake: { nodes: [
      { node: 'distortion', strength: 0.18, scale: 2, scroll: [0.3, 0] },
      { node: 'noise', scale: 2.5, scroll: [0.2, 0], octaves: 2, seed: 9 },
      { node: 'soft', distance: 0.3 },
    ] },
    plume: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: DUST }, { node: 'soft', distance: 0.3 }] },
    dustburst: { nodes: [{ node: 'flipbook', blend: true }, { node: 'ramp', input: 'luma', gradient: DUST }, { node: 'soft', distance: 0.3 }] },
    streaks: { nodes: [{ node: 'flipbook', blend: true }, { node: 'soft', distance: 0.3 }] },
    air_bend: { nodes: [{ node: 'soft', distance: 0.4 }, { node: 'refraction', strength: 0.01, scale: 4, scroll: [0.8, 0.2], source: 'noise' }] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.physical[e.id]! })),
  lights: [
    { id: 'hit', anchor: 'target', phase: 'impact', color: '#f2dcc0', intensity: [[0, 1.8], [0.3, 0.6], [1, 0]], range: 1.2 },
  ],
  feel: { hitstop: { seconds: 0.04 }, shake: [{ phase: 'impact', amplitude: 0.025, frequency: 22, seconds: 0.14 }] },
});
