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
  deep: mute(p[1], 0.1),
  mid: mute(p[2], 0.25),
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

// Carriers, feather blades and their glow travel with the unit. Loose sparks drift away in world space.
const base = {
  anchor: 'source', loop: true, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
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

/**
 * The flap, drawn as four held poses (toon "on twos"): each pose is its own set of feathers, shown only in its window
 * of the period (life fraction; a window may wrap past 1). Up (raised, stretched) -> down-stroke -> down (swept low,
 * squashed) -> up-stroke. `arm`: leading-edge angle; `len`: blade length scale. Windows hold 2-4 rig frames each.
 */
type Pose = { id: string; arm: number; len: number; from: number; to: number };
const POSES: Pose[] = [
  { id: 'up', arm: 64, len: 1.05, from: 0.9, to: 0.24 },
  { id: 'dn1', arm: 38, len: 0.97, from: 0.24, to: 0.4 },
  { id: 'dn', arm: 12, len: 0.88, from: 0.4, to: 0.64 },
  { id: 'up1', arm: 36, len: 1.02, from: 0.64, to: 0.9 },
];
/** A colour shown only inside a pose window, hidden outside it (3 hard bands at most). */
function windowed(w: Pose, color: string, a: number): Gradient {
  const off = (t: number): [number, string, number] => [t, color, 0];
  const on = (t: number): [number, string, number] => [t, color, a];
  return w.from < w.to ? bandsAt([off(0), on(w.from), off(w.to)]) : bandsAt([on(0), off(w.to), on(w.from)]);
}

function feather(side: 1 | -1, i: number, j: number): Emitter[] {
  const pose = POSES[j]!;
  const [t, deg0, len0] = FEATHERS[i]!;
  // The tip feathers swing further than the ones at the shoulder.
  const swing = (pose.arm - ARM_DEG) * (0.3 + 0.7 * t);
  const len = len0 * pose.len;
  const degR = deg0 + swing;
  const deg = side > 0 ? degR : 180 - degR;
  const r = (deg * Math.PI) / 180;
  const dir: Vec3 = [Math.cos(r), Math.sin(r), 0];
  const ar = (pose.arm * Math.PI) / 180;
  const root: Vec3 = [(ROOT[0] + Math.cos(ar) * ARM_LEN * t) * side, ROOT[1] + Math.sin(ar) * ARM_LEN * t, ROOT[2] - 0.02 * i];
  const at = (k: number): Vec3 => [root[0] + dir[0] * len * k, root[1] + dir[1] * len * k, root[2]];
  const size = len / BLADE;
  // The point faces out (-u along the feather), the round head sits at the root.
  const rot = deg + 180;
  const id = `${side > 0 ? 'r' : 'l'}${i}_${pose.id}`;
  const blade = (part: string, k: number, order: number, look: Look): Emitter => looked({
    ...base, id: `${part}_${id}`, sub: true, loop: false, maxParticles: 2, lifetime: P, size: size * k,
    bursts: [{ time: 0, count: 1 }], rotation: rot,
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1, order },
  } as Emitter, look);
  // Three bands: a dark outline shell, the body, and a hot near-white core toward the root. Feathers flicker from pose
  // to pose: the core of every third feather drops to the light band.
  const hot = (i + j + (side > 0 ? 0 : 1)) % 3 !== 0;
  const shell = blade('shell', 1.13, 0, (c) => windowed(pose, c.deep, 0.85));
  const body = blade('body', 1, 1, (c) => windowed(pose, c.mid, 0.8));
  const core = blade('core', 0.55, 2, (c) => windowed(pose, hot ? c.core : c.hi, 0.85));
  return [
    carrier(`seed_${id}`, at(0.44), { bursts: [{ time: 0, count: 1 }], maxParticles: 1 }, [shell.id, body.id]),
    carrier(`cseed_${id}`, at(0.3), { bursts: [{ time: 0, count: 1 }], maxParticles: 1 }, [core.id]),
    shell, body, core,
  ];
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
    ...base, space: 'world', id: `motes_${side > 0 ? 'r' : 'l'}`, sub: true, loop: false, maxParticles: 16, lifetime: [0.8, 1.0], size: [0.05, 0.07],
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
  return [carrier(`${m.id}_seed`, pos, { rate, maxParticles: 3 }, [m.id]), m, ...prewarm(m, pos, [0.12, 0.3], 1, lickLook)];
};
const LICKS: [Vec3, number][] = [[[0.3, 0.5, -0.3], 4]];

const emitters: Emitter[] = [
  glowSeed, glow,
  ...([1, -1] as const).flatMap((s) => POSES.flatMap((_, j) => FEATHERS.flatMap((_f, i) => feather(s, i, j)))),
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
