// environment_loop/broken_wire, toon, lightning (idle): a torn cable hangs into view; its loose lower end dangles from a
// kink and spits sparks. The cable is a dark flat strip with a slate rim (reads on dark and light backgrounds), hung
// from a small round insulator near the top of the view; below the kink a short loose end hangs down to a splayed tuft
// of strands. Between pops the tip only fizzes (tiny crackle stars, a faint cold glow). In irregular pops of three
// strengths the tip bangs: a six-ray flash in three bands, a flurry of jagged arcs with dark edges, a glow pop, a spray
// of dark-backed sparks that fall to the ground and bounce, a slate puff after the bigger pops, and the loose end whips
// away from the kick and swings back in four stepped poses (on twos, toon timing), alternating sides.
// Seamless loop: one loop phase of P s; the cable, insulator, base glow and tuft live one period and are reborn
// identical, the loose end is a chain of short-lived poses that covers the whole period, the fizz is a stream of short
// lives, and every pop dies before the period ends, so the last frame flows into the first. Placement below the kink
// rides unseen carriers (spec/src/bands.ts `carry`). Numbers are art, tuned by eye on the factory renders; none is a
// target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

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
/** Pops: [time in the loop, strength 1..3], on the whip pose grid. Irregular; none after 1.6 s, so every spark is gone before the seam. */
const POPS: [number, 1 | 2 | 3][] = [[0.15, 3], [0.5, 1], [0.6, 2], [1.0, 1], [1.3, 3], [1.4, 1], [1.6, 2]];
const CARRY = 0.05; // carrier life; its sub emitters fire ~2 steps after birth
const LEAD = 2 / 60;

const CABLE_LEN = 1.75; // from the kink (the source point) up to the insulator
const SEG = 0.6; // the loose end, from the kink down to the tip
const SOLID = { file: 'textures/toon/pillar_solid.png' } as const;
const CREEP = 0.001; // stretched quads: a very slow drift only sets the axis (length = size + speed * stretch)
const TILT = 0.16; // x drift per unit of y drift: the cable hangs a little off vertical
const TOP = (CABLE_LEN - 0.08) / Math.hypot(1, TILT); // height of the insulator above the kink
const DRIFT = 0.05;
const dir = (deg: number): [number, number, number] => [Math.cos((deg * Math.PI) / 180) * DRIFT, Math.sin((deg * Math.PI) / 180) * DRIFT, 0];
const boltTex = (shape: 'a' | 'b', layer: 'out' | 'body' | 'core') => ({ file: `textures/toon/bolt_${shape}_${layer}.png` });
const TIP = carry([0, -(SEG - 0.04), 0], CARRY);

const base = (o: Partial<Emitter> & Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'>): Emitter => ({
  phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'local', ...o,
});
const sub = (o: Partial<Emitter> & Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'>): Emitter => ({
  sub: true, anchor: 'source', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'point' }, space: 'world', ...o,
});
const HIDDEN = bandsAt([[0, '#000000', 0]]);
const carrier = (id: string, bursts: { time: number; count: number }[], subs: string[], velocity = TIP): Emitter => base({
  id, lifetime: CARRY, size: 0.01, maxParticles: 3, bursts, space: 'world', velocity, colorOverLifetime: HIDDEN,
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});

