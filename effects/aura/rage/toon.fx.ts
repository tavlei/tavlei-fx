// aura/rage, toon: a unit boiling with rage (defensive intensity, a seamless loop). Five fat flame licks hug the body
// outline (two from the feet up the legs, two from the hips past the shoulders, one crown over the head), each a forked
// lobe in nested toon bands: a dark rim, the body colour, a hot band and a near-white core only at its base. The licks
// flicker in cel steps and lean from pose to pose; on a double heartbeat (lub-dub) twice per loop the whole mantle pops
// bigger, a short ring flashes on the ground, vein strokes flare on the torso and a low body glow swells; embers (fire)
// / blood motes (blood) drift up and wink out. The loop is the whole effect: held licks re-fired each period, beats
// repeated each period, and a prewarm for the motes. One look, recoloured per element. Defensive tier: the licks frame
// the body instead of covering it. Numbers are art, tuned by eye on the renders; none is a target.
import { carry, carried, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  blood: ['#1e0408', '#6e0a14', '#b8142a', '#f0506a', '#ffd0d6'],
  /** Tint fallback: a cool slate ramp (dark slate, mid body, light core), not pure grey; one step darker than the
   * world_ui slate so its light bands still read on the light background. */
  neutral: ['#1e2430', '#36404f', '#5a6880', '#a2b0c4', '#e4eaf2'],
};

/** Defensive tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}

/** Mixes two colours, `k` of the way from `a` to `b`. */
function mix(a: string, b: string, k: number): string {
  const c = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [c(a), c(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i]! - v) * k).toString(16).padStart(2, '0')).join('');
}

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** The tail of a curve from life fraction `f` on, re-timed to 0..1 (an aged copy's size curve). */
function tailCurve(c: Curve, f: number): Curve {
  const at = (x: number) => {
    for (let i = 1; i < c.length; i++) {
      const [t0, v0] = c[i - 1]!;
      const [t1, v1] = c[i]!;
      if (x <= t1) return t1 === t0 ? v1 : v0 + ((v1 - v0) * (x - t0)) / (t1 - t0);
    }
    return c[c.length - 1]![1];
  };
  return [[0, at(f)], ...c.filter(([t]) => t > f).map(([t, v]): [number, number] => [(t - f) / (1 - f), v])];
}
/** The tail of a hard-stop gradient from life fraction `f` on, re-timed to 0..1. */
function tailGradient(g: Gradient, f: number): Gradient {
  let first = g[0]!;
  for (const k of g) if (k.t <= f) first = k;
  return [{ ...first, t: 0 }, ...g.filter((k) => k.t > f).map((k) => ({ ...k, t: (k.t - f) / (1 - f) }))];
}

/** Loop period (s). */
const P = 2.0;
/** Heartbeats (s into the period): a lub and a dub, twice per period. */
const BEATS = [0.2, 0.38, 1.2, 1.38];

/** Band roles. Blood keeps a dark crimson body (no pink upper band) and its pink-white only in the hot base. */
const roles = (p: Palette, name: string) => ({
  rim: mix(p[0], p[1], 0.6),
  body: name === 'blood' ? mix(p[1], p[2], 0.55) : mute(p[2], 0.1),
  hi: mute(p[3], 0.1),
  core: p[4],
});
type Roles = ReturnType<typeof roles>;

type Look = (c: Roles) => Gradient;
const LOOKS: Record<string, Look> = {};
const looked = (e: Emitter, look: Look): Emitter => {
  LOOKS[e.id] = look;
  return e;
};
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

const base = {
  anchor: 'source', loop: true, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
} as const;
const SEED_S = 0.06;
const seedRender = { mode: 'billboard' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 };

/** Hidden carrier: flies from the anchor to `at` and fires `subs` there on death. */
function carrier(id: string, at: Vec3, emit: Partial<Emitter>, subs: string[]): Emitter {
  const e: Emitter = {
    ...base, id, phase: 'loop', maxParticles: 4, lifetime: SEED_S, size: 0.01, velocity: carry(at, SEED_S),
    subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })), render: seedRender, ...emit,
  };
  LOOKS[id] = () => hidden;
  return e;
}

