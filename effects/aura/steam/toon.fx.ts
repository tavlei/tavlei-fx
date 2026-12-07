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

/** Steam in every element: each puff is three nested cool bands (a pale top lobe over a grey-blue body over a slate rim),
 * so it reads on light without turning into warm grey smoke; puffs shrink away instead of darkening. Water droplets
 * spit from the vents. The element shows in the vent glow (fire: warm; water: cool). */
const roles = (p: Palette, el = 'water') =>
  el === 'water'
    ? { core: '#f6f9fc', body: '#a9bdd0', shade: '#5f7590', drop: '#4f9ee0', dropHi: '#bfe4fa', glow: p[2] }
    : {
        // Other elements tint the same three steam bands toward their ramp (muted, so it stays steam, not smoke),
        // and spit their own hot drops (fire: embers).
        core: mix('#f8f6f2', p[4], 0.35),
        body: mute(mix('#b4b4b4', p[3], 0.45), 0.25),
        shade: mute(mix('#6a6a6a', p[1], 0.5), 0.2),
        drop: p[2],
        dropHi: p[4],
        glow: p[2],
      };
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
      shape: src.shape.type === 'point' ? src.shape : { type: 'sphere', radius: spread(src) + 0.12 * f },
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
  { id: 'r', at: [0.2, 0.42, -0.04], dir: [0.42, 0.8, -0.05], rate: 4.4, hiss: 0.2 },
  { id: 'b', at: [-0.06, 0.22, -0.26], dir: [-0.08, 0.95, -0.2], rate: 3, hiss: 0.62 },
  { id: 'l', at: [-0.2, 0.42, -0.04], dir: [-0.46, 0.74, -0.05], rate: 3.8, hiss: 1.0 },
];

// Toon dissipation: a puff swells, then shrinks away in its last quarter (it does not fade into grey).
const PUFF_SIZE: Curve = [[0, 0.35], [0.08, 1.1], [0.2, 1], [0.6, 2.3], [0.8, 2.2], [1, 0]];
const HISS_SIZE: Curve = [[0, 0.3], [0.08, 1.3], [0.22, 1], [0.66, 1.9], [0.8, 1.7], [1, 0]];
const puffRender = { mode: 'billboard' as const, texture: 'puff' as const, blend: 'alpha' as const, intensity: 1 };
/** Nested puff bands `[part, size scale, extra rise (x velocity), look, order]`: the pale top lobe rises a little faster,
 * so it rides the upper half of the body. All bands spawn at one point with no noise, so they stay nested. */
const BANDS: [string, number, number, Look, number][] = [
  ['rim', 1.16, 0, (c) => bandsAt([[0, c.shade, 0.8], [0.6, c.shade, 0.66]]), 0],
  ['body', 1, 0, (c) => bandsAt([[0, c.body, 0.82], [0.6, c.body, 0.72]]), 1],
  ['top', 0.52, 0.12, (c) => bandsAt([[0, c.core, 0.9], [0.6, c.core, 0.8]]), 2],
];
const jetLook: Look = (c) => bandsAt([[0, c.core, 0.9], [0.4, c.body, 0.8], [0.72, c.shade, 0.6]]);
const spitLook: Look = (c) => bandsAt([[0, c.dropHi, 1], [0.3, c.drop, 1]]);