// ---- the loose end: rest pose between pops, four stepped whip poses after each pop ----
const WHIP_DT = 0.05; // one pose per 3 frames at 60 fps (toon "on twos" feel)
const POSE = [0.6, 1, -0.4, 0.15]; // share of the kick angle per pose: out, extreme, overshoot back, settle
const kick = (s: number, i: number) => (i % 2 === 0 ? 1 : -1) * (22 + 13 * s); // degrees, alternating sides
/** angle (deg, + = tip swings to +x) -> burst times. */
const poses = new Map<number, number[]>();
const addPose = (deg: number, t: number) => {
  const k = Math.round(deg / 5) * 5;
  poses.set(k, [...(poses.get(k) ?? []), +t.toFixed(3)]);
};
const whipping = (t: number) => POPS.some(([p]) => t >= p - 1e-6 && t < p + POSE.length * WHIP_DT - 1e-6);
/** A later pop cuts the earlier whip short: its poses stop at the next pop. */
const nextPop = (i: number) => (i + 1 < POPS.length ? POPS[i + 1]![0] : P);
POPS.forEach(([t, s], i) => POSE.forEach((f, j) => { if (t + j * WHIP_DT < nextPop(i) - 1e-6) addPose(kick(s, i) * f, t + j * WHIP_DT); }));
for (let t = 0; t < P - 1e-6; t += WHIP_DT) if (!whipping(t)) addPose(0, t);
/** One band of the loose end at one angle: a strip hanging from the kink (head at the kink, reaching along -axis). */
const segment = (band: 'rim' | 'core', deg: number, times: number[], color: string, w: number): Emitter => {
  const r = (deg * Math.PI) / 180;
  return base({
    id: `end_${band}_${deg < 0 ? 'm' : 'p'}${Math.abs(deg)}`, lifetime: WHIP_DT + 0.004, size: w, maxParticles: 2,
    bursts: times.map((time) => ({ time, count: 1 })), velocity: [-Math.sin(r) * CREEP, Math.cos(r) * CREEP, 0],
    colorOverLifetime: bandsAt([[0, color, 1]]),
    render: { mode: 'stretched', stretch: (SEG - w) / CREEP, texture: SOLID, blend: 'alpha', intensity: 1 },
  });
};

/** Tuft at the tip: shown only while the loose end hangs at rest (size 0 through every whip). */
const tuftSize = (): Curve => {
  const born = LEAD; // the tuft's carrier fires at loop time 0, the tuft is born ~2 steps later
  const life = P + 0.06;
  const pts: Curve = [[0, 1]];
  // whip windows, merged where a pop lands inside the previous whip
  const wins: [number, number][] = [];
  for (const [t] of POPS) {
    const end = t + POSE.length * WHIP_DT;
    const last = wins[wins.length - 1];
    if (last && t <= last[1] + 0.01) last[1] = Math.max(last[1], end);
    else wins.push([t, end]);
  }
  for (const [t, end] of wins) {
    const a = (t - born) / life, b = (end - born) / life;
    pts.push([a - 0.001, 1], [a, 0], [b, 0], [b + 0.001, 1]);
  }
  pts.push([1, 1]);
  return pts;
};

// ---- pops: carriers per strength fly to the tip and fire shared pop layers ----
const ARCS = [
  { shape: 'a', deg: 115, min: 1, dt: [0, 0.07] },
  { shape: 'b', deg: 15, min: 2, dt: [0.03, 0.1] },
  { shape: 'b', deg: 200, min: 1, dt: [0.05, 0.12] },
  { shape: 'a', deg: 60, min: 3, dt: [0.01, 0.09] },
  { shape: 'b', deg: 150, min: 3, dt: [0.04, 0.11] },
] as const;
/** Arcs: three aligned stretched bolt quads (head at the tip, reaching out along -axis); the body band is the ramp's
 * dark blue, so every arc has a dark edge around its pale core on light backgrounds too. */
const arcs = (L: Palette): Emitter[] => ARCS.flatMap((f, i) =>
  ([['out', L[0], L[0]], ['body', L[1], L[1]], ['core', L[4], L[3]]] as const).map(([layer, hot, cool]) => sub({
    id: `arc${i}_${layer}`, lifetime: 0.08, size: 0.34, velocity: dir(f.deg),
    bursts: f.dt.map((time) => ({ time, count: 1 })),
    colorOverLifetime: bandsAt([[0, hot, 1], [0.6, cool, 1]]),
    sizeOverLifetime: [[0, 0.8], [0.3, 1.1], [1, 0.85]],
    render: { mode: 'stretched', stretch: (1.0 - 0.34) / DRIFT, texture: boltTex(f.shape, layer), blend: 'alpha', intensity: 1, order: 1 },
  })));
