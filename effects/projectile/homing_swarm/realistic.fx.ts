// projectile/homing_swarm, realistic (fire, damage): six small incendiary darts loosed from `from` one after another
// that curve off the line and weave in onto `to`. Anticipation: the charge lights at the hand: a hot flare stretched
// along the throw and a puff of launch smoke. Travel: each dart flies two physical arcs (FXIR gravity): from the hand
// to a point on the (invisible) projectile line, then from there onto its own spot around `to`; each arc bulges its
// own way and amount, so the paths cross and weave as S and C curves (no two alike, no mirror pair). A dart is a
// white-hot ember head over a short orange exhaust streak and a dark casing streak (so it reads on light ground).
// Invisible pacers ride each arc and die at random points along it; each leaves a thin exhaust wisp stretched along
// the flight (born dull orange, cooling to grey-brown soot, shearing and thinning within about a second) and a falling
// ember. Impact: the darts land one after another, each its own way (size, lobes, stretch, turn, clip start and
// length): a short hot flash, a fireball (textures/procedural/fireball_burst.png through a desaturated blackbody ramp,
// noise-eroded as it burns out), a spark jet and dark chunks thrown its own way, and torn soot (soft, stretched along
// the drift, noise-warped and eroded, shaded by a noise ramp) that overlaps the other landings' soot into one drifting
// smear. Numbers
// are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { reachSteps, STEP } from '../../../spec/src/bands';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

/** taxonomy/element.yaml fire ramp, dark to light. */
const P = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'] as const;
const g = (keys: [t: number, color: string, a: number][]): Gradient => keys.map(([t, color, a]) => ({ t, color, a }));

const ANTIC = 0.16;
const DURATION = 2.4;
/** Rig: from [-1, 1, 0] to [1, 1, 0]; the darts fly world-space arcs sized to it (local +X = the throw). */
const SPAN = 2;

/** Travel phase length (s): the (invisible) projectile runs the line from `from` to `to` over it. */
const L = 0.5;
/** Bulge of the projectile line (m), FXIR motion homing `height`. */
const LINE_H = 0.12;
/**
 * The darts. `at`: launch time into travel (s). `a`/`b`: flight time (s) and bulge (m, + bends up) of the first arc
 * (from the hand to where it crosses the projectile line) and of the second (from there onto `to`). `s`: size factor.
 */
const DARTS = [
  { at: 0.0, a: [0.2, 0.3], b: [0.26, -0.16], s: 1, land: [-0.05, 0.22, 0.1] },
  { at: 0.03, a: [0.24, -0.26], b: [0.34, 0.19], s: 0.9, land: [0.02, -0.2, -0.15] },
  { at: 0.055, a: [0.17, 0.42], b: [0.32, 0.1], s: 1.05, land: [-0.12, 0.08, -0.25] },
  { at: 0.09, a: [0.28, 0.2], b: [0.36, -0.12], s: 0.85, land: [0.06, 0.34, 0.2] },
  { at: 0.11, a: [0.2, -0.36], b: [0.31, -0.08], s: 0.95, land: [-0.02, -0.04, 0.3] },
  { at: 0.15, a: [0.26, -0.12], b: [0.42, 0.22], s: 0.8, land: [0.1, -0.3, -0.05] },
] as const;
const lastHit = Math.max(...DARTS.map((d) => d.at + d.a[0] + d.b[0]));

/**
 * Velocity and gravity for a gravity arc over displacement `d` in `life` s that bulges `h` off its chord. The runtimes
 * step semi-implicit Euler at STEP and a particle dies before its last step moves it (spec/src/bands.ts): after
 * n = reachSteps(life) steps y = dt (n vy - g dt n (n + 1) / 2).
 */
function arc(d: Vec3, life: number, h: number): { v: Vec3; g: number } {
  const n = reachSteps(life);
  const T = n * STEP;
  const gr = (8 * h) / (T * T);
  return { v: [d[0] / T, d[1] / T + (gr * STEP * (n + 1)) / 2, d[2] / T], g: gr };
}