function vent(v: Vent, n: number): Emitter[] {
  const s = (k: number): Vec3 => [v.dir[0] * k, v.dir[1] * k, v.dir[2] * k];
  // Steady rise: constant velocity (no gravity, no noise), so the puffs climb instead of shuffling in place.
  const RISE = 1.1;
  /** Direction `d` turned by `deg` in the screen plane (each stream of a vent fans a little). */
  const turn = (d: Vec3, deg: number): Vec3 => {
    const r = (deg * Math.PI) / 180;
    return [d[0] * Math.cos(r) - d[1] * Math.sin(r), d[0] * Math.sin(r) + d[1] * Math.cos(r), d[2]];
  };
  const nested = (kind: string, o: { life: number; size: number; vel: number; curve: Curve; max: number; deg?: number }) =>
    BANDS.map(([part, k, up, lk, order]) => looked({
      ...base, id: `${kind}_${part}_${v.id}`, sub: true, loop: false, maxParticles: o.max, lifetime: o.life, size: o.size * k,
      bursts: [{ time: 0, count: 1 }], velocity: turn(s(o.vel * (1 + up)), o.deg ?? 0), rotation: 40 * n + 15 * order + 3 * (o.deg ?? 0), sizeOverLifetime: o.curve,
      render: { ...puffRender, order },
    } as Emitter, lk));
  // Three streams per vent, fanned and fed at different rates, so the plume is a loose column, not a bead chain.
  const STREAMS: [string, number, number, number, number][] = [['a', -10, 0.17, 1.08, 0.55], ['c', 11, 0.15, 0.9, 0.45]];
  // Each stream lives a little differently, so the first puffs of all streams (born together at t = 0) do not shrink
  // away together.
  const streams = STREAMS.map(([sid, deg, size, k, share], i) => ({
    sid, share, life: 1.22 + 0.09 * n + 0.14 * i, puffs: nested(`puff${sid}`, { life: 1.22 + 0.09 * n + 0.14 * i, size, vel: RISE * k, curve: PUFF_SIZE, max: 8, deg }),
  }));
  const puffs = streams.flatMap((st) => st.puffs);
  const hiss = nested('hiss', { life: 0.75, size: 0.2, vel: 1.9, curve: HISS_SIZE, max: 12 });
  const jet = looked({
    ...base, id: `jet_${v.id}`, sub: true, loop: false, maxParticles: 8, lifetime: 0.16, size: 0.1,
    bursts: [{ time: 0, count: 1 }], velocity: s(2.4), sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.6]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1, order: 3 },
  } as Emitter, jetLook);
  const spit = looked({
    ...base, id: `spit_${v.id}`, sub: true, loop: false, maxParticles: 8, lifetime: [0.5, 0.6], size: [0.06, 0.08],
    bursts: [{ time: 0, count: 1 }], shape: { type: 'sphere', radius: 0.02 }, speed: [0.2, 0.5],
    velocity: [v.dir[0] * 1.6, 1.2, v.dir[2]], gravity: 4, sizeOverLifetime: [[0, 0.4], [0.12, 1.2], [0.4, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
  } as Emitter, spitLook);
  return [
    ...streams.map((st) => carrier(`vent${st.sid}_${v.id}`, v.at, { rate: v.rate * st.share, maxParticles: 3 }, st.puffs.map((e) => e.id))),
    carrier(`jet_${v.id}_seed`, v.at, { rate: 12, maxParticles: 4 }, [jet.id]),
    // The hiss: a quick run of fat puffs, one carrier per puff, all dead before the period ends.
    carrier(`hiss_${v.id}_seed`, v.at, { bursts: [0, 0.1, 0.2].map((t) => ({ time: v.hiss + t, count: 1 })), maxParticles: 3 }, [...hiss.map((e) => e.id), jet.id]),
    carrier(`spit_${v.id}_seed`, v.at, { rate: 2.5, maxParticles: 2 }, [spit.id]),
    ...puffs,
    // Steady-state ages for frame 1: one aged copy per emission interval along the whole life.
    ...streams.flatMap((st, i) => {
      const dt = 1 / (v.rate * st.share);
      const ages: number[] = [];
      for (let a = 0.12 + 0.17 * i + 0.05 * n; a < st.life - 0.1; a += dt) ages.push(a);
      return st.puffs.flatMap((e) => prewarm(e, v.at, ages, 1, LOOKS[e.id]!));
    }),
    ...hiss,
    jet,
    spit,
  ];
}

// Heat glow on the chest (additive, the only soft layer).
const glow = looked({
  ...base, id: 'glow', sub: true, loop: false, maxParticles: 2, lifetime: P, size: 0.6, bursts: [{ time: 0, count: 1 }],
  render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
} as Emitter, (c) => bandsAt([[0, c.glow, 0.05]]));
const glowSeed = carrier('glow_seed', [0, 0.32, -0.05], { bursts: [{ time: 0, count: 1 }], maxParticles: 1 }, ['glow']);

const emitters: Emitter[] = [glowSeed, glow, ...VENTS.flatMap((v, n) => vent(v, n))];

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const c = roles(p, el);
  return Object.fromEntries(emitters.map((e) => [e.id, LOOKS[e.id]!(c)]));
};
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => {
  return [k, look(p, k)];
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
