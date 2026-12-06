// projectile/orbiting, realistic: a small white-hot ember core flying from `from` to `to` (damage intensity) with two
// hot satellite sparks circling it. Seen from the side an orbit is a run of hops: each half orbit is a world-space
// particle thrown off the flight line and pulled back onto it. Each satellite has its own orbit (4 wide hops above,
// 3 tighter, slower hops below), so they never mirror. Each satellite is a tracer: a white-hot point over a short
// element glow, leaving a faint smoke wisp (FXIR trail) of its own arc.
// Spin-up: a short flare at the hand where the satellites catch. Travel: the core (a small stretched tracer, the
// brightest point), the weaving satellites, a soft element wake left on the flight line (soot, ozone haze, frost mist,
// toxic gas, spray) and the element's shed: fire embers and flame licks, lightning arc crackle (generated flipbook
// textures/flipbooks/k6lite/electric_arc_s562.png), ice needles, poison and water drops arcing down. Impact: the orbit
// breaks: the core bursts in a soft noise-broken flash (the brightest frame), the satellites are flung off as comets
// with ribbon tails that arc down under gravity and skip on the ground, a dense directional spray and a puff thrown
// back that lingers and drifts. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
};
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));
const only = (el: string, els: string[], gr: Gradient): Gradient => (els.includes(el) ? gr : gr.map((k) => ({ ...k, a: 0 })));
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const ARC = { file: 'textures/flipbooks/k6lite/electric_arc_s562.png' } as const;

const SPIN = 0.12;
const TRAVEL = 0.54;
const HIT = SPIN + TRAVEL;
// Each satellite has its own orbit: 'hi' makes 4 wide hops above the line, 'lo' 3 slower, tighter hops below, so
// the pair is never mirrored and only meets at the hand and the hit.
type Orbit = { side: 1 | -1; halves: number; reach: number };
const ORBITS: Record<string, Orbit> = { hi: { side: 1, halves: 4, reach: 0.43 }, lo: { side: -1, halves: 3, reach: 0.27 } };

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const hot = el === 'fire' || el === 'lightning';
  const smoke = { fire: '#4a403a', lightning: '#3a3c54', ice: '#3e5a6c', poison: '#3a4a24', water: '#34506c' }[el]!;
  const wake = { fire: '#4a403a', lightning: '#262840', ice: '#24384a', poison: '#28341a', water: '#1e3454' }[el]!;
  const on = (a: number, c: string) => g([[0, c, a], [1, c, a]]);
  return {
    spin_flare: g([[0, p[4], 0], [0.2, p[4], 1], [0.6, p[3], 0.5], [1, p[2], 0]]),
    spin_sparks: hot ? g([[0, p[4], 1], [0.4, p[3], 1], [1, p[2], 0]]) : g([[0, p[3], 1], [0.5, p[2], 1], [1, p[1], 0]]),
    // The wake is a shade darker than the hit smoke: thin, it still reads on a light background without glowing on dark.
    wake: g([[0, wake, 0], [0.08, wake, 0.5], [0.5, wake, 0.3], [1, wake, 0]]),
    wisps: g([[0, smoke, 0], [0.2, smoke, 0.2], [1, smoke, 0]]),
    gas: only(el, ['poison'], g([[0, p[1], 0], [0.15, p[1], 0.45], [0.5, smoke, 0.32], [1, smoke, 0]])),
    licks: only(el, ['fire'], g([[0, p[4], 0.9], [0.2, p[3], 0.85], [0.5, '#b8743a', 0.55], [0.8, '#5a4a40', 0.25], [1, '#3a3430', 0]])),
    hit_smoke: g([[0, smoke, 0], [0.06, smoke, 0.85], [0.35, smoke, 0.6], [1, smoke, 0]]),
    // Satellites: a faint smoke wisp along each half orbit, a darker rim, an element body and a white-hot point.
    sat_sheath: on(0.22, smoke),
    sat_body: on(0.95, p[0]),
    sat_glow: on(1, p[2]),
    sat_head: on(1, p[4]),
    core_shell: on(0.9, p[0]),
    core_glow: on(0.35, p[2]),
    core_body: on(1, p[3]),
    core: on(1, p[4]),
    arc: only(el, ['lightning'], white([[0, 0], [0.08, 0.85], [0.92, 0.85], [1, 0]])),
    shed_hot: only(el, ['fire', 'lightning'], g([[0, p[4], 1], [0.4, p[3], 1], [1, p[2], 0]])),
    shed_drops: only(el, ['ice', 'poison', 'water'], el === 'ice'
      ? g([[0, p[4], 1], [0.5, p[3], 1], [1, p[2], 0]])
      : g([[0, p[3], 1], [0.5, p[2], 1], [1, p[1], 0]])),
    hit_burst: el === 'fire'
      ? g([[0, p[4], 1], [0.2, p[3], 0.9], [0.45, '#b07a4a', 0.6], [0.75, '#5a4a40', 0.3], [1, '#3a3430', 0]])
      : g([[0, p[2], 0.85], [0.3, p[1], 0.6], [0.7, smoke, 0.25], [1, smoke, 0]]),
    // A darker element body under the flash: the burst keeps its shape on a light background.
    hit_shell: g([[0, p[1], 0.85], [0.5, p[1], 0.6], [1, p[0], 0]]),
    hit_arc: only(el, ['lightning'], white([[0, 1], [0.5, 0.8], [1, 0]])),
    comets: g([[0, p[4], 1], [0.35, p[3], 1], [0.75, p[2], 0.9], [1, p[1], 0]]),
    comet_sheath: g([[0, p[1], 0.8], [0.75, p[0], 0.6], [1, p[0], 0]]),
    hit_sparks: only(el, ['fire', 'lightning'], g([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 0.8], [1, p[1], 0]])),
    hit_drops: hot ? g([[0, p[2], 1], [0.5, p[1], 1], [1, p[0], 0]]) : g([[0, p[3], 1], [0.4, p[2], 1], [1, p[1], 0]]),
    hit_flash: g([[0, '#ffffff', 1], [0.4, p[4], 0.9], [0.8, p[3], 0.3], [1, p[2], 0]]),
  };
};