/** Sparks: three sets (strength 1 fires one, 3 fires all), each a dark streak set and a pale-headed streak set. */
const SPARK_SETS = 3;
const sparks = (L: Palette): Emitter[] => Array.from({ length: SPARK_SETS }, (_, k) => [
  sub({
    id: `sparks${k}_back`, lifetime: [0.45, 0.65], size: [0.2, 0.25], maxParticles: 16, speed: [1.3, 2.8],
    bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 0.04 }, velocity: [0, 0.8, 0], gravity: 8,
    collision: { plane: 'ground', bounce: 0.4, dampen: 0.5, lifetimeLoss: 0.25 },
    colorOverLifetime: bandsAt([[0, L[0], 1], [0.7, L[1], 0.85]]), sizeOverLifetime: [[0, 1], [0.8, 0.8], [1, 0.2]],
    render: { mode: 'stretched', stretch: 0.09, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  }),
  sub({
    id: `sparks${k}`, lifetime: [0.45, 0.65], size: [0.13, 0.16], maxParticles: 16, speed: [1.3, 2.8],
    bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 0.04 }, velocity: [0, 0.8, 0], gravity: 8,
    collision: { plane: 'ground', bounce: 0.4, dampen: 0.5, lifetimeLoss: 0.25 },
    colorOverLifetime: bandsAt([[0, L[4], 1], [0.2, L[2], 1], [0.55, L[1], 1]]), sizeOverLifetime: [[0, 1], [0.8, 0.8], [1, 0.2]],
    render: { mode: 'stretched', stretch: 0.09, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  }),
]).flat();
const flashSet = (L: Palette, id: string, scale: number, life: number): Emitter[] =>
  ([['out', L[0], L[1], 1], ['mid', L[2], L[2], 0.8], ['core', L[4], L[3], 0.5]] as const).map(([band, color, late, k], i) => sub({
    id: `${id}_${band}`, lifetime: i < 2 ? life : life - 0.03, size: scale * k, rotation: 12 + i * 18,
    colorOverLifetime: bandsAt([[0, color, 1], [0.6, late, 1]]), sizeOverLifetime: [[0, 0.5], [0.25, 1.15], [1, 0.6]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 2 },
  }));

