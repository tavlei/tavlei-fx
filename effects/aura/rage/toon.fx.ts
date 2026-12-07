// aura/rage, toon: a unit boiling with rage (defensive intensity, a seamless loop). Thin wavy heat tongues rise off the
// whole body, from the feet to above the head, hot at the skin and cooling in flat bands as they climb (a heat-haze
// column, not a ring stack); short vein strokes flare on the torso and a low body glow swells on a double heartbeat
// (lub-dub) twice per loop, and on each beat a surge of taller, hotter tongues shoots up; embers (fire) / blood motes
// (blood) drift up and wink out. The loop is the whole effect: steady streams, beats repeated each period, and a
// prewarm (hidden seeds that drop aged copies of the streams along their path) so frame 1 already shows the steady
// column. One look, recoloured per element. Defensive tier: muted bands, low alpha, the body stays visible. Numbers
// are art, tuned by eye on the renders; none is a target.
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

const roles = (p: Palette) => ({
  deep: mute(mix(p[1], p[2], 0.35), 0.12),
  mid: mute(p[2], 0.3),
  hi: mute(p[3], 0.25),
  core: p[4],
});
type Roles = ReturnType<typeof roles>;

type Look = (c: Roles) => Gradient;
const LOOKS: Record<string, Look> = {};
const looked = (e: Emitter, look: Look): Emitter => {
  LOOKS[e.id] = look;
  return e;
};

const base = {
  anchor: 'source', loop: true, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
} as const;

// --- Heat tongues: thin stretched discs with noise (wavy), hot at birth, cooling in flat bands as they rise. ---
const TONGUE_SIZE: Curve = [[0, 0.6], [0.1, 1.15], [0.3, 1], [1, 0.35]];
const tongueLook: Look = (c) => bandsAt([[0, c.hi, 0.45], [0.16, c.mid, 0.42], [0.45, c.deep, 0.5], [0.75, c.deep, 0.22]]);
const tongueRender = { mode: 'stretched' as const, stretch: 0.26, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1 };
const TONGUE_V: Vec3 = [0, 1.3, 0];
const TONGUE_G = -1.6;
const tongue = looked({
  ...base, id: 'tongue', phase: 'loop', maxParticles: 80, lifetime: [0.6, 0.75], size: [0.15, 0.21], rate: 55,
  shape: { type: 'sphere', radius: 0.42 }, velocity: TONGUE_V, gravity: TONGUE_G,
  noise: { strength: 0.35, frequency: 1.6, scrollSpeed: 1.2, octaves: 1 }, sizeOverLifetime: TONGUE_SIZE, render: tongueRender,
} as Emitter, tongueLook);

/** Low tongues: hidden carriers drop them at the feet so the column reaches the ground. */
const FEET: Vec3 = [0, -0.92, 0];
const SEED_S = 0.06;
const lowTongue = looked({
  ...base, id: 'tongue_low', sub: true, loop: false, maxParticles: 40, lifetime: [0.42, 0.55], size: [0.14, 0.19],
  bursts: [{ time: 0, count: 1 }], shape: { type: 'sphere', radius: 0.3 }, velocity: TONGUE_V, gravity: TONGUE_G,
  noise: { strength: 0.3, frequency: 1.6, scrollSpeed: 1.2, octaves: 1 }, sizeOverLifetime: TONGUE_SIZE, render: tongueRender,
} as Emitter, tongueLook);
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];
const lowSeed: Emitter = {
  ...base, id: 'tongue_low_seed', phase: 'loop', maxParticles: 6, lifetime: SEED_S, size: 0.01, rate: 45,
  velocity: carry(FEET, SEED_S), subEmitters: [{ trigger: 'death', emitter: 'tongue_low' }],
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
};
LOOKS[lowSeed.id] = () => hidden;

// --- Surge: on each beat a burst of taller, hotter tongues shoots up (a loop emitter's bursts repeat every period).
const surge = looked({
  ...base, id: 'surge', phase: 'loop', maxParticles: 40, lifetime: [0.45, 0.55], size: [0.2, 0.25],
  bursts: BEATS.map((time, i) => ({ time: time - 0.02, count: i % 2 ? 10 : 14 })), shape: { type: 'sphere', radius: 0.38 },
  velocity: [0, 2.3, 0], gravity: -2, noise: { strength: 0.3, frequency: 1.4, scrollSpeed: 1.2, octaves: 1 },
  sizeOverLifetime: [[0, 0.4], [0.1, 1.3], [0.3, 1], [1, 0.2]], render: { ...tongueRender, stretch: 0.3 },
} as Emitter, (c) => bandsAt([[0, c.core, 0.45], [0.08, c.hi, 0.5], [0.4, c.mid, 0.45], [0.72, c.deep, 0.2]]));

