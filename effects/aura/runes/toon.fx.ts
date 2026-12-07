// aura/runes, toon: glowing glyphs slowly circling a unit at chest height that show an active buff (defensive
// intensity). Four cel runes step round a tilted orbit on eighths of a second (one turn in 4 s), two kinds taking
// turns: a hook rune (a thick crescent with a smaller crescent turned against it, round a four-point spark) and a
// cross rune (a fat four-point cross turned on its side round a small crescent and spark). Each rune is a dark outline shell, a muted element body and
// a bright core (the brightest value), with a soft additive halo behind it; far-side runes are smaller and draw under
// the near ones. A thin flat orbit band ties them together, small motes peel off now and then (embers for fire, frost
// twinkles for ice), and a low glow sits at the chest. Intro: the runes pop in past full size one after another.
// Outro: they swell a touch and shrink away while the orbit band shrinks. Every loop layer repeats a whole number of
// times per period, the first step is laid from the intro and each rune lives a little past its step, so the loop is
// seamless and no rune blinks out. Rendered in the elevated rig view. Numbers are art, tuned by eye; none is a target.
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
  band: mute(mix(p[1], p[2], 0.6), 0.25),
  hi: mute(p[3], 0.15),
  core: p[4],
  glow: p[2],
});
type Colours = ReturnType<typeof colours>;

const INTRO = 0.4;
/** Loop period: 16 rune steps, 4 orbit beats. */
const P = 2.0;
const LOOP_END = INTRO + P;
const END = LOOP_END + 0.5;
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
type Tex = 'crescent' | 'star' | 'ring_hard' | 'soft_circle';
const bill = (texture: Tex, order: number, blend: 'alpha' | 'additive' = 'alpha') =>
  ({ render: { mode: 'billboard' as const, texture, blend, intensity: 1, order } });

// ---- Runes: parts back to front (halo, outline shells, bodies, core). `band` picks the colour.
type Part = { key: string; tex: Tex; size: number; band: 'halo' | 'ink' | 'band' | 'hi' | 'core'; rot?: number };
const HALO: Part = { key: 'halo', tex: 'soft_circle', size: 0.62, band: 'halo' };
const KINDS: { id: string; parts: Part[] }[] = [
  {
    id: 'hook',
    parts: [
      HALO,
      { key: 'ol', tex: 'crescent', size: 0.4, band: 'ink', rot: 20 },
      { key: 'body', tex: 'crescent', size: 0.33, band: 'band', rot: 20 },
      { key: 'ol2', tex: 'crescent', size: 0.27, band: 'ink', rot: 200 },
      { key: 'body2', tex: 'crescent', size: 0.2, band: 'hi', rot: 200 },
      { key: 'core_ol', tex: 'star', size: 0.17, band: 'ink', rot: 0 },
      { key: 'core', tex: 'star', size: 0.12, band: 'core', rot: 0 },
    ],
  },
  {
    id: 'cross',
    parts: [
      HALO,
      { key: 'ol', tex: 'star', size: 0.5, band: 'ink', rot: 45 },
      { key: 'body', tex: 'star', size: 0.4, band: 'band', rot: 45 },
      { key: 'ol2', tex: 'crescent', size: 0.24, band: 'ink', rot: 300 },
      { key: 'body2', tex: 'crescent', size: 0.18, band: 'hi', rot: 300 },
      { key: 'core', tex: 'star', size: 0.09, band: 'core', rot: 0 },
    ],
  },
];
const partCol = (band: Part['band']) => (c: Colours): Gradient => (band === 'halo' ? flat(c.glow, 0.03) : flat(c[band]));

/** Steps: SPOTS spots round the orbit; RUNES runes SPOTS / RUNES spots apart, one spot per STEP. */
const SPOTS = 32;
const RUNES = 4;
const STEP = 1 / 8;
const GAP = SPOTS / RUNES;
const STEPS = Math.round(P / STEP);
const RUNE_LIFE = STEP + 0.008;

