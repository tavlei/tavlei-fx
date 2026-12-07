// aura/steam, toon: an overheated unit venting steam (defensive intensity, a seamless loop). Three thin vents, one on
// each shoulder and one high on the back, each a short hard jet at the mouth that feeds a thin trail of lobed puffs
// curling up and outward, growing and cooling in flat bands (hot pale core at the vent, a tinted body, a faint
// residue); once per loop each vent in turn blows off a fatter hiss of puffs (right, back, left), and small embers
// (fire) / droplets (water) spit out of the vents and fall. A low heat glow sits on the chest. The loop is the whole
// effect: steady streams, hisses repeated each period, and a prewarm (hidden seeds drop aged puffs along each trail)
// so frame 1 already shows the steady state. One look, recoloured per element. Defensive tier: thin wisps, low alpha,
// muted bands. Numbers are art, tuned by eye on the renders; none is a target.
import { carry, carried, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
  /** Tint fallback: a cool slate ramp (dark slate, mid body, light core), not pure grey; one step darker than the
   * world_ui slate so its light bands still read on the light background. */
  neutral: ['#1e2430', '#36404f', '#5a6880', '#a2b0c4', '#e4eaf2'],
};

/** Lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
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

/** Steam bands per element (pale, not the element ramp): a near-white core, a pale body and a dusty shade band dark
 * enough to read on the light background. Fire: warm cream with a warm slate shade (no brown); water: cool white with
 * a slate-blue shade; neutral: cool white with slate. */
const STEAM: Record<string, [core: string, body: string, shade: string]> = {
  fire: ['#fff7ea', '#e4d3bd', '#8e8280'],
  water: ['#f5fbff', '#b6cde0', '#6c82a0'],
  neutral: ['#f6f8fb', '#b8c1cf', '#6c7586'],
};
let steamOf: [string, string, string] = STEAM.water!;
/** Colour roles: the steam bands, plus the element's own light and mid bands for the jet, the spit and the glow. */
const roles = (p: Palette) => ({
  core: steamOf[0],
  body: steamOf[1],
  shade: steamOf[2],
  jet: mute(p[3], 0.15),
  spit: mute(p[2], 0.15),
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

/** Hidden carrier: flies from the anchor to `at` and fires `subs` there on death (one sub burst per carrier). */
function carrier(id: string, at: Vec3, emit: Partial<Emitter>, subs: string[]): Emitter {
  const e: Emitter = {
    ...base, id, phase: 'loop', maxParticles: 8, lifetime: SEED_S, size: 0.01, velocity: carry(at, SEED_S),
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
      // Older copies spread wider, as the stream's noise has spread its particles by then.
      shape: { type: 'sphere', radius: spread(src) + 0.12 * f },
    } as Emitter;
    LOOKS[id] = (c) => tailGradient(look(c), f);
    const seed = carrier(`${id}_seed`, [origin[0] + off[0], origin[1] + off[1], origin[2] + off[2]], {
      loop: false, maxParticles: 1, bursts: [{ time: 0, count: 1 }],
    }, [id]);
    return [seed, copy];
  });
}

const spread = (e: Emitter) => (e.shape.type === 'point' ? 0 : e.shape.radius);

type Vent = { id: string; at: Vec3; dir: Vec3; rate: number; hiss: number };
/** Vent mouths (local to the unit's waist anchor) and the way their steam leaves; `hiss` is when the vent blows off. */
const VENTS: Vent[] = [
  { id: 'r', at: [0.2, 0.42, -0.04], dir: [0.55, 0.5, -0.05], rate: 5.5, hiss: 0.2 },
  { id: 'b', at: [-0.04, 0.2, -0.26], dir: [-0.12, 0.6, -0.2], rate: 4.5, hiss: 0.62 },
  { id: 'l', at: [-0.2, 0.42, -0.04], dir: [-0.5, 0.5, -0.05], rate: 5, hiss: 1.0 },
];

const PUFF_SIZE: Curve = [[0, 0.4], [0.08, 1.1], [0.2, 1], [0.6, 2.2], [1, 2.9]];
const puffLook: Look = (c) => bandsAt([[0, c.core, 0.85], [0.09, c.body, 0.72], [0.5, c.shade, 0.5], [0.78, c.shade, 0.24]]);
const puffRender = { mode: 'billboard' as const, texture: 'puff' as const, blend: 'alpha' as const, intensity: 1 };
const jetLook: Look = (c) => bandsAt([[0, c.core, 0.9], [0.35, c.jet, 0.75], [0.7, c.body, 0.4]]);
const spitLook: Look = (c) => bandsAt([[0, c.core, 1], [0.25, c.jet, 1], [0.6, c.spit, 0.8]]);
const hissLook: Look = (c) => bandsAt([[0, c.core, 0.9], [0.16, c.body, 0.74], [0.5, c.shade, 0.5], [0.78, c.shade, 0.22]]);

