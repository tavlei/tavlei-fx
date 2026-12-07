// aura/halo, toon: a glowing ring floating above a unit's head that shows an active buff (defensive intensity). The
// halo is a flat cel ring, tipped a little toward the camera: a dark outline band under a muted element band with a
// thin bright inner edge (the core, the brightest value), with three bright motes stepping round it. It pops in past full size
// and settles (intro), holds with one particle per band per beat and a thin pulse ring that leaves it upward twice per loop period
// while small four-point sparkles pop on the rim and drift up (embers for fire, crackle for lightning), and shrinks
// away in the outro under a last puff of sparkles. Every loop layer repeats a whole number of times per period and the
// first beat is laid by the intro, so the seam is invisible and nothing blinks out. One look, recoloured per element.
// Rendered in the elevated rig view. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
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
const flat = (c: string, a = 1): Gradient => bandsAt([[0, c, a]]);

/** Mixes two colours, `k` of the way from `a` to `b`. */
function mix(a: string, b: string, k: number): string {
  const ca = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const cb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + ca.map((v, i) => Math.round(v + (cb[i]! - v) * k).toString(16).padStart(2, '0')).join('');
}

/** The element band sits between the ramp's 2nd and 3rd colours, so it still reads on a light ground. */
const colours = (p: Palette) => ({
  ink: p[0],
  shade: mute(p[1], 0.3),
  band: mute(mix(p[1], p[2], 0.55), 0.25),
  hi: mute(p[3], 0.15),
  core: p[4],
  glow: p[2],
});
type Colours = ReturnType<typeof colours>;

/** On the 60 Hz step grid, so loop bursts land on whole steps and stepped motes never leave a gap. */
const INTRO = 8 / 60;
/** Loop period: four ring beats, two pulses, sparkle beats on quarters. */
const P = 2.0;
const LOOP_END = INTRO + P;
const END = LOOP_END + 21 / 60;
const BEAT = P / 4;
const CARRY = 0.05;

/** Halo centre above the source (body centre), its radius and tilt (mesh Euler XYZ, degrees). */
const HEAD = 0.86;
const R = 0.34;
const TILT: [number, number, number] = [14, 0, 0];

function onRing(a: number, r = R): Vec3 {
  const [x0, z0] = [r * Math.cos(a), r * Math.sin(a)];
  const rx = (TILT[0] * Math.PI) / 180;
  return [x0, HEAD - z0 * Math.sin(rx), z0 * Math.cos(rx)];
}
const CENTRE: Vec3 = [0, HEAD, 0];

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

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies fully inside it, so the mesh is one flat colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const ringMesh = (inner: number, outer: number, order = 0) => ({
  textureSheet: FLAT, rotation3d: TILT,
  render: {
    mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const,
    blend: 'alpha' as const, intensity: 1, order, cull: 'none' as const,
  },
});
const star = (order: number) => ({ render: { mode: 'billboard' as const, texture: 'star' as const, blend: 'alpha' as const, intensity: 1, order } });

// ---- The halo: outline band, element band, bright inner edge, back to front.
const BANDS: { id: string; inner: number; outer: number; col: (c: Colours) => Gradient }[] = [
  { id: 'ring_ol', inner: R - 0.085, outer: R + 0.09, col: (c) => flat(c.ink) },
  { id: 'ring_band', inner: R - 0.05, outer: R + 0.05, col: (c) => flat(c.band) },
  { id: 'ring_hi', inner: R - 0.05, outer: R - 0.012, col: (c) => flat(c.hi) },
  { id: 'ring_core', inner: R - 0.04, outer: R - 0.022, col: (c) => flat(c.core) },
];
for (const b of BANDS) sub({ id: b.id, maxParticles: 3, lifetime: BEAT + 0.06, size: 1, col: b.col, ...ringMesh(b.inner, b.outer) });
const loopIds = BANDS.map((b) => b.id);

// Intro: the halo pops in past full size over a few frames, then the first loop beat takes over at the loop start.
const POP = [[0, 0.25], [0.35, 1.2], [0.6, 0.94], [0.8, 1.02], [1, 1]] as [number, number][];
for (const b of BANDS) {
  sub({ id: `in_${b.id}`, maxParticles: 1, lifetime: INTRO - 0.05 + 0.02, size: 1, col: b.col, sizeOverLifetime: POP, ...ringMesh(b.inner, b.outer) });
}
sub({ id: 'in_flash', maxParticles: 1, lifetime: 0.2, size: 0.5, rotation: 45,
  col: (c) => bandsAt([[0, c.core, 1], [0.4, c.hi, 1], [0.75, c.band, 1]]),
  sizeOverLifetime: [[0, 0.3], [0.3, 1.1], [1, 0]], ...star(3) });

// Pulse: a thin bright ring leaves the halo upward and shrinks away, twice per period.
sub({ id: 'pulse', maxParticles: 2, lifetime: 0.6, size: 1, velocity: [0, 0.35, 0],
  col: (c) => bandsAt([[0, c.hi, 1], [0.4, c.band, 1]]),
  sizeOverLifetime: [[0, 1], [0.25, 1.22], [1, 0.5]], ...ringMesh(R - 0.03, R + 0.03, 1) });
sub({ id: 'pulse_ol', maxParticles: 2, lifetime: 0.6, size: 1, velocity: [0, 0.35, 0],
  col: (c) => flat(c.ink),
  sizeOverLifetime: [[0, 1], [0.25, 1.22], [1, 0.5]], ...ringMesh(R - 0.06, R + 0.06, 0) });