/** Hit jets: velocity (m/s). The core flies +X, so the spray throws back and out off the hit, mostly up. */
const JETS: Vec3[] = [[-3.4, 1.6, 0.4], [-2.2, 3.2, -0.5], [-3.0, -0.6, 0.6], [-0.8, 2.8, 0.3], [-2.4, -1.6, -0.4]];
const SATS = Object.keys(ORBITS);

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => {
  const l = look(p, k);
  for (const s of SATS) for (const part of ['sheath', 'body', 'glow', 'head']) l[`${s}_${part}`] = l[`sat_${part}`]!;
  JETS.forEach((_, i) => { l[`sparks_${i}`] = l.hit_sparks!; l[`drops_${i}`] = l.hit_drops!; });
  for (const id of ['sat_sheath', 'sat_body', 'sat_glow', 'sat_head', 'hit_sparks', 'hit_drops']) delete l[id];
  return [k, l];
}));
const BASE = ELEMENTS.fire!;
const once = (time = 0) => ({ rate: 0, bursts: [{ time, count: 1 }], maxParticles: 1, loop: false, speed: 0 });
/** Riding the core, re-spawned every step; aimed, so local +X points at `to`. */
const ride = { phase: 'travel' as const, anchor: 'projectile' as const, aim: true, loop: true, rate: 90, bursts: [],
  maxParticles: 6, lifetime: 0.025, speed: 0, shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [] };
/** Rig distance from `from` to `to` (2 m). The satellites are world-space particles moving forward at the core's speed
 * (as projectile/bouncing does), so their wisps are left behind in the world and draw the weave. */
const SPAN = 2;
/** One satellite's hops: `halves` half orbits of TRAVEL/halves s, each thrown out at G·half/2 and landing back on the
 * flight line, `reach` m off it at the top (G = 8·reach/half²). */
const sat = (s: string) => {
  const { side, halves, reach } = ORBITS[s]!;
  const half = TRAVEL / halves;
  const grav = (8 * reach) / (half * half);
  return {
    phase: 'travel' as const, anchor: 'projectile' as const, aim: true, loop: false, rate: 0, maxParticles: 2, lifetime: half,
    speed: 0, bursts: Array.from({ length: halves }, (_, i) => ({ time: i * half, count: 1 })), shape: { type: 'point' as const },
    space: 'world' as const, colorOverLifetime: [], velocity: [SPAN / TRAVEL, (side * grav * half) / 2, 0] as Vec3,
    gravity: side * grav,
  };
};
const tail = (fade: number) => ({ lifetime: 1, width: [[0, 1], [0.5, 0.7], [1, 0.15]] as [number, number][],
  colorOverTrail: g([[0, '#ffffff', 1], [0.5, '#ffffff', fade], [1, '#ffffff', 0]]), minVertexDistance: 0 });

