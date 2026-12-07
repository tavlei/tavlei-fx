// environment_loop/broken_wire, toon, lightning (idle): a torn cable hangs into view and its frayed end spits sparks.
// The cable is a dark flat strip with a slate rim (reads on dark and light backgrounds), hung from a small round
// insulator near the top of the view and ending in a splayed tuft of strands. Most of the time the tip only fizzes (tiny crackle stars and a faint cold glow); in irregular bursts of
// three strengths it pops: a small star flash in three bands, short jagged arcs that snap out of the tip in a flurry,
// a soft blue glow pop, dark-backed streak sparks that spray out, fall and bounce on the ground, and after the big
// pops a small slate puff. Seamless loop: one loop phase of P s; the cable and the base glow live one period and are
// reborn identical, the fizz is a stream of short lives, and every burst dies before the period ends, so the last frame
// flows into the first. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Idle tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
/** taxonomy/element.yaml ramp of lightning, dark to light, muted a little for the idle tier. */
const LIGHTNING = ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'].map((c) => mute(c, 0.2)) as unknown as Palette;
/** Neutral as a cool slate (a pure grey ramp reads colourless). */
const NEUTRAL: Palette = ['#1c2330', '#3e4f66', '#7d93ad', '#c6d4e4', '#f4f8fc'];
/** Per element: cable rim, cable core, strands, smoke. */
const REST: Record<string, [rim: string, core: string, strands: string, smoke: string]> = {
  lightning: ['#5a5874', '#1f1d2c', '#3a3852', '#6a6884'],
  neutral: ['#56606e', '#1c2128', '#38404c', '#6a7480'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const P = 2.4; // loop period
/** Pops: [time in the loop, strength 1..3]. Irregular; none after 1.75 s, so every spark is gone before the seam. */
const POPS: [number, 1 | 2 | 3][] = [[0.14, 3], [0.5, 1], [0.6, 2], [1.02, 1], [1.28, 3], [1.4, 1], [1.72, 2]];
const at = (pick: (s: number) => number, dt = 0) =>
  POPS.map(([t, s]) => ({ time: +(t + dt).toFixed(3), count: pick(s) })).filter((b) => b.count > 0);

const CABLE_LEN = 1.9;
const SOLID = { file: 'textures/toon/pillar_solid.png' } as const;
const CREEP = 0.001; // stretched quads: a very slow drift only sets the axis (length = size + speed * stretch)
const TILT = 0.16; // x drift per unit of y drift: the cable hangs a little off vertical
const TOP = (CABLE_LEN - 0.08) / Math.hypot(1, TILT); // height of the cable's top end above the tip
const DRIFT = 0.05;
const dir = (deg: number): [number, number, number] => [Math.cos((deg * Math.PI) / 180) * DRIFT, Math.sin((deg * Math.PI) / 180) * DRIFT, 0];
const boltTex = (shape: 'a' | 'b', layer: 'out' | 'body' | 'core') => ({ file: `textures/toon/bolt_${shape}_${layer}.png` });

const base = (o: Partial<Emitter> & Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'>): Emitter => ({
  phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'local', ...o,
});

/** Arcs out of the tip: three aligned stretched bolt quads per family (head at the tip, reaching out along -axis).
 * Each family fires a flurry at every pop: at the pop and again a beat later (big pops twice more). */
const ARCS = [
  { shape: 'a', deg: 115, min: 1, dt: [0, 0.07] },
  { shape: 'b', deg: 15, min: 2, dt: [0.03, 0.1] },
  { shape: 'b', deg: 200, min: 1, dt: [0.05, 0.12] },
  { shape: 'a', deg: 60, min: 3, dt: [0.01, 0.09] },
] as const;
const arcs = (L: Palette): Emitter[] => ARCS.flatMap((f, i) =>
  ([['out', L[0], L[0]], ['body', L[2], L[1]], ['core', L[4], L[3]]] as const).map(([layer, hot, cool]) => base({
    id: `arc${i}_${layer}`, lifetime: 0.07, size: 0.22, maxParticles: 3, velocity: dir(f.deg),
    bursts: f.dt.flatMap((dt) => at((s) => (s >= f.min ? 1 : 0), dt)), shape: { type: 'point' }, space: 'world',
    colorOverLifetime: bandsAt([[0, hot, 1], [0.6, cool, 1]]),
    sizeOverLifetime: [[0, 0.8], [0.3, 1.1], [1, 0.8]],
    render: { mode: 'stretched', stretch: (0.6 - 0.22) / DRIFT, texture: boltTex(f.shape, layer), blend: 'alpha', intensity: 1, order: 1 },
  })));

const build = (L: Palette, [rimC, coreC, strandC, smokeC]: [string, string, string, string]): Emitter[] => [
  // Base glow: a faint cold disc around the tip, one particle per period (the only soft layer, low alpha).
  base({
    id: 'glow', lifetime: P + 0.02, size: 1.1, colorOverLifetime: bandsAt([[0, L[2], 0.025]]),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  }),
  // Glow pops with the bursts.
  base({
    id: 'glow_pop', lifetime: 0.16, size: 1.0, maxParticles: 3, bursts: at((s) => 1),
    colorOverLifetime: bandsAt([[0, L[3], 0.05], [0.5, L[2], 0.03]]), sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  }),
  // Smoke: after the big pops a small slate puff rolls up off the tip and shrinks away.
  base({
    id: 'smoke', lifetime: [0.5, 0.6], size: [0.26, 0.32], maxParticles: 4, bursts: at((s) => (s === 3 ? 2 : s === 2 ? 1 : 0), 0.04),
    shape: { type: 'sphere', radius: 0.05 }, speed: [0.05, 0.15], space: 'world', velocity: [0.05, 0.7, 0], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, smokeC, 0.8], [0.6, smokeC, 0.55]]),
    sizeOverLifetime: [[0, 0.3], [0.25, 1], [0.7, 1.1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  // The insulator the cable hangs from: an unseen carrier flies up the cable line at the start of each period and leaves
  // a round cap (slate rim, dark body) over the cable's top end, living one period.
  base({
    id: 'mount_carrier', lifetime: 0.05, size: 0.01, space: 'world', colorOverLifetime: bandsAt([[0, '#000000', 0]]),
    velocity: carry([TILT * TOP, TOP, 0], 0.05),
    subEmitters: [{ trigger: 'death', emitter: 'mount_rim' }, { trigger: 'death', emitter: 'mount' }],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  ...([['mount_rim', rimC, 0.26], ['mount', coreC, 0.18]] as const).map(([id, color, size]): Emitter => ({
    id, sub: true, anchor: 'source', loop: false, maxParticles: 2, lifetime: P + 0.06, speed: 0, size, rate: 0,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', colorOverLifetime: bandsAt([[0, color, 1]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  })),
  // The cable: a flat dark strip hanging from the insulator to the tip, with a slate rim; one particle per period.
  ...([['cable_rim', rimC, 0.12], ['cable', coreC, 0.075]] as const).map(([id, color, w]) => base({
    id, lifetime: P + 0.02, size: w, velocity: [-TILT * CREEP, -CREEP, 0], colorOverLifetime: bandsAt([[0, color, 1]]),
    render: { mode: 'stretched', stretch: (CABLE_LEN - w) / (CREEP * Math.hypot(1, TILT)), texture: SOLID, blend: 'alpha', intensity: 1 },
  })),
  // Frayed strands at the end: a dark splayed tuft, a hot tip on it.
  base({
    id: 'strands', lifetime: P + 0.02, size: 0.3, rotation: 18, colorOverLifetime: bandsAt([[0, strandC, 1]]),
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  base({
    id: 'tip', lifetime: P + 0.02, size: 0.1, colorOverLifetime: bandsAt([[0, L[2], 1]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // Fizz: tiny crackle stars that wink at the tip all the time (short lives: a seamless stream).
  base({
    id: 'fizz', lifetime: [0.08, 0.14], size: [0.07, 0.11], maxParticles: 6, rate: 22, speed: [0.2, 0.6],
    shape: { type: 'sphere', radius: 0.04 }, space: 'world', rotation: [0, 90],
    colorOverLifetime: bandsAt([[0, L[4], 1], [0.5, L[3], 1]]), sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Sparks: dark-backed streaks spraying out of the tip, falling and bouncing on the ground; count by pop strength.
  ...([['sparks_back', [0.16, 0.2], L[1], L[1]], ['sparks', [0.09, 0.11], L[4], L[3]]] as const).map(([id, size, c0, c1], i): Emitter => ({
    id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 30, lifetime: [0.3, 0.5], speed: [1.2, 2.6], size,
    rate: 0, bursts: at((s) => [0, 3, 6, 10][s]!), shape: { type: 'sphere', radius: 0.03 }, space: 'world',
    velocity: [0.3, 0.4, 0], gravity: 8, collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0.3 },
    colorOverLifetime: i === 0 ? bandsAt([[0, c0, 1], [0.6, c1, 0.8]]) : bandsAt([[0, c0, 1], [0.3, c1, 1], [0.65, L[2], 1]]),
    sizeOverLifetime: [[0, 1], [0.8, 0.8], [1, 0.2]],
    render: { mode: 'stretched', stretch: 0.08, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  })),
  ...arcs(L),
  // Pop flash: a small six-ray burst in three bands (dark outline, blue body, white core), bigger for stronger pops.
  ...([['flash_out', L[0], 0.55], ['flash', L[2], 0.44], ['flash_core', L[4], 0.28]] as const).map(([id, color, size], i) => base({
    id, lifetime: 0.09 - i * 0.015, size, maxParticles: 3, rotation: 10 + i * 20,
    bursts: [...at((s) => (s === 1 ? 1 : 0)), ...at((s) => (s === 2 ? 1 : 0))],
    colorOverLifetime: bandsAt([[0, color, 1]]), sizeOverLifetime: [[0, 0.5], [0.3, 1.15], [1, 0.6]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 2 },
  })),
  ...([['big_out', L[0], 0.95], ['big', L[2], 0.76], ['big_core', L[4], 0.48]] as const).map(([id, color, size], i) => base({
    id, lifetime: 0.11 - i * 0.015, size, maxParticles: 2, rotation: 25 + i * 15, bursts: at((s) => (s === 3 ? 1 : 0)),
    colorOverLifetime: bandsAt([[0, color, 1]]), sizeOverLifetime: [[0, 0.5], [0.25, 1.15], [1, 0.6]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 2 },
  })),
];

const grads = (p: Palette, r: [string, string, string, string]) =>
  Object.fromEntries(build(p, r).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

/** Light: a low cold idle with a spike at every pop (by strength); the same value at both ends of the loop. */
const lightCurve = (): [number, number][] => {
  const pts: [number, number][] = [[0, 0.5]];
  for (const [t, s] of POPS) pts.push([(t - 0.01) / P, 0.5], [t / P, 0.5 + 0.6 * s], [(t + 0.07) / P, 0.5]);
  pts.push([1, 0.5]);
  return pts;
};

export default defineEffect({
  id: 'environment_loop/broken_wire',
  style: 'toon',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: {
    lightning: { gradients: grads(LIGHTNING, REST.lightning!) },
    neutral: { gradients: grads(NEUTRAL, REST.neutral!) },
  },
  emitters: build(LIGHTNING, REST.lightning!),
  lights: [{ id: 'flicker', anchor: 'source', phase: 'loop', color: 'element', intensity: lightCurve(), range: 2.5 }],
});