const SIDES = ['far', 'near'] as const;
type Side = (typeof SIDES)[number];
const sideOf = (at: Vec3): Side => (at[2] >= 0 ? 'near' : 'far');
const partIds = (kind: string, side: Side, stage: 'run' | 'in' | 'out') => KINDS.find((k) => k.id === kind)!.parts.map((p) => `${stage}_${kind}_${side}_${p.key}`);

for (const stage of ['run', 'in', 'out'] as const) {
  for (const side of SIDES) {
    const k = side === 'near' ? 1 : 0.8;
    const base = side === 'near' ? 2 : -2;
    for (const kind of KINDS) {
      kind.parts.forEach((p, i) => {
        const order = p.band === 'halo' ? base - 1 : base;
        sub({
          id: `${stage}_${kind.id}_${side}_${p.key}`, maxParticles: stage === 'run' ? 6 : 3, size: p.size * k, col: partCol(p.band),
          rotation: p.rot ?? 0, ...bill(p.tex, order, p.band === 'halo' ? 'additive' : 'alpha'),
          ...(stage === 'run'
            ? { lifetime: RUNE_LIFE }
            : stage === 'in'
              ? { lifetime: 0.26 + 0.004 * i, sizeOverLifetime: [[0, 0.2], [0.4, 1.22], [0.7, 0.95], [1, 1]] as [number, number][] }
              : { lifetime: 0.36, sizeOverLifetime: [[0, 1], [0.25, 1.15], [1, 0]] as [number, number][] }),
        });
      });
    }
  }
}

/** Spot angle: runes run left to right across the near side. */
const spotAngle = (j: number) => Math.PI - (j / SPOTS) * 2 * Math.PI;
/** At step s (0 at the loop start), rune r sits at spot (s + GAP r) mod SPOTS; even runes are hooks, odd runes crosses. */
const runeAt = (r: number, s: number) => ((s + GAP * r) % SPOTS + SPOTS) % SPOTS;
const kindOf = (r: number) => KINDS[r % 2]!.id;

const runeCarriers: Emitter[] = [];
for (let j = 0; j < SPOTS; j++) {
  const at = onOrbit(spotAngle(j));
  const side = sideOf(at);
  for (const kind of KINDS) {
    // Loop steps 1..STEPS whose rune here is of this kind; step 0 is seeded from the intro.
    const times: number[] = [];
    let seed = false;
    for (let s = 0; s <= STEPS; s++) {
      for (let r = 0; r < RUNES; r++) {
        if (runeAt(r, s) !== j || kindOf(r) !== kind.id) continue;
        if (s === 0) seed = true;
        else times.push(s * STEP - CARRY);
      }
    }
    const ids = partIds(kind.id, side, 'run');
    if (seed) runeCarriers.push(carrier(`seed_${kind.id}_${j}`, 'intro', at, ids, [INTRO - CARRY]));
    // Step STEPS (fired at P - CARRY) is the next period's step 0: rune r then stands on rune r + 2's start spot, a rune
    // of the same kind, so the period repeats seamlessly and the outro finds the runes on their start spots.
    if (times.length) runeCarriers.push(carrier(`run_${kind.id}_${j}`, 'loop', at, ids, times));
  }
}
// Intro: the runes pop in one after another at their step-0 spots, then the seeds take over at the loop start.
const introCarriers: Emitter[] = Array.from({ length: RUNES }, (_, r) => {
  const at = onOrbit(spotAngle(runeAt(r, 0)));
  return carrier(`in_${r}`, 'intro', at, partIds(kindOf(r), sideOf(at), 'in'), [0.02 + 0.03 * r]);
});
// Outro: each rune swells and shrinks away where it stands at the loop end (step 0 spots), one after another.
const outroCarriers: Emitter[] = Array.from({ length: RUNES }, (_, r) => {
  const at = onOrbit(spotAngle(runeAt(r, 0)));
  return carrier(`out_${r}`, 'outro', at, partIds(kindOf(r), sideOf(at), 'out'), [0.03 * r]);
});