// ---- colours ----
// Burst and plume atlases (procedural 8x8 luma flipbooks, PR #254): colour comes from the material ramps below.
const BURST = { file: 'textures/procedural/fireball_burst.png' } as const;
const DEBRIS = { file: 'textures/procedural/rock_chips.png' } as const;
const BLACKBODY: Gradient = [
  { t: 0, color: '#1c1816', a: 1 }, { t: 0.12, color: '#2e2622', a: 1 }, { t: 0.25, color: '#5a3220', a: 1 },
  { t: 0.4, color: '#a05a2a', a: 1 }, { t: 0.58, color: '#e0a060', a: 1 }, { t: 0.75, color: '#fbe0a8', a: 1 },
  { t: 0.9, color: '#fff6e4', a: 1 },
];
const SOOT_RAMP: Gradient = [{ t: 0, color: '#1a1716', a: 1 }, { t: 0.45, color: '#332d2a', a: 1 }, { t: 1, color: '#5c5450', a: 1 }];
const SOOT = '#4e4640';
const look: Record<string, Gradient> = {
  launch_smoke: g([[0, '#8a6a50', 0], [0.08, '#6a5a50', 0.6], [0.5, SOOT, 0.4], [1, SOOT, 0]]),
  launch_flare: g([[0, '#ffffff', 1], [0.4, P[4], 0.9], [1, P[3], 0]]),
  charge: g([[0, P[3], 0], [0.5, P[4], 0.8], [1, P[3], 0]]),
  // The wisp each pacer leaves: born a dull exhaust orange, cools to grey-brown soot, swells and thins out.
  wisp: g([[0, '#b07a50', 0], [0.05, '#8a6248', 0.42], [0.3, SOOT, 0.28], [0.65, '#5a524c', 0.1], [1, '#5e5852', 0]]),
  shed_ember: g([[0, P[4], 1], [0.3, P[3], 1], [0.7, P[2], 0.8], [1, P[1], 0]]),
  pacer: g([[0, '#000000', 0], [1, '#000000', 0]]),
  casing: g([[0, '#6a3014', 1], [1, '#6a3014', 1]]),
  exhaust: g([[0, P[3], 0.9], [1, P[2], 0.9]]),
  ember: g([[0, P[4], 1], [1, P[4], 1]]),
  hit_sparks: g([[0, P[4], 1], [0.2, P[3], 1], [0.65, P[2], 0.9], [1, P[1], 0]]),
  hit_flash: g([[0, P[4], 1], [0.5, P[3], 0.8], [1, P[2], 0]]),
  hit_burst: g([[0, '#ffffff', 1], [0.35, '#ffffff', 1], [0.5, '#ffffff', 0.7], [0.62, '#ffffff', 0.2], [0.7, '#ffffff', 0], [1, '#ffffff', 0]]),
  // Soot: alpha only; its shade comes from the soot material's noise ramp (dark heart, lighter lumps).
  hit_soot: g([[0, '#ffffff', 0], [0.1, '#ffffff', 0.6], [0.5, '#ffffff', 0.42], [1, '#ffffff', 0]]),
  hit_debris: g([[0, '#3a2e28', 1], [0.7, '#2e2622', 1], [1, '#2e2622', 0]]),
};

const once = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 2, bursts: [{ time, count: 1 }] });

/** Pacers per arc: each dies at a random point along it and leaves a wisp and an ember there. */
const PACERS = 30;
const SHED = [{ trigger: 'death' as const, emitter: 'wisp' }, { trigger: 'death' as const, emitter: 'shed_ember' }];
const HIT = (i: number) => ['hit_sparks', 'hit_flash', 'hit_burst', 'hit_soot', 'hit_debris'].map((n) => ({ trigger: 'death' as const, emitter: `${n}_${i}` }));

/**
 * The visible layers and the pacers of one arc of dart `i`. Arc 0 flies from the hand to the point where the
 * projectile is when the dart crosses its line; arc 1 is launched from the projectile there, onto `to`.
 */
