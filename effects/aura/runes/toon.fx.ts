// aura/runes, toon: glowing rune glyphs slowly circling a unit at chest height that show an active buff (defensive
// intensity). Three bold cel runes (dagaz, othala, thurs: straight strokes, chosen so they do not read as letters) step
// round a tilted orbit on twelfths of a second, one turn per loop period. Each rune is three same-size sprites from
// procedural glyph masks: a dark outline shell, a pale element body and a near-white core stroke (the brightest
// value). A banded orbit ring (dark outline band under an element band) ties them together, and small four-point motes
// peel off and drift up (embers for fire, frost twinkles for ice). Intro: the ring and runes pop in past full size.
// Outro: they hold, swell a touch and shrink away. Every loop layer repeats a whole number of times per period, step 0
// is laid from the intro and each rune lives a hair past its step, so the loop is seamless and the orbit never
// collapses. Rendered in the elevated rig view. Numbers are art, tuned by eye; none is a target.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
};

/** Defensive tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
/** Mixes two colours, `k` of the way from `a` to `b`. */
function mix(a: string, b: string, k: number): string {
  const ca = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const cb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + ca.map((v, i) => Math.round(v + (cb[i]! - v) * k).toString(16).padStart(2, '0')).join('');
}
/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flat = (c: string, a = 1): Gradient => bandsAt([[0, c, a]]);

const colours = (p: Palette) => ({
  ink: p[0],
  band: mute(mix(p[1], p[2], 0.6), 0.2),
  hi: mute(p[3], 0.15),
  core: p[4],
  glow: p[2],
});
type Colours = ReturnType<typeof colours>;

/** On the 60 Hz step grid, so loop bursts land on whole steps and stepped runes never leave a gap. */
const INTRO = 8 / 60;
/** Loop period: one orbit turn of 24 rune steps, 4 orbit beats. */
const P = 2.0;
const LOOP_END = INTRO + P;
const END = LOOP_END + 21 / 60;
const CARRY = 0.05;

/** Orbit centre above the source (body centre, chest height), radius and tilt (mesh Euler XYZ, degrees). */
const CHEST = 0.22;
const R = 0.62;
const TILT: [number, number, number] = [10, 0, 0];
function onOrbit(a: number, r = R): Vec3 {
  const [x0, z0] = [r * Math.cos(a), r * Math.sin(a)];
  const rx = (TILT[0] * Math.PI) / 180;
  return [x0, CHEST - z0 * Math.sin(rx), z0 * Math.cos(rx)];
}
const CENTRE: Vec3 = [0, CHEST, 0];

type Phase = 'intro' | 'loop' | 'outro';
const hidden = flat('#000000', 0);
/** An unseen carrier that flies from the source to `at` and fires `subs` there at each of `times` (+ CARRY). */
const carrier = (id: string, phase: Phase, at: Vec3, subs: string[], times: number[]): Emitter => ({
  id, phase, anchor: 'source', space: 'world', loop: phase === 'loop', maxParticles: 4, lifetime: CARRY, speed: 0,
  size: 0.05, rate: 0, bursts: times.map((time) => ({ time: Math.max(0, +time.toFixed(4)), count: 1 })), shape: { type: 'point' },
  velocity: carry(at, CARRY), colorOverLifetime: hidden,
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});
type Sub = Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter> & { col: (c: Colours) => Gradient };
const SUBS: Sub[] = [];
const sub = (o: Sub): Sub => (SUBS.push(o), o);

const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const ringMesh = (inner: number, outer: number, order: number) => ({
  textureSheet: FLAT, rotation3d: TILT,
  render: {
    mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 96 }, texture: 'disc' as const,
    blend: 'alpha' as const, intensity: 1, order, cull: 'none' as const,
  },
});
const glyph = (file: string, order: number) =>
  ({ render: { mode: 'billboard' as const, texture: { file }, blend: 'alpha' as const, intensity: 1, order } });
const star = (order: number) => ({ render: { mode: 'billboard' as const, texture: 'star' as const, blend: 'alpha' as const, intensity: 1, order } });

// ---- Runes: outline / body / core masks of one glyph, stacked on same-size sprites.
const KINDS = ['dagaz', 'othala', 'thurs'] as const;
type Kind = (typeof KINDS)[number];
const RUNE_SIZE = 0.52;
const LAYERS: { key: 'out' | 'body' | 'core'; col: (c: Colours) => Gradient; order: number }[] = [
  { key: 'out', col: (c) => flat(c.ink), order: 2 },
  { key: 'body', col: (c) => flat(c.hi), order: 3 },
  { key: 'core', col: (c) => flat(c.core), order: 4 },
];
const POP = [[0, 0.2], [0.45, 1.2], [0.75, 0.95], [1, 1]] as [number, number][];
const HOLD_SHRINK = [[0, 1], [0.2, 1.1], [0.5, 0.97], [1, 0]] as [number, number][];

/** Steps: SPOTS spots round the orbit; RUNES runes SPOTS / RUNES spots apart, one spot per STEP. */
const SPOTS = 24;
const RUNES = KINDS.length;
const STEP = P / SPOTS;
const GAP = SPOTS / RUNES;
const RUNE_LIFE = STEP + 0.012;
const ids = (stage: 'run' | 'in' | 'out', kind: Kind) => LAYERS.map((l) => `${stage}_${kind}_${l.key}`);
for (const kind of KINDS) {
  for (const l of LAYERS) {
    const tex = glyph(`textures/toon/rune_${kind}_${l.key}.png`, l.order);
    sub({ id: `run_${kind}_${l.key}`, maxParticles: 4, lifetime: RUNE_LIFE, size: RUNE_SIZE, col: l.col, ...tex });
    sub({ id: `in_${kind}_${l.key}`, maxParticles: 1, lifetime: INTRO - CARRY + 0.012, size: RUNE_SIZE, col: l.col, sizeOverLifetime: POP, ...tex });
    sub({ id: `out_${kind}_${l.key}`, maxParticles: 1, lifetime: 0.3, size: RUNE_SIZE, col: l.col, sizeOverLifetime: HOLD_SHRINK, ...tex });
  }
}