// --- Veins: short strokes on the torso that flare on each lub and again on its dub (a new random set of spots and
// angles per heartbeat; they shrink away before the next one).
const DUB = BEATS[1]! - BEATS[0]!;
const VEIN_LIFE = 0.8;
const veins = looked({
  ...base, id: 'veins', phase: 'loop', space: 'local', maxParticles: 16, lifetime: VEIN_LIFE, size: [0.13, 0.19], rotation: [0, 360],
  bursts: [{ time: BEATS[0]! - 0.02, count: 8 }, { time: BEATS[2]! - 0.02, count: 8 }], shape: { type: 'circle', radius: 0.4 },
  sizeOverLifetime: [[0, 0.5], [0.06, 1.15], [0.14, 1], [DUB / VEIN_LIFE, 1], [DUB / VEIN_LIFE + 0.04, 1.12], [0.4, 1], [0.75, 0.9], [1, 0]],
  render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
} as Emitter, (c) => bandsAt([[0, c.hi, 0.75], [0.11, c.mid, 0.5], [DUB / VEIN_LIFE, c.hi, 0.7], [DUB / VEIN_LIFE + 0.12, c.mid, 0.35]]));

// --- Glow: a low steady soft body glow, and a brighter swell on every beat (additive, the only soft layers).
const glow = looked({
  ...base, id: 'glow', phase: 'loop', space: 'local', maxParticles: 2, lifetime: P, size: 1.6, bursts: [{ time: 0, count: 1 }],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
} as Emitter, (c) => bandsAt([[0, c.mid, 0.03]]));
const beatGlow = looked({
  ...base, id: 'beat_glow', phase: 'loop', space: 'local', maxParticles: 4, lifetime: 0.2, size: 1.75,
  bursts: BEATS.map((time) => ({ time: time - 0.02, count: 1 })), sizeOverLifetime: [[0, 0.9], [0.3, 1.1], [1, 1]],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
} as Emitter, (c) => bandsAt([[0, c.hi, 0.06], [0.35, c.mid, 0.045], [0.7, c.mid, 0.025]]));

// --- Motes: embers (fire) / blood motes (blood) drift up off the body and wink out.
const MOTE_V: Vec3 = [0, 0.9, 0];
const moteSize: Curve = [[0, 0.3], [0.12, 1.3], [0.3, 1], [1, 0.4]];
const moteLook: Look = (c) => bandsAt([[0, c.core, 1], [0.25, c.hi, 1], [0.6, c.mid, 0.8], [0.85, c.deep, 0.5]]);
const motes = looked({
  ...base, id: 'motes', phase: 'loop', maxParticles: 16, lifetime: [0.8, 1.0], size: [0.05, 0.07], rate: 8, speed: [0.05, 0.25],
  shape: { type: 'sphere', radius: 0.5 }, velocity: MOTE_V, rotation: [0, 360],
  noise: { strength: 0.25, frequency: 1.2, scrollSpeed: 0.8, octaves: 1 }, sizeOverLifetime: moteSize,
  render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
} as Emitter, moteLook);

/**
 * Prewarm for a rising stream: hidden seeds fly (in the first cycle only) to where a stream particle of age `age`
 * would be and drop an aged copy there (the stream's size curve and colour tail, its remaining life). All copies die
 * long before P / 2, so the seam check never sees them.
 */
const PRE_S = 0.06;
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
    const seed: Emitter = {
      ...base, id: `${id}_seed`, phase: 'loop', loop: false, maxParticles: 1, lifetime: PRE_S, size: 0.01,
      bursts: [{ time: 0, count: 1 }], velocity: carry([origin[0] + off[0], origin[1] + off[1], origin[2] + off[2]], PRE_S),
      subEmitters: [{ trigger: 'death', emitter: id }], render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    };
    LOOKS[seed.id] = () => hidden;
    return [seed, copy];
  });
}

// Back to front: glow, tongues (low, body, prewarm), surge, veins, motes.
const emitters: Emitter[] = [
  glow,
  beatGlow,
  lowSeed,
  lowTongue,
  ...prewarm(lowTongue, FEET, [0.1, 0.2, 0.3, 0.4], 5, LOOKS.tongue_low!),
  tongue,
  ...prewarm(tongue, [0, 0, 0], [0.08, 0.18, 0.28, 0.38, 0.48, 0.58, 0.68], 7, tongueLook),
  surge,
  veins,
  motes,
  ...prewarm(motes, [0, 0, 0], [0.2, 0.45, 0.7], 3, moteLook),
];

const look = (p: Palette): Record<string, Gradient> => {
  const c = roles(p);
  return Object.fromEntries(emitters.map((e) => [e.id, LOOKS[e.id]!(c)]));
};
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));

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