function segment(i: number, seg: 0 | 1): Emitter[] {
  const d = DARTS[i]!;
  const cross = d.at + d.a[0];
  const u = cross / L;
  const mid: Vec3 = [SPAN * u, LINE_H * 4 * u * (1 - u), 0];
  const disp: Vec3 = seg === 0 ? mid : [SPAN - mid[0] + d.land[0], -mid[1] + d.land[1], d.land[2]];
  const [life, h] = seg === 0 ? d.a : d.b;
  const { v, g: gr } = arc(disp, life, h);
  const tag = `${i}_${seg}`;
  const t0 = seg === 0 ? d.at : cross;
  const base = { phase: 'travel' as const, anchor: seg === 0 ? 'source' as const : 'projectile' as const, aim: true, ...once(t0) };
  const layer = (id: string, size: number, stretch: number, blend: 'alpha' | 'additive', intensity: number, order: number, extra: Partial<Emitter> = {}): Emitter => ({
    id: `${id}_${tag}`, ...base, lifetime: life, size: size * d.s, shape: { type: 'point' }, space: 'world', velocity: v, gravity: gr,
    colorOverLifetime: [], render: { mode: 'stretched', stretch, texture: 'spark', blend, intensity, order }, ...extra,
  });
  return [
    {
      id: `pacer_${tag}`, ...base, bursts: [{ time: t0, count: PACERS }], maxParticles: PACERS + 2,
      lifetime: [0.012, life], size: 0.01, shape: { type: 'point' }, space: 'world', velocity: v, gravity: gr,
      colorOverLifetime: [], subEmitters: SHED,
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1 },
    },
    layer('casing', 0.1, 0.03, 'alpha', 1, 0),
    layer('exhaust', 0.1, 0.035, 'additive', 1.6, 1, { render: { mode: 'stretched', stretch: 0.035, texture: 'soft_circle', blend: 'additive', intensity: 1.6, material: 'flame', order: 1 } }),
    layer('ember', 0.07, 0.008, 'additive', 2.8, 2, { render: { mode: 'stretched', stretch: 0.008, texture: 'soft_circle', blend: 'additive', intensity: 2.8, order: 2 }, ...(seg === 1 ? { subEmitters: HIT(i) } : {}) }),
  ];
}

/**
 * Each dart's landing, its own: burst size and how many lobes, a stretch along its own heave (0 = round billboard),
 * turn, where the fireball clip starts and how much of it plays, the soot it leaves, its chunks and its spark jet.
 */
const LAND = [
  { size: [0.74, 0.88], n: 2, str: 0, v: [0.15, 0.5, 0], rot: [5, 50], start: 0, cyc: 0.34, life: [0.55, 0.7], soot: { n: 7, size: [0.16, 0.34], v: [0.3, 0.42, 0.05] }, chips: { n: 9, v: [0.33, 1.7, 0.2] }, sparks: { n: 16, v: [0.91, 1.5, 0.2] } },
  { size: [0.5, 0.6], n: 1, str: 0.55, v: [0.7, 0.35, 0], rot: [0, 0], start: 4, cyc: 0.28, life: [0.45, 0.5], soot: { n: 5, size: [0.12, 0.26], v: [0.42, 0.3, -0.1] }, chips: { n: 5, v: [0.61, 1.2, -0.2] }, sparks: { n: 11, v: [1.19, 0.9, -0.3] } },
  { size: [0.84, 1.01], n: 1, str: 0, v: [0.05, 0.55, 0], rot: [200, 240], start: 2, cyc: 0.32, life: [0.65, 0.75], soot: { n: 8, size: [0.18, 0.4], v: [0.2, 0.5, 0] }, chips: { n: 10, v: [0.11, 1.9, 0.3] }, sparks: { n: 14, v: [0.35, 1.9, 0.3] } },
  { size: [0.41, 0.5], n: 3, str: 0, v: [0.3, 0.3, 0], rot: [100, 170], start: 6, cyc: 0.26, life: [0.4, 0.55], soot: { n: 4, size: [0.1, 0.22], v: [0.38, 0.35, 0.1] }, chips: { n: 4, v: [0.5, 1.3, 0.4] }, sparks: { n: 9, v: [0.98, 1.1, 0.5] } },
  { size: [0.58, 0.71], n: 1, str: 0.4, v: [0.25, 0.85, 0], rot: [0, 0], start: 1, cyc: 0.3, life: [0.55, 0.6], soot: { n: 6, size: [0.14, 0.3], v: [0.25, 0.6, -0.05] }, chips: { n: 7, v: [-0.11, 1.8, 0.1] }, sparks: { n: 13, v: [0.14, 2.0, -0.2] } },
  { size: [0.64, 0.77], n: 2, str: 0, v: [0.35, 0.4, 0], rot: [280, 330], start: 3, cyc: 0.29, life: [0.5, 0.65], soot: { n: 6, size: [0.14, 0.32], v: [0.45, 0.38, 0.1] }, chips: { n: 8, v: [0.72, 1.1, -0.3] }, sparks: { n: 15, v: [1.33, 1.0, 0.1] } },
] as const;

