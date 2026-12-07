// environment_loop/sparks, toon (fire, lightning; idle): a broken duct juts in from the left and its torn mouth spits
// sparks at intervals. The duct is a dark flat strip with a slate rim (reads on dark and light backgrounds) ending in a
// jagged torn lip around a black hole with a small hot glow inside. Between bursts the mouth only fizzes (tiny crackle
// stars). In irregular bursts of three strengths it bangs: a star flash in three bands, short zaps with dark edges, a
// shower of dark-backed spark streaks that fall to the ground and bounce, a soft glow pop, and after the bigger bursts a
// slate puff in a dark shell that shrinks away.
// Seamless loop: one loop phase of P s; the duct and the mouth live one period and are reborn identical, the fizz is a
// constant stream of short lives (shorter than the first frame time, so no seed is needed), and every burst dies
// before the period ends. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Idle tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
/** taxonomy/element.yaml ramps, dark to light, muted a little for the idle tier. */
const FIRE = ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'].map((c) => mute(c, 0.15)) as unknown as Palette;
const LIGHTNING = ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'].map((c) => mute(c, 0.15)) as unknown as Palette;
/** Per element: duct rim, duct body, torn lip, smoke, smoke shell. */
type Rest = [rim: string, body: string, lip: string, smoke: string, shell: string];
const REST: Record<string, Rest> = {
  fire: ['#5e5450', '#24201e', '#433c38', '#6c625e', '#3a3230'],
  lightning: ['#56566e', '#1e1e2a', '#3c3c50', '#6a6a82', '#363648'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const P = 2.4; // loop period
/** Bursts: [time in the loop, strength 1..3]. Irregular; none after 1.55 s, so every spark is gone before the seam. */
const POPS: [number, 1 | 2 | 3][] = [[0.3, 3], [0.62, 1], [0.95, 2], [1.3, 1], [1.5, 3]];
const DUCT = 1.75; // duct length, from the mouth (the source point) to the left
/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies inside the disc, so a mesh is one flat colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const ZAP_V = 3; // zaps shoot out at this speed; their length comes from it (length = size + speed * stretch)
const dir = (deg: number): [number, number, number] => [Math.cos((deg * Math.PI) / 180) * ZAP_V, Math.sin((deg * Math.PI) / 180) * ZAP_V, 0];
const boltTex = (layer: 'out' | 'body' | 'core') => ({ file: `textures/toon/bolt_a_${layer}.png` });

const base = (o: Partial<Emitter> & Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'>): Emitter => ({
  phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'local', ...o,
});
/** Bursts of strength >= `min`. */
const popsFrom = (min: number, dt = 0) => POPS.filter(([, s]) => s >= min).map(([t]) => ({ time: +(t + dt).toFixed(3), count: 1 }));
const popsOf = (s: number, count: number, dt = 0) => POPS.filter(([, x]) => x === s).map(([t]) => ({ time: +(t + dt).toFixed(3), count }));

/** Zaps out of the mouth (degrees, 0 = +x; the duct lies along -x): three bands of a bolt quad, head at the mouth. */
const ZAPS = [{ deg: 20, min: 1, dt: 0 }, { deg: -45, min: 2, dt: 0.03 }, { deg: 70, min: 3, dt: 0.05 }, { deg: -95, min: 3, dt: 0.02 }];

const build = (L: Palette, [rimC, bodyC, lipC, smokeC, shellC]: Rest): Emitter[] => [
  // Cold/warm glow around the mouth: the only soft layer, low alpha.
  base({
    id: 'glow', lifetime: P + 0.02, size: 0.9, colorOverLifetime: bandsAt([[0, L[2], 0.025]]),
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  }),
  // The duct: a flat-shaded slate tube reaching left from the mouth, with a dark collar band near the torn end.
  ...([['duct', rimC, 0.16, 0, 'back', DUCT], ['collar', bodyC, 0.19, 0, 'back', 0.14]] as const).map(([id, color, r, lead, cull, len]) => base({
    id, lifetime: P + 0.02, size: 1, rotation3d: [0, 0, 90], textureSheet: FLAT, colorOverLifetime: bandsAt([[0, color, 1]]),
    render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: r, radiusTop: r, height: len + lead, segments: 20 }, texture: 'disc', blend: 'alpha', intensity: 1, cull },
  })),
  // The torn mouth: a jagged lip, a black hole and a small hot glow inside.
  base({
    id: 'lip', lifetime: P + 0.02, size: 0.62, rotation: 14, colorOverLifetime: bandsAt([[0, bodyC, 1]]),
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  }),
  base({
    id: 'hole', lifetime: P + 0.02, size: 0.26, colorOverLifetime: bandsAt([[0, lipC, 1]]),
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
  base({
    id: 'hot', lifetime: [0.1, 0.14], size: [0.1, 0.13], rate: 22, maxParticles: 6, bursts: [{ time: 0, count: 2 }],
    colorOverLifetime: bandsAt([[0, L[3], 1], [0.6, L[2], 1]]), sizeOverLifetime: [[0, 0.7], [0.3, 1.1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Fizz: tiny crackle stars winking at the mouth between bursts.
  base({
    id: 'fizz', lifetime: [0.07, 0.1], size: [0.07, 0.1], maxParticles: 6, rate: 16, speed: [0.3, 0.7], bursts: [],
    shape: { type: 'sphere', radius: 0.05 }, rotation: [0, 90],
    colorOverLifetime: bandsAt([[0, L[4], 1], [0.5, L[2], 1]]), sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  }),
  // Glow pop on each burst.
  base({
    id: 'glow_pop', lifetime: 0.16, size: 1.3, bursts: popsFrom(1), maxParticles: 3,
    colorOverLifetime: bandsAt([[0, L[3], 0.04], [0.5, L[2], 0.02]]), sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.9]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  }),
  // Smoke after the bigger bursts: a dark shell under a slate puff, drifting up and right; both shrink to nothing.
  ...([['smoke_shell', shellC, 0.5, 0.92], ['smoke', smokeC, 0.4, 0.85]] as const).map(([id, color, size, a]) => base({
    id, lifetime: 0.6, size, maxParticles: 4, bursts: popsFrom(2, 0.04), velocity: [0.35, 0.75, 0], rotation: 30,
    space: 'world', colorOverLifetime: bandsAt([[0, color, a]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1.05], [0.45, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  })),
  // Sparks: per strength a dark streak set (reads on light backgrounds) and a pale-headed streak set.
  ...([1, 2, 3] as const).flatMap((s) => ([['back', L[0], L[1], 0.24], ['hot', L[4], L[2], 0.15]] as const).map(([band, c0, c1, size]) => base({
    id: `sparks${s}_${band}`, lifetime: [0.5, 0.7], size: [size * 0.85, size], maxParticles: 24, speed: [1.4, 3.0],
    bursts: popsOf(s, 4 + 3 * s), shape: { type: 'sphere', radius: 0.04 }, space: 'world', velocity: [1.0, 0.6, 0], gravity: 8,
    collision: { plane: 'ground', bounce: 0.4, dampen: 0.5, lifetimeLoss: 0.3 },
    colorOverLifetime: band === 'hot' ? bandsAt([[0, c0, 1], [0.2, L[3], 1], [0.55, c1, 1]]) : bandsAt([[0, c0, 1], [0.7, c1, 0.85]]),
    sizeOverLifetime: [[0, 1], [0.8, 0.8], [1, 0.15]],
    render: { mode: 'stretched', stretch: 0.09, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  }))),
  // Zaps: three stacked bolt bands (dark out, mid body, pale core).
  ...ZAPS.flatMap((z, i) => ([['out', L[0], L[0]], ['body', L[1], L[1]], ['core', L[4], L[3]]] as const).map(([layer, hot, cool]) => base({
    id: `zap${i}_${layer}`, lifetime: 0.08, size: 0.3, velocity: dir(z.deg), maxParticles: 3, bursts: popsFrom(z.min, z.dt),
    space: 'world', colorOverLifetime: bandsAt([[0, hot, 1], [0.6, cool, 1]]), sizeOverLifetime: [[0, 0.8], [0.3, 1.1], [1, 0.85]],
    render: { mode: 'stretched', stretch: (0.75 - 0.3) / ZAP_V, texture: boltTex(layer), blend: 'alpha', intensity: 1, order: 1 },
  }))),
  // Flash: a star in three bands (dark out, mid, near-white core), scaled by strength.
  ...([1, 2, 3] as const).flatMap((s) => ([['out', L[0], L[1], 1], ['mid', L[2], L[2], 0.78], ['core', L[4], L[3], 0.48]] as const).map(([band, c, late, k], i) => base({
    id: `flash${s}_${band}`, lifetime: i < 2 ? 0.12 + 0.01 * s : 0.1 + 0.01 * s, size: (0.5 + 0.25 * s) * k, rotation: 12 + i * 18,
    maxParticles: 3, bursts: popsOf(s, 1),
    colorOverLifetime: bandsAt([[0, c, 1], [0.6, late, 1]]), sizeOverLifetime: [[0, 0.5], [0.25, 1.15], [1, 0.45]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 2 },
  }))),
];

const grads = (p: Palette, r: Rest) => Object.fromEntries(build(p, r).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

/** Light: a low idle with a spike at every burst (by strength); the same value at both ends of the loop. */
const lightCurve = (): [number, number][] => {
  const pts: [number, number][] = [[0, 0.45]];
  for (const [t, s] of POPS) pts.push([(t - 0.01) / P, 0.45], [t / P, 0.45 + 0.35 * s], [(t + 0.08) / P, 0.45]);
  pts.push([1, 0.45]);
  return pts;
};

export default defineEffect({
  id: 'environment_loop/sparks',
  style: 'toon',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: P,
  seed: 3,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: {
    fire: { gradients: grads(FIRE, REST.fire!) },
    lightning: { gradients: grads(LIGHTNING, REST.lightning!) },
  },
  emitters: build(FIRE, REST.fire!),
  lights: [{ id: 'flicker', anchor: 'source', phase: 'loop', color: 'element', intensity: lightCurve(), range: 2.5 }],
});