// --- Licks: held flame lobes re-fired every period (born SEED_S in, living P), so ages map to loop time 1:1. ---
/** Licks `[root, tip direction (deg, CCW from +x), length]`; local y = 0 is the waist, the feet are at -0.92. */
const LICKS: [Vec3, number, number][] = [
  [[-0.27, -0.9, -0.1], 99, 1.02],
  [[0.27, -0.9, -0.1], 81, 0.98],
  [[-0.33, -0.12, -0.12], 106, 0.86],
  [[0.33, -0.12, -0.12], 74, 0.9],
  [[0, 0.42, -0.14], 90, 0.88],
];
/** Poses: four held windows per period (s), each with its own lean (deg, outward +) and length. */
const POSES = [
  { from: 0, to: 0.5, lean: 0, len: 1 },
  { from: 0.5, to: 1, lean: 7, len: 1.08 },
  { from: 1, to: 1.5, lean: -4, len: 0.94 },
  { from: 1.5, to: 2, lean: 9, len: 1.05 },
];
/** The `streak` mask spans 0.9 of its quad; its round head ends 0.425 of the size from the centre. */
const BLADE = 0.9;
const HEAD = 0.425;
/** Loop time (s) -> age fraction of a lick born SEED_S into the period. */
const ageOf = (t: number) => (((t - SEED_S) % P) + P) % P / P;

/** Cel flicker on twos (P / 12 steps), offset per lick, and a pop on every heartbeat: the whole mantle surges. */
const FLK = [1, 1.07, 0.95, 1.03];
function lickSize(t: number, k: number): number {
  for (const b of BEATS) {
    if (t >= b && t < b + 0.1) return 1.3;
    if (t >= b + 0.1 && t < b + 0.17) return 1.14;
  }
  return FLK[(Math.floor(t / (P / 12)) + k) % FLK.length]!;
}
type Pose = (typeof POSES)[number];
/** Held size steps over the lick's life; zero outside its pose window, so a lick of another pose draws nothing. */
function lickCurve(k: number, w: Pose): Curve {
  const cuts = [...Array.from({ length: 12 }, (_, i) => (i * P) / 12), ...BEATS.flatMap((b) => [b, b + 0.1, b + 0.17]), w.from, w.to];
  const ages = [...new Set(cuts.map((t) => Math.round(ageOf(t) * 1e6) / 1e6))].sort((a, b) => a - b);
  if (ages[0] !== 0) ages.unshift(0);
  const inside = (t: number) => (t >= w.from && t < w.to);
  const keys: Curve = [];
  ages.forEach((a, i) => {
    const t = (a * P + SEED_S + 1e-4) % P;
    const v = inside(t) ? lickSize(t, k) : 0;
    const next = i + 1 < ages.length ? ages[i + 1]! : 1;
    keys.push([a, v]);
    if (next - 0.002 > a) keys.push([next - 0.002, v]);
  });
  return keys;
}

/** A band piece: `[part, texture, size (x lick length), centre distance from the root (x length), role, alpha]`. */
type Piece = [string, 'streak' | 'disc', number, number, keyof Roles, number];
/** A disc of radius `r` (x length) sitting `at` along the lick: the mask's radius is 0.45 of its size. */
const disc = (part: string, r: number, at: number, role: keyof Roles, a: number): Piece => [part, 'disc', r / 0.45, at, role, a];
/** A streak band of scale `k` whose round head ends at the root (its centre sits HEAD of its size up). */
const blade = (part: string, k: number, role: keyof Roles, a: number, lift = 0): Piece => [part, 'streak', k / BLADE, (HEAD * Math.min(k, 1)) / BLADE + lift, role, a];
const ORDER: Record<keyof Roles, number> = { rim: 0, body: 1, hi: 2, core: 3 };
const RIM = 0.035;
/** Main lick: a fat lobed teardrop (belly and neck discs under the blade) in rim, body, hot base and core. */
const MAIN: Piece[] = [
  blade('rb', 1.12, 'rim', 0.9), disc('rd0', 0.2 + RIM, 0.2, 'rim', 0.9), disc('rd1', 0.13 + RIM, 0.43, 'rim', 0.9),
  blade('bb', 1, 'body', 0.8), disc('bd0', 0.2, 0.2, 'body', 0.8), disc('bd1', 0.13, 0.43, 'body', 0.8),
  blade('hb', 0.6, 'hi', 0.82), disc('hd0', 0.12, 0.15, 'hi', 0.82),
  blade('cb', 0.32, 'core', 0.88),
];
/** Side flick: a thinner forked tongue, rim and body only. */
const FLICK: Piece[] = [blade('rb', 1.12, 'rim', 0.88), disc('rd0', 0.12 + RIM, 0.14, 'rim', 0.88), blade('bb', 1, 'body', 0.76), disc('bd0', 0.12, 0.14, 'body', 0.76)];