// ---- Orbit band: a thin outline band under a thin element band, one particle per beat (lives past the next beat).
const BEAT = P / 4;
const ORBIT = [
  { id: 'orbit_ol', inner: R - 0.035, outer: R + 0.035, col: (c: Colours) => flat(c.ink, 0.55), order: 0 },
  { id: 'orbit', inner: R - 0.016, outer: R + 0.016, col: (c: Colours) => flat(c.band, 0.6), order: 1 },
];
for (const o of ORBIT) {
  sub({ id: o.id, maxParticles: 3, lifetime: BEAT + 0.06, size: 1, col: o.col, ...ringMesh(o.inner, o.outer, o.order) });
  sub({ id: `in_${o.id}`, maxParticles: 1, lifetime: INTRO - CARRY + 0.02, size: 1, col: o.col,
    sizeOverLifetime: [[0, 0.3], [0.4, 1.12], [0.7, 0.97], [1, 1]], ...ringMesh(o.inner, o.outer, o.order) });
  sub({ id: `out_${o.id}`, maxParticles: 1, lifetime: 0.4, size: 1, col: o.col,
    sizeOverLifetime: [[0, 1], [0.2, 1.05], [1, 0]], ...ringMesh(o.inner, o.outer, o.order) });
}
sub({ id: 'glow', maxParticles: 3, lifetime: BEAT + 0.02, size: 1.0, col: (c) => flat(c.glow, 0.02),
  ...bill('soft_circle', -4, 'additive') });
const orbitIds = [...ORBIT.map((o) => o.id), 'glow'];
const orbitCarriers: Emitter[] = [
  carrier('orbit_in', 'intro', CENTRE, ORBIT.map((o) => `in_${o.id}`), [0]),
  carrier('orbit_pre', 'intro', CENTRE, orbitIds, [INTRO - CARRY]),
  carrier('orbit_carrier', 'loop', CENTRE, orbitIds, [0, BEAT - CARRY, 2 * BEAT - CARRY, 3 * BEAT - CARRY]),
  carrier('orbit_out', 'outro', CENTRE, ORBIT.map((o) => `out_${o.id}`), [0]),
];

// ---- Motes: small four-point stars peel off the orbit and drift up (embers / frost twinkles), outline under each.
const mote = (id: string, size: number, col: (c: Colours) => Gradient, order: number) => sub({
  id, maxParticles: 4, lifetime: 0.5, size, velocity: [0, 0.5, 0], rotation: 0, col,
  sizeOverLifetime: [[0, 0.3], [0.15, 1.2], [0.35, 1], [1, 0]], ...bill('star', order),
});
mote('mote_ol', 0.16, (c) => flat(c.ink), 4);
mote('mote', 0.115, (c) => bandsAt([[0, c.core, 1], [0.3, c.hi, 1], [0.65, c.band, 1]]), 5);
const MOTES = 6;
const moteCarriers: Emitter[] = Array.from({ length: MOTES }, (_, j) =>
  carrier(`mote_carrier${j}`, 'loop', onOrbit(0.4 + (j * 5 * 2 * Math.PI) / MOTES, R + 0.05), ['mote_ol', 'mote'], [(j * P) / MOTES + 0.1]));

const carriers: Emitter[] = [...orbitCarriers, ...runeCarriers, ...introCarriers, ...outroCarriers, ...moteCarriers];
/** Only the rune stages and sides some carrier fires (a side or stage may be unused). */
const used = new Set(carriers.flatMap((e) => (e.subEmitters ?? []).map((s) => s.emitter)));
const subEmitters: Emitter[] = SUBS.filter((s) => used.has(s.id)).map(({ col, ...o }) => ({
  sub: true, anchor: 'source', space: 'world', loop: false, maxParticles: 4, speed: 0, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, colorOverLifetime: [], ...o,
}) as Emitter);

const look = (p: Palette): Record<string, Gradient> => {
  const c = colours(p);
  return Object.fromEntries(SUBS.filter((s) => used.has(s.id)).map((s) => [s.id, s.col(c)]));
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
  lights: [{ id: 'runes_light', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 0.2], [1, 0.2]], range: 2 }],
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id] ?? e.colorOverLifetime })),
  rigView: 'elevated',
});