const build = (L: Palette, [rimC, coreC, strandC, smokeC]: [string, string, string, string]): Emitter[] => {
  const popSubs = (s: number) => [
    ...ARCS.flatMap((f, i) => (s >= f.min ? ['out', 'body', 'core'].map((b) => `arc${i}_${b}`) : [])),
    ...Array.from({ length: s }, (_, k) => [`sparks${k}_back`, `sparks${k}`]).flat(),
    ...['out', 'mid', 'core'].map((b) => `${s === 3 ? 'big' : s === 2 ? 'mid' : 'small'}_${b}`),
    'glow_pop', ...(s >= 2 ? ['smoke'] : []),
  ];
  const popsOf = (s: number) => POPS.filter(([, x]) => x === s).map(([t]) => ({ time: +(t - LEAD).toFixed(3), count: 1 }));
  return [
    // Base glow: a faint cold disc around the kink and tip, one particle per period (the only soft layer, low alpha).
    base({
      id: 'glow', lifetime: P + 0.02, size: 0.9, colorOverLifetime: bandsAt([[0, L[2], 0.02]]),
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
    }),
    // The insulator the cable hangs from: a carrier leaves a round cap over the cable's top end, living one period.
    carrier('mount_carrier', [{ time: 0, count: 1 }], ['mount_rim', 'mount'], carry([TILT * TOP, TOP, 0], CARRY)),
    // The cable from the kink up to the insulator, and the loose end below the kink (rims first, then cores).
    ...([['cable_rim', rimC, 0.12], ['cable', coreC, 0.075]] as const).map(([id, color, w]) => base({
      id, lifetime: P + 0.02, size: w, velocity: [-TILT * CREEP, -CREEP, 0], colorOverLifetime: bandsAt([[0, color, 1]]),
      render: { mode: 'stretched', stretch: (CABLE_LEN - w) / (CREEP * Math.hypot(1, TILT)), texture: SOLID, blend: 'alpha', intensity: 1 },
    })),
    ...[...poses].map(([deg, times]) => segment('rim', deg, times, rimC, 0.11)),
    ...[...poses].map(([deg, times]) => segment('core', deg, times, coreC, 0.065)),
    // Kink: a small dark knot where the loose end hangs from.
    base({
      id: 'kink', lifetime: P + 0.02, size: 0.15, colorOverLifetime: bandsAt([[0, rimC, 1]]),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    ...([['mount_rim', rimC, 0.26], ['mount', coreC, 0.18]] as const).map(([id, color, size]) => sub({
      id, lifetime: P + 0.06, size, maxParticles: 2, colorOverLifetime: bandsAt([[0, color, 1]]),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
    })),
    // The tip: a frayed tuft with a hot dot, placed by a carrier; hidden while the loose end whips.
    carrier('tip_carrier', [{ time: 0, count: 1 }], ['strands', 'tip', 'fizz']),
    sub({
      id: 'strands', lifetime: P + 0.06, size: 0.34, rotation: 18, maxParticles: 2, colorOverLifetime: bandsAt([[0, strandC, 1]]),
      sizeOverLifetime: tuftSize(), render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'tip', lifetime: P + 0.06, size: 0.11, maxParticles: 2, colorOverLifetime: bandsAt([[0, L[2], 1]]),
      sizeOverLifetime: tuftSize(), render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    // Fizz: tiny crackle stars winking at the tip (short lives); it rides the tuft's carrier and runs a whole period.
    sub({
      id: 'fizz', lifetime: [0.08, 0.14], size: [0.08, 0.12], maxParticles: 6, rate: 20, speed: [0.2, 0.6],
      shape: { type: 'sphere', radius: 0.04 }, rotation: [0, 90],
      colorOverLifetime: bandsAt([[0, L[4], 1], [0.5, L[2], 1]]), sizeOverLifetime: [[0, 0.4], [0.3, 1.1], [1, 0.3]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // Pops: one carrier per strength; each fires its share of the shared pop layers at the tip.
    carrier('pop1', popsOf(1), popSubs(1)),
    carrier('pop2', popsOf(2), popSubs(2)),
    carrier('pop3', popsOf(3), popSubs(3)),
    sub({
      id: 'glow_pop', lifetime: 0.16, size: 1.0, colorOverLifetime: bandsAt([[0, L[3], 0.035], [0.5, L[2], 0.02]]),
      sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.9]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
    }),
    sub({
      id: 'smoke', lifetime: [0.5, 0.6], size: [0.34, 0.42], maxParticles: 6, bursts: [{ time: 0.04, count: 2 }],
      shape: { type: 'sphere', radius: 0.06 }, speed: [0.05, 0.15], velocity: [0.05, 0.8, 0], rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, smokeC, 0.8], [0.6, smokeC, 0.55]]),
      sizeOverLifetime: [[0, 0.3], [0.25, 1], [0.7, 1.1], [1, 0.2]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    ...sparks(L),
    ...arcs(L),
    ...flashSet(L, 'small', 0.75, 0.1),
    ...flashSet(L, 'mid', 1.05, 0.12),
    ...flashSet(L, 'big', 1.45, 0.14),
  ];
};

const grads = (p: Palette, r: [string, string, string, string]) =>
  Object.fromEntries(build(p, r).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

/** Light: a low cold idle with a spike at every pop (by strength); the same value at both ends of the loop. */
const lightCurve = (): [number, number][] => {
  const pts: [number, number][] = [[0, 0.5]];
  for (const [t, s] of POPS) pts.push([(t - 0.01) / P, 0.5], [t / P, 0.5 + 0.35 * s], [(t + 0.07) / P, 0.5]);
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