/** One lobe (main lick or its forked side flick) in one pose: hidden carriers drop each piece at its centre. */
function lobe(id: string, root: Vec3, deg: number, len: number, k: number, w: Pose, pieces: Piece[]): Emitter[] {
  const r = (deg * Math.PI) / 180;
  const dir: Vec3 = [Math.cos(r), Math.sin(r), 0];
  const curve = lickCurve(k, w);
  const parts: Emitter[] = [];
  const seeds = new Map<number, string[]>();
  for (const [part, texture, size, at, role, alpha] of pieces) {
    const pid = `${part}_${id}`;
    parts.push(looked({
      ...base, id: pid, sub: true, loop: false, maxParticles: 2, lifetime: P, size: size * len, bursts: [{ time: 0, count: 1 }],
      rotation: deg + 180, sizeOverLifetime: curve,
      render: { mode: 'billboard', texture, blend: 'alpha', intensity: 1, order: ORDER[role] },
    } as Emitter, (c) => bandsAt([[0, c[role], alpha]])));
    const key = Math.round(at * 1000);
    seeds.set(key, [...(seeds.get(key) ?? []), pid]);
  }
  const carriers = [...seeds].map(([key, subs], i) => {
    const d = (key / 1000) * len;
    return carrier(`s${i}_${id}`, [root[0] + dir[0] * d, root[1] + dir[1] * d, root[2]], { bursts: [{ time: 0, count: 1 }], maxParticles: 1 }, subs);
  });
  return [...carriers, ...parts];
}

const licks = LICKS.flatMap(([root, deg0, len0], i) => {
  const side = root[0] < 0 ? 1 : root[0] > 0 ? -1 : i % 2 ? 1 : -1;
  return POSES.flatMap((w, j) => {
    const deg = deg0 + side * w.lean * (j % 2 === i % 2 ? 1 : 0.5);
    return [
      // The forked side flick sits beside the main lick, leaning out.
      ...lobe(`f${i}_${j}`, root, deg + side * 26, len0 * w.len * 0.6, i + 2, w, FLICK),
      ...lobe(`m${i}_${j}`, root, deg, len0 * w.len, i, w, MAIN),
    ];
  });
});

// --- Ground ring: on each lub a thin flat ring flashes out from the feet (mesh ring in XZ, one flat colour).
const FEET: Vec3 = [0, -0.92, 0];
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const ringPart = (id: string, inner: number, outer: number, order: number, look: Look) => looked({
  ...base, id, sub: true, loop: false, maxParticles: 2, lifetime: 0.26, size: 1, bursts: [{ time: 0, count: 1 }], textureSheet: FLAT,
  sizeOverLifetime: [[0, 0.55], [0.3, 1], [1, 1.25]],
  render: { mode: 'mesh', mesh: { procedural: 'ring', inner, outer, segments: 64 }, texture: 'disc', blend: 'alpha', intensity: 1, order },
} as Emitter, look);
const ringInk = ringPart('ring_ink', 0.5, 0.66, -2, (c) => bandsAt([[0, c.rim, 0.75], [0.55, c.rim, 0.45]]));
const ring = ringPart('ring', 0.53, 0.63, -1, (c) => bandsAt([[0, c.hi, 0.85], [0.3, c.body, 0.7], [0.65, c.body, 0.4]]));
const ringSeed = carrier('ring_seed', FEET, { bursts: [BEATS[0]!, BEATS[2]!].map((t) => ({ time: t - SEED_S, count: 1 })), maxParticles: 2 }, ['ring_ink', 'ring']);

// --- Veins: short strokes on the torso that flare on each lub and again on its dub (a new random set of spots and
// angles per heartbeat; they shrink away before the next one).
const DUB = BEATS[1]! - BEATS[0]!;
const VEIN_LIFE = 0.8;
const veins = looked({
  ...base, id: 'veins', phase: 'loop', space: 'local', maxParticles: 16, lifetime: VEIN_LIFE, size: [0.13, 0.19], rotation: [0, 360],
  bursts: [{ time: BEATS[0]! - 0.02, count: 8 }, { time: BEATS[2]! - 0.02, count: 8 }], shape: { type: 'circle', radius: 0.4 },
  sizeOverLifetime: [[0, 0.5], [0.06, 1.15], [0.14, 1], [DUB / VEIN_LIFE, 1], [DUB / VEIN_LIFE + 0.04, 1.12], [0.4, 1], [0.75, 0.9], [1, 0]],
  render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order: 5 },
} as Emitter, (c) => bandsAt([[0, c.hi, 0.75], [0.11, c.body, 0.55], [DUB / VEIN_LIFE, c.hi, 0.7], [DUB / VEIN_LIFE + 0.12, c.body, 0.4]]));