function landing(i: number): Emitter[] {
  const k = LAND[i]!;
  const sub = { sub: true, anchor: 'target' as const, loop: false, rate: 0, space: 'world' as const, colorOverLifetime: [] };
  return [
    {
      // A one-frame hot flash at the contact point, stretched along the dart's own heave.
      id: `hit_flash_${i}`, ...sub, bursts: [{ time: 0, count: 1 }], maxParticles: 2, lifetime: 0.2, speed: 0,
      size: k.size[0] * 0.45, shape: { type: 'point' }, velocity: [k.v[0], k.v[1], 0], sizeOverLifetime: [[0, 0.7], [0.2, 1], [1, 0.3]],
      render: { mode: 'stretched', stretch: 0.18, texture: 'soft_circle', blend: 'additive', intensity: 2.2, material: 'flame', order: 3 },
    },
    {
      // The fireball: lumpy lobes of the burst clip, each landing turned, sized, stretched and started its own way.
      id: `hit_burst_${i}`, ...sub, bursts: [{ time: 0, count: k.n }], maxParticles: 4 * k.n, lifetime: [k.life[0], k.life[1]],
      speed: k.n > 1 ? [0.1, 0.3] : 0, size: [k.size[0], k.size[1]], rotation: [k.rot[0], k.rot[1]],
      shape: { type: 'sphere', radius: k.n > 1 ? 0.09 : 0.02 }, velocity: [k.v[0], k.v[1], k.v[2]], gravity: 0.4,
      sizeOverLifetime: [[0, 0.55], [0.25, 1], [1, 1.2]],
      textureSheet: { cols: 8, rows: 8, mode: 'lifetime', cycles: k.cyc, startFrame: k.start },
      render: k.str > 0
        ? { mode: 'stretched', stretch: k.str, texture: BURST, blend: 'alpha', intensity: 1, material: 'burst', order: 2 }
        : { mode: 'billboard', texture: BURST, blend: 'alpha', intensity: 1, material: 'burst', order: 2 },
    },
    {
      // Soot rolling out of the fire: torn, stretched along the drift, eroded by noise; the landings' soot overlaps
      // into one drifting smear.
      id: `hit_soot_${i}`, ...sub, bursts: [{ time: 0.02, count: k.soot.n }], maxParticles: 3 * k.soot.n, lifetime: [1.1, 1.7],
      speed: [0.05, 0.25], size: [k.soot.size[0], k.soot.size[1]], rotation: [0, 360], shape: { type: 'sphere', radius: 0.1 },
      velocity: [k.soot.v[0], k.soot.v[1], k.soot.v[2]], noise: { strength: 0.18, frequency: 0.8, scrollSpeed: 0.3, octaves: 2 },
      sizeOverLifetime: [[0, 0.5], [0.35, 1.1], [1, 1.9]],
      render: { mode: 'stretched', stretch: 0.9, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'soot', order: 1 },
    },
    {
      // Dark chunks thrown out of the hit, falling and skipping on the ground.
      id: `hit_debris_${i}`, ...sub, bursts: [{ time: 0, count: k.chips.n }], maxParticles: 4 * k.chips.n, lifetime: [0.6, 0.95],
      speed: [0.7, 1.7], size: [0.028, 0.055], rotation: [0, 360], shape: { type: 'sphere', radius: 0.05 },
      velocity: [k.chips.v[0], k.chips.v[1], k.chips.v[2]], gravity: 7, collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.2 },
      textureSheet: { cols: 4, rows: 4, mode: 'fps', fps: 0.001, startFrame: [0, 15.99] },
      render: { mode: 'billboard', texture: DEBRIS, blend: 'alpha', intensity: 1, order: 3 },
    },
    {
      id: `hit_sparks_${i}`, ...sub, bursts: [{ time: 0, count: k.sparks.n }], maxParticles: 4 * k.sparks.n, lifetime: [0.18, 0.45],
      speed: [0.5, 2.2], size: [0.013, 0.024], shape: { type: 'sphere', radius: 0.03 },
      velocity: [k.sparks.v[0], k.sparks.v[1], k.sparks.v[2]], gravity: 8, collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.3 },
      render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.4, order: 2 },
    },
  ];
}

const DART_LAYERS = DARTS.flatMap((_, i) => [...segment(i, 0), ...segment(i, 1)]);
const colorOf = (id: string): Gradient => look[id] ?? look[id.replace(/(_\d+)+$/, '')]!;