/** Spot angle: runes run left to right across the near side. */
const spotAngle = (j: number) => Math.PI - (j / SPOTS) * 2 * Math.PI;
/** At step s (0 at the loop start) rune r sits at spot (s + GAP r) mod SPOTS; step SPOTS is the next period's step 0. */
const runeAt = (r: number, s: number) => (s + GAP * r) % SPOTS;

const runeCarriers: Emitter[] = [];
for (let r = 0; r < RUNES; r++) {
  const kind = KINDS[r]!;
  for (let j = 0; j < SPOTS; j++) {
    const at = onOrbit(spotAngle(j));
    const steps: number[] = [];
    for (let s = 1; s <= SPOTS; s++) if (runeAt(r, s) === j) steps.push(s);
    runeCarriers.push(carrier(`run_${kind}_${j}`, 'loop', at, ids('run', kind), steps.map((s) => s * STEP - CARRY)));
  }
  const at0 = onOrbit(spotAngle(runeAt(r, 0)));
  // Step 0 from the intro; the intro pop just before it; the outro hold-and-shrink where the rune stands at the end.
  runeCarriers.push(carrier(`seed_${kind}`, 'intro', at0, ids('run', kind), [INTRO - CARRY]));
  runeCarriers.push(carrier(`in_${kind}`, 'intro', at0, ids('in', kind), [0]));
  runeCarriers.push(carrier(`out_${kind}`, 'outro', at0, ids('out', kind), [0.02 * r]));
}

// ---- Orbit ring: a dark outline band under an element band, one particle per beat (lives past the next beat).
const BEAT = P / 4;
const ORBIT = [
  { id: 'orbit_ol', inner: R - 0.055, outer: R + 0.055, col: (c: Colours) => flat(c.ink), order: 0 },
  { id: 'orbit', inner: R - 0.03, outer: R + 0.03, col: (c: Colours) => flat(c.band), order: 1 },
];
for (const o of ORBIT) {
  sub({ id: o.id, maxParticles: 3, lifetime: BEAT + 0.06, size: 1, col: o.col, ...ringMesh(o.inner, o.outer, o.order) });
  sub({ id: `in_${o.id}`, maxParticles: 1, lifetime: INTRO - CARRY + 0.02, size: 1, col: o.col, sizeOverLifetime: POP, ...ringMesh(o.inner, o.outer, o.order) });
  sub({ id: `out_${o.id}`, maxParticles: 1, lifetime: 0.3, size: 1, col: o.col, sizeOverLifetime: HOLD_SHRINK, ...ringMesh(o.inner, o.outer, o.order) });
}
const orbitIds = ORBIT.map((o) => o.id);
const orbitCarriers: Emitter[] = [
  carrier('orbit_in', 'intro', CENTRE, ORBIT.map((o) => `in_${o.id}`), [0]),
  carrier('orbit_pre', 'intro', CENTRE, orbitIds, [INTRO - CARRY]),
  carrier('orbit_carrier', 'loop', CENTRE, orbitIds, [0, BEAT - CARRY, 2 * BEAT - CARRY, 3 * BEAT - CARRY]),
  carrier('orbit_out', 'outro', CENTRE, ORBIT.map((o) => `out_${o.id}`), [0]),
];

// ---- Motes: small four-point stars peel off the orbit and drift up (embers / frost twinkles), an outline under each.
const mote = (id: string, size: number, col: (c: Colours) => Gradient, order: number) => sub({
  id, maxParticles: 4, lifetime: 0.5, size, velocity: [0, 0.5, 0], rotation: 0, col,
  sizeOverLifetime: [[0, 0.3], [0.15, 1.2], [0.35, 1], [1, 0]], ...star(order),
});
mote('mote_ol', 0.16, (c) => flat(c.ink), 5);
mote('mote', 0.115, (c) => bandsAt([[0, c.core, 1], [0.3, c.hi, 1], [0.65, c.band, 1]]), 6);
const MOTES = 5;
const moteCarriers: Emitter[] = Array.from({ length: MOTES }, (_, j) =>
  carrier(`mote_carrier${j}`, 'loop', onOrbit(0.4 + (j * 3 * 2 * Math.PI) / MOTES, R + 0.05), ['mote_ol', 'mote'], [(j * P) / MOTES + 0.1]));

const carriers: Emitter[] = [...orbitCarriers, ...runeCarriers, ...moteCarriers];
const subEmitters: Emitter[] = SUBS.map(({ col, ...o }) => ({
  sub: true, anchor: 'source', space: 'world', loop: false, maxParticles: 4, speed: 0, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, colorOverLifetime: [], ...o,
}) as Emitter);

const look = (p: Palette): Record<string, Gradient> => {
  const c = colours(p);
  return Object.fromEntries(SUBS.map((s) => [s.id, s.col(c)]));
};
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.fire!;
const emitters: Emitter[] = [...carriers, ...subEmitters];

export default defineEffect({
  id: 'aura/runes',
  style: 'toon',
  taxonomy: { role: 'aura', attach: ['unit'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id] ?? e.colorOverLifetime })),
  rigView: 'elevated',
});
