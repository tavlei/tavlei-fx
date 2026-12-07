// projectile/homing_swarm, realistic (fire, damage): six small incendiary darts loosed from `from` one after another
// that curve off the line and weave in onto `to`. Anticipation: the charge lights at the hand: a hot flare stretched
// along the throw and a puff of launch smoke. Travel: each dart flies two physical arcs (FXIR gravity): from the hand
// to a point on the (invisible) projectile line, then from there onto its own spot around `to`; each arc bulges its
// own way and amount, so the paths cross and weave as S and C curves (no two alike, no mirror pair). A dart is a
// white-hot ember head over a short orange exhaust streak and a dark casing streak (so it reads on light ground).
// Invisible pacers ride each arc and die at random points along it; each leaves a thin exhaust wisp stretched along
// the flight (born dull orange, cooling to grey-brown soot, shearing and thinning within about a second) and a falling
// ember. Impact: each dart lands on its own spot with a small flash, a short spark jet and a few flame licks torn out
// of the hit (stretched, cooling through a desaturated blackbody to soot); a thin soot column rises after. Numbers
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
  { at: 0.03, a: [0.24, -0.26], b: [0.22, 0.19], s: 0.9, land: [0.02, -0.2, -0.15] },
  { at: 0.055, a: [0.17, 0.42], b: [0.32, 0.1], s: 1.05, land: [-0.12, 0.08, -0.25] },
  { at: 0.09, a: [0.28, 0.2], b: [0.16, -0.12], s: 0.85, land: [0.06, 0.34, 0.2] },
  { at: 0.11, a: [0.2, -0.36], b: [0.25, -0.08], s: 0.95, land: [-0.02, -0.04, 0.3] },
  { at: 0.15, a: [0.26, -0.12], b: [0.17, 0.22], s: 0.8, land: [0.1, -0.3, -0.05] },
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
  hit_flash: g([[0, '#ffffff', 1], [0.35, P[4], 0.85], [0.7, P[3], 0.4], [1, P[2], 0]]),
  hit_sparks: g([[0, P[4], 1], [0.2, P[3], 1], [0.65, P[2], 0.9], [1, P[1], 0]]),
  hit_burst: g([[0, P[4], 0.95], [0.2, P[3], 0.9], [0.45, '#c47c44', 0.65], [0.75, '#6a5246', 0.3], [1, '#4e4640', 0]]),
  soot: g([[0, SOOT, 0], [0.15, SOOT, 0.5], [0.55, '#5a524c', 0.28], [1, '#625c56', 0]]),
};

const once = (time = 0) => ({ loop: false, rate: 0, speed: 0, maxParticles: 2, bursts: [{ time, count: 1 }] });

/** Pacers per arc: each dies at a random point along it and leaves a wisp and an ember there. */
const PACERS = 30;
const SHED = [{ trigger: 'death' as const, emitter: 'wisp' }, { trigger: 'death' as const, emitter: 'shed_ember' }];
const HIT = ['hit_flash', 'hit_sparks', 'hit_burst'].map((emitter) => ({ trigger: 'death' as const, emitter }));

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
    layer('ember', 0.07, 0.008, 'additive', 2.8, 2, { render: { mode: 'stretched', stretch: 0.008, texture: 'soft_circle', blend: 'additive', intensity: 2.8, order: 2 }, ...(seg === 1 ? { subEmitters: HIT } : {}) }),
  ];
}

const DART_LAYERS = DARTS.flatMap((_, i) => [...segment(i, 0), ...segment(i, 1)]);
const colorOf = (id: string): Gradient => look[id] ?? look[id.replace(/_\d+_\d+$/, '')]!;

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
  {
    id: 'soot', phase: 'impact', anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0.05, count: 5 }, { time: 0.16, count: 4 }], maxParticles: 12,
    lifetime: [1.0, 1.4], speed: [0.1, 0.3], size: [0.16, 0.26], rotation: [0, 360], shape: { type: 'sphere', radius: 0.2 },
    space: 'world', velocity: [0.12, 0.6, 0], noise: { strength: 0.08, frequency: 1, scrollSpeed: 0.3, octaves: 2 },
    colorOverLifetime: [], sizeOverLifetime: [[0, 0.5], [0.35, 1.2], [1, 2]],
    render: { mode: 'stretched', stretch: 0.9, texture: 'soft_circle', blend: 'alpha', intensity: 1, material: 'cloud', order: -1 },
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
  // ---- each dart's landing ----
  {
    // Each landing: a few flame licks torn out of the hit, stretched along their throw, cooling to soot.
    id: 'hit_burst', sub: true, anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count: 6 }], maxParticles: 48,
    lifetime: [0.25, 0.45], speed: [0.5, 1.3], size: [0.13, 0.2], rotation: [0, 360], shape: { type: 'sphere', radius: 0.04 }, space: 'world',
    velocity: [0.3, 0.5, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.6], [0.3, 1.2], [1, 1.5]],
    render: { mode: 'stretched', stretch: 0.25, texture: 'soft_circle', blend: 'alpha', intensity: 1.3, material: 'flame', order: 2 },
  },
  {
    id: 'hit_flash', sub: true, anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 8,
    lifetime: 0.08, speed: 0, size: 0.18, shape: { type: 'point' }, space: 'world', velocity: [0.6, 0.15, 0], colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.3, texture: 'soft_circle', blend: 'additive', intensity: 2.2, material: 'flame', order: 3 },
  },
  {
    id: 'hit_sparks', sub: true, anchor: 'target', loop: false, rate: 0, bursts: [{ time: 0, count: 12 }], maxParticles: 80,
    lifetime: [0.2, 0.45], speed: [0.6, 2.2], size: [0.014, 0.024], shape: { type: 'sphere', radius: 0.03 }, space: 'world',
    velocity: [0.9, 1.4, 0], gravity: 8, collision: { plane: 'ground', bounce: 0.35, dampen: 0.45, lifetimeLoss: 0.3 },
    colorOverLifetime: [],
    render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2.4, order: 2 },
  },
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