const emitters: Emitter[] = [
  // ---- residue: smoke under everything ----
  {
    id: 'launch_smoke', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0.1, count: 5 }], maxParticles: 6,
    lifetime: [1.0, 1.3], speed: [0.1, 0.3], size: [0.25, 0.38], rotation: [0, 360], shape: { type: 'sphere', radius: 0.08 },
    space: 'world', velocity: [-0.2, 0.3, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.5]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  {
    // A wisp of smoke where a pacer died: it lingers, swells, drifts up and thins.
    id: 'wisp', sub: true, anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 400,
    lifetime: [0.8, 1.2], speed: [0.02, 0.1], size: [0.06, 0.1], rotation: [0, 360], shape: { type: 'sphere', radius: 0.015 },
    space: 'world', velocity: [0.22, 0.08, 0], noise: { strength: 0.06, frequency: 1, scrollSpeed: 0.3, octaves: 2 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.25, 1.4], [1, 2.4]],
    render: { mode: 'stretched', stretch: 1.3, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
  },
  // ---- launch ----
  {
    id: 'charge', phase: 'anticipation', anchor: 'source', ...once(0.02), lifetime: 0.16, size: 0.22,
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.8, 1], [1, 0.7]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.6, material: 'flame', order: 1 },
  },
  {
    id: 'launch_flare', phase: 'travel', anchor: 'source', aim: true, ...once(0), lifetime: 0.1, size: 0.14,
    shape: { type: 'point' }, space: 'local', velocity: [0.4, 0.1, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.7], [0.3, 1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 1.2, texture: 'soft_circle', blend: 'additive', intensity: 2.2, order: 1 },
  },
  // ---- darts ----
  ...DART_LAYERS,
  {
    // An ember dropped where a pacer died, falling and cooling.
    id: 'shed_ember', sub: true, anchor: 'source', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 400,
    lifetime: [0.25, 0.55], speed: [0.1, 0.5], size: [0.012, 0.022], shape: { type: 'sphere', radius: 0.02 }, space: 'world',
    gravity: 2.5, noise: { strength: 0.15, frequency: 2, scrollSpeed: 0.5, octaves: 1 }, colorOverLifetime: [],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2, order: 1 },
  },
  // ---- each dart's landing: its own shape, size, turn, clip start and timing ----
  ...DARTS.flatMap((_, i) => landing(i)),
];

export default defineEffect({
  id: 'projectile/homing_swarm',
  style: 'realistic',
  taxonomy: { role: 'projectile', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: DURATION,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: ANTIC },
    { name: 'travel', start: ANTIC, end: ANTIC + L },
    { name: 'impact', start: ANTIC + L, end: ANTIC + lastHit + 0.3 },
    { name: 'linger', start: ANTIC + lastHit + 0.3, end: DURATION },
  ],
  motion: { kind: 'homing', height: LINE_H },
  defaultElement: 'fire',
  elements: { fire: { gradients: Object.fromEntries([...emitters.map((e) => [e.id, colorOf(e.id)])]) } },
  materials: {
    cloud: { nodes: [
      { node: 'distortion', strength: 0.14, scale: 0.9, scroll: [0, 0.1] },
      { node: 'noise', scale: 0.7, scroll: [0, 0.05], octaves: 3, seed: 5 },
      { node: 'dissolve', from: 0, to: 0.3, edge: 0.3, edgeColor: '#4a3e38' },
      { node: 'soft', distance: 0.3 },
    ] },
    // Fireball: the clip's luma through the blackbody ramp, its rim warped and eaten by noise as it burns out.
    burst: { nodes: [
      { node: 'flipbook', blend: true },
      { node: 'noise', scale: 2.4, scroll: [0, 0.3], octaves: 3, seed: 11 },
      { node: 'ramp', input: 'luma', gradient: BLACKBODY },
      { node: 'dissolve', from: 0, to: 1, edge: 0.08, edgeColor: '#5a3220' },
      { node: 'soft', distance: 0.35 },
    ] },
    // Soot: soft blob warped and noise-eroded; the noise drives a dark-to-lit soot ramp, so it reads lit and lumpy.
    soot: { nodes: [
      { node: 'distortion', strength: 0.18, scale: 0.8, scroll: [0.05, 0.12] },
      { node: 'noise', scale: 0.9, scroll: [0.03, 0.08], octaves: 3, seed: 13 },
      { node: 'ramp', input: 'mask', gradient: SOOT_RAMP },
      { node: 'dissolve', from: 0.05, to: 0.4, edge: 0.35, edgeColor: '#2a2420' },
      { node: 'soft', distance: 0.45 },
    ] },
    flame: { nodes: [
      { node: 'distortion', strength: 0.1, scale: 1.2, scroll: [0, 0.3] },
      { node: 'noise', scale: 0.6, scroll: [0, 0.2], octaves: 2, seed: 7 },
      { node: 'soft', distance: 0.3 },
    ] },
  },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: colorOf(e.id) })),
  lights: [
    { id: 'hit', anchor: 'target', phase: 'impact', color: '#ffc27a', intensity: [[0, 0.4], [0.3, 1.6], [1, 0]], range: 1.2 },
  ],
  feel: { hitstop: { seconds: 0.03 } },
});