// --- Glow: a low steady soft body glow, and a brighter swell on every beat (additive, the only soft layers).
const glow = looked({
  ...base, id: 'glow', phase: 'loop', space: 'local', maxParticles: 2, lifetime: P, size: 1.6, bursts: [{ time: 0, count: 1 }],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -3 },
} as Emitter, (c) => bandsAt([[0, c.body, 0.03]]));
const beatGlow = looked({
  ...base, id: 'beat_glow', phase: 'loop', space: 'local', maxParticles: 4, lifetime: 0.2, size: 1.75,
  bursts: BEATS.map((time) => ({ time: time - 0.02, count: 1 })), sizeOverLifetime: [[0, 0.9], [0.3, 1.1], [1, 1]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1, order: -3 },
} as Emitter, (c) => bandsAt([[0, c.hi, 0.06], [0.35, c.body, 0.045], [0.7, c.body, 0.025]]));

// --- Motes: embers (fire) / blood motes (blood) drift up off the body and wink out.
const MOTE_V: Vec3 = [0, 0.9, 0];
const moteSize: Curve = [[0, 0.3], [0.12, 1.3], [0.3, 1], [1, 0.4]];
const moteLook: Look = (c) => bandsAt([[0, c.core, 1], [0.25, c.hi, 1], [0.6, c.body, 0.85], [0.85, c.rim, 0.6]]);
const motes = looked({
  ...base, id: 'motes', phase: 'loop', maxParticles: 16, lifetime: [0.8, 1.0], size: [0.05, 0.07], rate: 8, speed: [0.05, 0.25],
  shape: { type: 'sphere', radius: 0.5 }, velocity: MOTE_V, rotation: [0, 360],
  noise: { strength: 0.25, frequency: 1.2, scrollSpeed: 0.8, octaves: 1 }, sizeOverLifetime: moteSize,
  render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 6 },
} as Emitter, moteLook);

/**
 * Prewarm for a rising stream: hidden seeds fly (in the first cycle only) to where a stream particle of age `age`
 * would be and drop an aged copy there (the stream's size curve and colour tail, its remaining life). All copies die
 * long before P / 2, so the seam check never sees them.
 */
function prewarm(src: Emitter, origin: Vec3, ages: number[], count: number, look: Look): Emitter[] {
  const life = Array.isArray(src.lifetime) ? src.lifetime[1] : (src.lifetime as number);
  const g = src.gravity ?? 0;
  const v = src.velocity ?? [0, 0, 0];
  return ages.flatMap((age, i) => {
    const f = age / life;
    const off = carried(v, age, g);
    const id = `${src.id}_pre${i}`;
    const copy = {
      ...src, id, sub: true, phase: undefined, loop: false, rate: 0, maxParticles: count, bursts: [{ time: 0, count }],
      lifetime: [Math.max(0.05, life * 0.85 - age), life - age], velocity: [v[0], v[1] - g * age, v[2]], subEmitters: undefined,
      sizeOverLifetime: tailCurve(src.sizeOverLifetime ?? [[0, 1], [1, 1]], f),
    } as Emitter;
    LOOKS[id] = (c) => tailGradient(look(c), f);
    const seed = carrier(`${id}_seed`, [origin[0] + off[0], origin[1] + off[1], origin[2] + off[2]], { loop: false, maxParticles: 1, bursts: [{ time: 0, count: 1 }] }, [id]);
    return [seed, copy];
  });
}

// Back to front: glow, ground ring, licks (side flicks behind main lobes), veins, motes.
const emitters: Emitter[] = [
  glow,
  beatGlow,
  ringSeed,
  ringInk,
  ring,
  ...licks,
  veins,
  motes,
  ...prewarm(motes, [0, 0, 0], [0.2, 0.45, 0.7], 3, moteLook),
];

const look = (p: Palette, name: string): Record<string, Gradient> => {
  const c = roles(p, name);
  return Object.fromEntries(emitters.map((e) => [e.id, LOOKS[e.id]!(c)]));
};
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));

export default defineEffect({
  id: 'aura/rage',
  style: 'toon',
  taxonomy: { role: 'aura', attach: ['unit'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  lights: [{
    id: 'rage_light', anchor: 'source', phase: 'loop', color: 'element', range: 3,
    intensity: [[0, 0.5], ...BEATS.flatMap((b): [number, number][] => [[b / P - 0.01, 0.5], [b / P + 0.02, 0.9], [b / P + 0.08, 0.5]]), [1, 0.5]],
  }],
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.fire![e.id]! })),
});