// Draw order: wake and puffs (-1); wisps, shed, sparks (0); satellites and core (1-2); flash on top (3).
const emitters: Emitter[] = [
  {
    // Wake: soot, ozone haze, frost mist, gas or spray hanging along the flight line and drifting up.
    id: 'wake', phase: 'travel', anchor: 'projectile', loop: true, rate: 80, bursts: [], maxParticles: 90,
    lifetime: [0.7, 1.0], speed: [0.05, 0.2], size: [0.36, 0.52], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 0.2, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.4, 1], [1, 1.5]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'wisp', order: -1 },
  },
  {
    // Faint smoke wisps shed through the orbit band, drifting up behind the core.
    id: 'wisps', phase: 'travel', anchor: 'projectile', loop: true, rate: 30, bursts: [], maxParticles: 30,
    lifetime: [0.6, 0.9], speed: [0.05, 0.15], size: [0.16, 0.26], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.32 }, space: 'world', velocity: [0, 0.3, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.6]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'wisp', order: -1 },
  },
  {
    id: 'gas', phase: 'travel', anchor: 'projectile', loop: true, rate: 28, bursts: [], maxParticles: 24,
    lifetime: [0.45, 0.7], speed: [0.1, 0.3], size: [0.2, 0.3], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', velocity: [0, 0.1, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.4, 1], [1, 1.4]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // Hit puff thrown back off the burst, hanging and drifting up long after the hit.
    id: 'hit_smoke', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 7,
    lifetime: [1.0, 1.25], speed: [0.2, 0.5], size: [0.5, 0.75], bursts: [{ time: 0.01, count: 6 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [-0.5, 0.4, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.4]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'wisp', order: -1 },
  },
  {
    id: 'licks', phase: 'travel', anchor: 'projectile', loop: true, rate: 40, bursts: [], maxParticles: 16,
    lifetime: [0.14, 0.22], speed: [0.1, 0.3], size: [0.14, 0.2], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 0.7, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  },
  // Satellite wakes: a faint smoke wisp left along each half orbit (no bright orbit line).
  ...SATS.map((s): Emitter => ({ id: `${s}_sheath`, ...sat(s), size: 0.22, trail: tail(0.5),
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 } })),
  {
    id: 'shed_hot', phase: 'travel', anchor: 'projectile', loop: true, rate: 60, bursts: [], maxParticles: 36,
    lifetime: [0.25, 0.45], speed: [0.6, 1.3], size: [0.016, 0.028], shape: { type: 'sphere', radius: 0.2 },
    space: 'world', gravity: 4, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'additive', intensity: 2.2 },
  },
  {
    id: 'shed_drops', phase: 'travel', anchor: 'projectile', loop: true, rate: 45, bursts: [], maxParticles: 30,
    lifetime: [0.3, 0.5], speed: [0.5, 1.1], size: [0.022, 0.034], shape: { type: 'sphere', radius: 0.2 },
    space: 'world', gravity: 7, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Spin-up: the satellites catch at the hand, a short flare along the throw and a few sparks.
    id: 'spin_flare', phase: 'anticipation', anchor: 'source', aim: true, ...once(0.02),
    lifetime: 0.12, size: 0.16, shape: { type: 'point' }, space: 'local', velocity: [2.5, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.5, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.12, texture: 'soft_circle', blend: 'additive', intensity: 2 },
  },
  {
    id: 'spin_sparks', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, maxParticles: 10,
    lifetime: [0.18, 0.3], speed: [1.0, 1.8], size: [0.016, 0.024], bursts: [{ time: 0.05, count: 8 }],
    shape: { type: 'sphere', radius: 0.1 }, space: 'world', gravity: 5, colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2 },
  },
  {
    // Core: a low glow, a short element body and a white-hot tracer point, the brightest thing in flight.
    id: 'core_glow', ...ride, size: 0.32,
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: 1 },
  },
  {
    id: 'core_body', ...ride, size: 0.11, velocity: [1, 0, 0],
    render: { mode: 'stretched', stretch: 0.2, texture: 'streak', blend: 'additive', intensity: 1.6, order: 1 },
  },
  {
    id: 'arc', ...ride, rate: 0, loop: false, bursts: [{ time: 0, count: 1 }], maxParticles: 1, lifetime: TRAVEL, size: 0.55,
    rotation: [0, 360], textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: ARC, blend: 'additive', intensity: 1.1, material: 'clip', order: 1 },
  },
  // Satellites: embers stretched along their motion (a short tail behind each), a darker element rim under a hot
  // element body and a white-hot point.
  ...SATS.flatMap((s): Emitter[] => [
    { id: `${s}_body`, ...sat(s), size: 0.17,
      render: { mode: 'stretched', stretch: 0.014, texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 1 } },
    { id: `${s}_glow`, ...sat(s), size: 0.13,
      render: { mode: 'stretched', stretch: 0.012, texture: 'soft_circle', blend: 'additive', intensity: 1.6, order: 2 } },
    { id: `${s}_head`, ...sat(s), size: 0.07,
      render: { mode: 'stretched', stretch: 0.008, texture: 'soft_circle', blend: 'additive', intensity: 2.8, order: 2 } },
  ]),
  {
    // A darker element shell round the hot point: the core's silhouette on a light background.
    id: 'core_shell', ...ride, size: 0.2, velocity: [1, 0, 0],
    render: { mode: 'stretched', stretch: 0.3, texture: 'soft_circle', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'core', ...ride, size: 0.12,
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 3, order: 2 },
  },
  {
    // Fire: a blackbody burst; others: a coloured puff of the element (mist, gas, spray, ozone).
    id: 'hit_burst', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 6,
    lifetime: [0.22, 0.32], speed: [0.5, 1.0], size: [0.38, 0.52], bursts: [{ time: 0, count: 5 }], rotation: [0, 360],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [-0.5, 0.6, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.25, 1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud' },
  },
  {
    id: 'hit_arc', phase: 'impact', anchor: 'target', ...once(), lifetime: 0.3, size: 0.7, rotation: [0, 360],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: 1 },
    render: { mode: 'billboard', texture: ARC, blend: 'additive', intensity: 1.4, material: 'clip', order: 3 },
  },
  {
    // The orbit breaks: the satellites fly off as comets (dark sheath, hot line), arcing down and skipping once.
    id: 'comet_sheath', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4, lifetime: [0.32, 0.42],
    speed: [1.2, 2], size: 0.06, bursts: [{ time: 0, count: 1 }, { time: 0.005, count: 1 }, { time: 0.01, count: 1 }], shape: { type: 'sphere', radius: 0.05 },
    space: 'world', velocity: [-1.6, 2.6, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.5 }, colorOverLifetime: [], trail: tail(0.5),
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'comets', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4, lifetime: [0.32, 0.42],
    speed: [1.2, 2], size: 0.035, bursts: [{ time: 0, count: 1 }, { time: 0.005, count: 1 }, { time: 0.01, count: 1 }], shape: { type: 'sphere', radius: 0.05 },
    space: 'world', velocity: [-1.6, 2.6, 0], gravity: 9.8,
    collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.5 }, colorOverLifetime: [], trail: tail(0.6),
    render: { mode: 'billboard', texture: 'streak', blend: 'additive', intensity: 2, order: 2 },
  },
  // Spray: hot sparks (fire, lightning) and alpha streaks (cooling embers, glints, drops) in jets, falling and skipping.
  ...JETS.flatMap((v, i): Emitter[] => [
    { id: `sparks_${i}`, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 10,
      lifetime: [0.25, 0.55], speed: [0, 0.6], size: [0.018, 0.03], bursts: [{ time: i % 2 ? 0.02 : 0, count: 8 }],
      shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: v, gravity: 8,
      collision: { plane: 'ground', bounce: 0.35, dampen: 0.4, lifetimeLoss: 0.4 }, colorOverLifetime: [],
      render: { mode: 'stretched', stretch: 0.06, texture: 'spark', blend: 'additive', intensity: 2.4, order: 1 } },
    { id: `drops_${i}`, phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 8,
      lifetime: [0.3, 0.6], speed: [0, 0.5], size: [0.024, 0.038], bursts: [{ time: i % 2 ? 0 : 0.02, count: 6 }],
      shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [v[0] * 0.8, v[1] * 0.8, v[2]], gravity: 9.8,
      collision: { plane: 'ground', bounce: 0.2, dampen: 0.5, lifetimeLoss: 0.6 }, colorOverLifetime: [],
      render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 } },
  ]),
  {
    id: 'hit_shell', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 4, lifetime: [0.22, 0.3],
    speed: [0.2, 0.5], size: [0.45, 0.6], bursts: [{ time: 0, count: 3 }], rotation: [0, 360], shape: { type: 'sphere', radius: 0.05 },
    space: 'world', velocity: [-0.4, 0.3, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: 2 },
  },
  {
    // The core bursts: a soft, noise-broken flash, two frames, the brightest moment.
    id: 'hit_flash', phase: 'impact', anchor: 'target', ...once(), lifetime: 0.2, size: 0.5, shape: { type: 'point' },
    space: 'local', rotation: [0, 360], colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.85]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 3.2, material: 'cloud', order: 3 },
  },
];

export default defineEffect({
  id: 'projectile/orbiting',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.8,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: SPIN },
    { name: 'travel', start: SPIN, end: HIT },
    { name: 'impact', start: HIT, end: 0.95 },
    { name: 'linger', start: 0.95, end: 1.8 },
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
    clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] },
    // Wake: a softer warp with no erosion, so overlapping puffs merge into one continuous wisp (no beads).
    wisp: { nodes: [
      { node: 'distortion', strength: 0.2, scale: 0.8, scroll: [0, 0.1] },
      { node: 'soft', distance: 0.3 },
    ] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  lights: [
    { id: 'core', anchor: 'projectile', phase: 'travel', color: 'element', intensity: [[0, 0.3], [1, 0.3]], range: 0.9 },
    { id: 'hit', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 1.6], [1, 0]], range: 1.2 },
  ],
  feel: { hitstop: { seconds: 0.03 } },
});
