// aura/wings, toon: two energy wings open on a unit's back (defensive intensity, a seamless loop). Each wing is a fan of
// five pointed feather blades swept up and out from the shoulder blades, each in three nested flat bands (a darker
// outline shell, a muted body, a light inner stripe). Once per loop the wings fold in a little and unfold again, the
// inner feathers leading and the tips following (a slow flap), and every feather flickers to its light band at its own
// moment; a low glow sits between the shoulders and embers (fire) / sparkles (holy) drift up off the wings. The loop is
// the whole effect: every feather lives exactly one period and is reborn in the same state, the motes are a steady
// stream with a prewarm. One look, recoloured per element. Defensive tier: muted bands, translucent feathers, the body
// stays visible. Numbers are art, tuned by eye on the renders; none is a target.
import { carry, carried, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  holy: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'],
  /** Tint fallback: a cool slate ramp (dark slate, mid body, near-white core), not pure grey. */
  neutral: ['#2a3240', '#4a5870', '#8e9cb0', '#cfd8e4', '#f7f9fc'],
};

/** Defensive tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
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

/** Loop period (s): one slow fold-and-open per period. */
const P = 2.4;

const roles = (p: Palette) => ({
  deep: mute(p[1], 0.25),
  mid: mute(p[2], 0.3),
  hi: mute(p[3], 0.2),
  core: p[4],
  glow: p[2],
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

/** Prewarm a stream fed at `origin`: hidden seeds (first cycle only) drop aged copies along its path. */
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
      lifetime: [Math.max(0.05, life * 0.85 - age), life - age], velocity: [v[0], v[1] - g * age, v[2]],
      sizeOverLifetime: tailCurve(src.sizeOverLifetime ?? [[0, 1], [1, 1]], f),
    } as Emitter;
    LOOKS[id] = (c) => tailGradient(look(c), f);
    const seed = carrier(`${id}_seed`, [origin[0] + off[0], origin[1] + off[1], origin[2] + off[2]], {
      loop: false, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    }, [id]);
    return [seed, copy];
  });
}

/** Shoulder-blade root of the right wing (local to the waist anchor; the back is -z). */
const ROOT: Vec3 = [0.1, 0.34, -0.26];
/** The wing's leading edge (arm) runs up and out from the root; feathers grow along it. */
const ARM_DEG = 40;
const ARM_LEN = 0.44;
/** Feathers of the right wing from the shoulder to the wrist: place along the arm (0..1), angle (degrees from +x,
 * counter-clockwise) and blade length (m). Short ones hang down near the body, the long ones sweep out at the wrist. */
const FEATHERS: [t: number, deg: number, len: number][] = [
  [0, -70, 0.38], [0.2, -48, 0.5], [0.4, -26, 0.62], [0.6, -5, 0.72], [0.8, 15, 0.8], [1, 34, 0.82],
];
/** The `streak` mask is a blade along +u with its round head at +u and its point at -u, about 0.9 of the quad long. */
const BLADE = 0.9;

function feather(side: 1 | -1, i: number): Emitter[] {
  const [t, deg0, len] = FEATHERS[i]!;
  const deg = side > 0 ? deg0 : 180 - deg0;
  const r = (deg * Math.PI) / 180;
  const dir: Vec3 = [Math.cos(r), Math.sin(r), 0];
  const ar = (ARM_DEG * Math.PI) / 180;
  const root: Vec3 = [(ROOT[0] + Math.cos(ar) * ARM_LEN * t) * side, ROOT[1] + Math.sin(ar) * ARM_LEN * t, ROOT[2] - 0.02 * i];
  const mid: Vec3 = [root[0] + dir[0] * len * 0.44, root[1] + dir[1] * len * 0.44, root[2]];
  const size = len / BLADE;
  // The point faces out (-u along the feather), the round head sits at the root.
  const rot = deg + 180;
  // Slow flap: the wing folds in a little and opens past its rest size, inner feathers first. Same value at 0 and 1.
  const a = 0.1 + 0.04 * i;
  const flap: Curve = [[0, 1], [a, 0.82], [a + 0.18, 1.12], [a + 0.36, 1], [1, 1]];
  // Each feather flickers to its light band at its own moment.
  const fl = (0.18 + 0.37 * i + (side > 0 ? 0 : 0.21)) % 0.86;
  const id = `${side > 0 ? 'r' : 'l'}${i}`;
  const blade = (part: string, k: number, order: number, look: Look): Emitter => looked({
    ...base, id: `${part}_${id}`, sub: true, loop: false, maxParticles: 2, lifetime: P, size: size * k,
    bursts: [{ time: 0, count: 1 }], rotation: rot, sizeOverLifetime: flap,
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order },
  } as Emitter, look);
  const shell = blade('shell', 1.13, 0, (c) => bandsAt([[0, c.deep, 0.5]]));
  const body = blade('body', 1, 1, (c) => bandsAt([[0, c.mid, 0.42], [fl, c.hi, 0.5], [fl + 0.07, c.mid, 0.42]]));
  const core = blade('core', 0.58, 2, (c) => bandsAt([[0, c.hi, 0.55], [fl, c.core, 0.7], [fl + 0.05, c.hi, 0.55]]));
  return [carrier(`seed_${id}`, mid, { bursts: [{ time: 0, count: 1 }], maxParticles: 1 }, [shell.id, body.id, core.id]), shell, body, core];
}