function vent(v: Vent): Emitter[] {
  const s = (k: number): Vec3 => [v.dir[0] * k, v.dir[1] * k, v.dir[2] * k];
  const puff = looked({
    ...base, id: `puff_${v.id}`, sub: true, loop: false, maxParticles: 16, lifetime: [1.1, 1.25], size: [0.15, 0.19],
    bursts: [{ time: 0, count: 1 }], shape: { type: 'sphere', radius: 0.03 }, velocity: s(0.75), gravity: -0.9, rotation: [0, 360],
    noise: { strength: 0.15, frequency: 0.8, scrollSpeed: 0.45, octaves: 1 }, sizeOverLifetime: PUFF_SIZE, render: puffRender,
  } as Emitter, puffLook);
  const jet = looked({
    ...base, id: `jet_${v.id}`, sub: true, loop: false, maxParticles: 8, lifetime: 0.16, size: 0.1,
    bursts: [{ time: 0, count: 1 }], velocity: s(2.4), sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  } as Emitter, jetLook);
  const hiss = looked({
    ...base, id: `hiss_${v.id}`, sub: true, loop: false, maxParticles: 12, lifetime: [0.7, 0.8], size: [0.2, 0.25],
    bursts: [{ time: 0, count: 1 }], shape: { type: 'sphere', radius: 0.05 }, speed: [0.05, 0.25], velocity: s(1.3), gravity: -0.8,
    rotation: [0, 360], noise: { strength: 0.15, frequency: 1.1, scrollSpeed: 0.6, octaves: 1 },
    sizeOverLifetime: [[0, 0.3], [0.08, 1.3], [0.22, 1], [1, 2.6]], render: puffRender,
  } as Emitter, hissLook);
  const spit = looked({
    ...base, id: `spit_${v.id}`, sub: true, loop: false, maxParticles: 8, lifetime: [0.5, 0.6], size: [0.045, 0.06],
    bursts: [{ time: 0, count: 1 }], shape: { type: 'sphere', radius: 0.02 }, speed: [0.2, 0.5],
    velocity: [v.dir[0] * 1.6, 1.2, v.dir[2]], gravity: 4, sizeOverLifetime: [[0, 0.4], [0.12, 1.2], [0.4, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.04, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  } as Emitter, spitLook);
  return [
    carrier(`vent_${v.id}`, v.at, { rate: v.rate, maxParticles: 4 }, [puff.id]),
    carrier(`jet_${v.id}_seed`, v.at, { rate: 12, maxParticles: 4 }, [jet.id]),
    // The hiss: a quick run of fat puffs, one carrier per puff, all dead before the period ends.
    carrier(`hiss_${v.id}_seed`, v.at, { bursts: [0, 0.08, 0.16].map((t) => ({ time: v.hiss + t, count: 1 })), maxParticles: 3 }, [hiss.id, jet.id]),
    carrier(`spit_${v.id}_seed`, v.at, { rate: 2.5, maxParticles: 2 }, [spit.id]),
    puff,
    ...prewarm(puff, v.at, [0.1, 0.28, 0.46, 0.64, 0.82, 1.0], 1, puffLook),
    jet,
    hiss,
    spit,
  ];
}

// Heat glow on the chest (additive, the only soft layer).
const glow = looked({
  ...base, id: 'glow', sub: true, loop: false, maxParticles: 2, lifetime: P, size: 1.0, bursts: [{ time: 0, count: 1 }],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
} as Emitter, (c) => bandsAt([[0, c.glow, 0.035]]));
const glowSeed = carrier('glow_seed', [0, 0.32, -0.05], { bursts: [{ time: 0, count: 1 }], maxParticles: 1 }, ['glow']);

const emitters: Emitter[] = [glowSeed, glow, ...VENTS.flatMap(vent)];

const look = (p: Palette): Record<string, Gradient> => {
  const c = roles(p);
  return Object.fromEntries(emitters.map((e) => [e.id, LOOKS[e.id]!(c)]));
};
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => {
  steamOf = STEAM[k]!;
  return [k, look(p)];
}));

export default defineEffect({
  id: 'aura/steam',
  style: 'toon',
  taxonomy: { role: 'aura', attach: ['unit'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  duration: P,
  seed: 1,
  phases: [{ name: 'loop', start: 0, end: P }],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.water![e.id]! })),
});