// Sparkles: small four-point stars pop on the rim and drift up (embers / crackle), an outline star under each.
const spark = (id: string, size: number, col: (c: Colours) => Gradient, order: number) => sub({
  id, maxParticles: 4, lifetime: 0.42, size, velocity: [0, 0.55, 0], rotation: 0, col,
  sizeOverLifetime: [[0, 0.3], [0.15, 1.25], [0.35, 1], [1, 0]], ...star(order),
});
spark('spark_ol', 0.2, (c) => flat(c.ink), 2);
spark('spark', 0.15, (c) => bandsAt([[0, c.core, 1], [0.3, c.hi, 1], [0.65, c.band, 1]]), 3);

// Outro: the halo holds, swells a touch and shrinks away; a last puff of sparkles goes up.
const SHRINK = [[0, 1], [0.2, 1.08], [0.55, 0.96], [1, 0]] as [number, number][];
for (const b of BANDS) sub({ id: `out_${b.id}`, maxParticles: 1, lifetime: 0.38, size: 1, col: b.col, sizeOverLifetime: SHRINK, ...ringMesh(b.inner, b.outer) });

// Orbiting motes: three bright four-point stars step round the halo on twelfths of a second (one turn per second), each
// over a dark outline star, so the halo reads as turning.
const MSPOTS = 12;
const MSTEP = 1 / 12;
const MOTES = 3;
const MLIFE = MSTEP + 0.012;
const OUT_MOTE = [[0, 1], [0.3, 1.15], [1, 0]] as [number, number][];
sub({ id: 'mote_ol', maxParticles: 8, lifetime: MLIFE, size: 0.17, rotation: 0, col: (c) => flat(c.ink), ...star(4) });
sub({ id: 'mote', maxParticles: 8, lifetime: MLIFE, size: 0.12, rotation: 0, col: (c) => flat(c.core), ...star(5) });
// Outro: the motes stop where they stand, swell and shrink away with the halo.
sub({ id: 'out_mote_ol', maxParticles: 3, lifetime: 0.26, size: 0.17, rotation: 0, col: (c) => flat(c.ink), sizeOverLifetime: OUT_MOTE, ...star(4) });
sub({ id: 'out_mote', maxParticles: 3, lifetime: 0.26, size: 0.12, rotation: 0, col: (c) => flat(c.core), sizeOverLifetime: OUT_MOTE, ...star(5) });

const every = (offset: number, step: number) => Array.from({ length: Math.round(P / step) }, (_, k) => offset + k * step);
const SPOTS = 4;
const carriers: Emitter[] = [
  // The first beat is laid from the intro so it is there at the loop start. Each beat lives a little past the next one,
  // so the last beat of a period still stands when the next period's first ring lands (seamless repeat), and it is
  // gone just after the outro's shrinking halo takes over.
  carrier('halo_pre', 'intro', CENTRE, loopIds, [INTRO - CARRY]),
  carrier('halo_carrier', 'loop', CENTRE, loopIds, [0, BEAT - CARRY, 2 * BEAT - CARRY, 3 * BEAT - CARRY]),
  carrier('in_carrier', 'intro', CENTRE, [...BANDS.map((b) => `in_${b.id}`), 'in_flash'], [0]),
  carrier('pulse_carrier', 'loop', CENTRE, ['pulse_ol', 'pulse'], every(0.3, P / 2)),
  // Sparkles: eight rim spots, one each per period, spread over the period.
  ...Array.from({ length: SPOTS }, (_, j) => {
    const a = (j * 2 * Math.PI) / SPOTS + 0.7;
    return carrier(`spark_carrier${j}`, 'loop', onRing(a, R + 0.02), ['spark_ol', 'spark'], [(j * P) / SPOTS + 0.05]);
  }),
  carrier('out_carrier', 'outro', CENTRE, BANDS.map((b) => `out_${b.id}`), [0]),
  // Motes: mote m sits at spot (s + 4 m) mod MSPOTS at step s; step 0 is laid from the intro, the last step (fired at
  // P - CARRY) is the next period's step 0, so the motes keep turning through the seam.
  ...Array.from({ length: MSPOTS }, (_, j) => {
    const at = onRing((-j / MSPOTS) * 2 * Math.PI + Math.PI, R);
    const steps = Array.from({ length: Math.round(P / MSTEP) }, (_, k) => k + 1).filter((s) => (((j - s) % (MSPOTS / MOTES)) + MSPOTS / MOTES) % (MSPOTS / MOTES) === 0);
    const out = [carrier(`mote_carrier${j}`, 'loop', at, ['mote_ol', 'mote'], steps.map((s) => s * MSTEP - CARRY))];
    if (j % (MSPOTS / MOTES) === 0) {
      out.push(carrier(`mote_pre${j}`, 'intro', at, ['mote_ol', 'mote'], [INTRO - CARRY]));
      out.push(carrier(`mote_out${j}`, 'outro', at, ['out_mote_ol', 'out_mote'], [0]));
    }
    return out;
  }).flat(),
  ...[0, 1, 2, 3, 4].map((i) => carrier(`out_spark_carrier${i}`, 'outro', onRing(0.5 + i * 1.3, R + 0.02), ['spark_ol', 'spark'], [0.02 + 0.04 * i])),
];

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
  id: 'aura/halo',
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