// Glow between the shoulders (additive, the only soft layer).
const glow = looked({
  ...base, id: 'glow', sub: true, loop: false, maxParticles: 2, lifetime: P, size: 1.5, bursts: [{ time: 0, count: 1 }],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
} as Emitter, (c) => bandsAt([[0, c.glow, 0.03]]));
const glowSeed = carrier('glow_seed', [0, 0.45, -0.3], { bursts: [{ time: 0, count: 1 }], maxParticles: 1 }, ['glow']);

// Motes: embers (fire) / sparkles (holy) drift up off each wing and wink out.
const moteLook: Look = (c) => bandsAt([[0, c.core, 1], [0.25, c.hi, 1], [0.6, c.mid, 0.85], [0.85, c.deep, 0.6]]);
const motes = (side: 1 | -1): Emitter[] => {
  const at: Vec3 = [0.6 * side, 0.6, -0.3];
  const m = looked({
    ...base, id: `motes_${side > 0 ? 'r' : 'l'}`, sub: true, loop: false, maxParticles: 16, lifetime: [0.8, 1.0], size: [0.05, 0.07],
    bursts: [{ time: 0, count: 1 }], shape: { type: 'sphere', radius: 0.3 }, velocity: [0.1 * side, 0.6, 0], rotation: [0, 360],
    noise: { strength: 0.2, frequency: 1.2, scrollSpeed: 0.7, octaves: 1 }, sizeOverLifetime: [[0, 0.3], [0.12, 1.3], [0.3, 1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
  } as Emitter, moteLook);
  return [carrier(`${m.id}_seed`, at, { rate: 5 }, [m.id]), m, ...prewarm(m, at, [0.2, 0.45, 0.7], 1, moteLook)];
};

// Licks: short pointed tongues (fire) / rays (holy) flicker up off the top of each wing.
const lickLook: Look = (c) => bandsAt([[0, c.hi, 0.6], [0.3, c.mid, 0.5], [0.65, c.deep, 0.35]]);
const licks = (side: 1 | -1, k: number, at: Vec3, rate: number): Emitter[] => {
  const pos: Vec3 = [at[0] * side, at[1], at[2]];
  const m = looked({
    ...base, id: `lick_${side > 0 ? 'r' : 'l'}${k}`, sub: true, loop: false, maxParticles: 8, lifetime: [0.36, 0.46], size: [0.24, 0.3],
    bursts: [{ time: 0, count: 1 }], shape: { type: 'sphere', radius: 0.1 }, velocity: [0.08 * side, 1.0, 0], gravity: -1,
    sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [0.35, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.12, texture: 'streak', blend: 'alpha', intensity: 1, order: 2 },
  } as Emitter, lickLook);
  return [carrier(`${m.id}_seed`, pos, { rate, maxParticles: 3 }, [m.id]), m, ...prewarm(m, pos, [0.1, 0.22, 0.34], 1, lickLook)];
};
const LICKS: [Vec3, number][] = [[[0.45, 0.62, -0.3], 3.5], [[0.78, 0.82, -0.3], 3], [[1.02, 1.02, -0.3], 2.5]];

const emitters: Emitter[] = [
  glowSeed, glow,
  ...([1, -1] as const).flatMap((s) => FEATHERS.flatMap((_, i) => feather(s, i))),
  ...motes(1), ...motes(-1),
  ...([1, -1] as const).flatMap((sd) => LICKS.flatMap(([at, rate], k) => licks(sd, k, at, rate))),
];

const look = (p: Palette): Record<string, Gradient> => {
  const c = roles(p);
  return Object.fromEntries(emitters.map((e) => [e.id, LOOKS[e.id]!(c)]));
};
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));

export default defineEffect({
  id: 'aura/wings',
  style: 'toon',
  taxonomy: { role: 'aura', attach: ['unit'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.holy![e.id]! })),
});
