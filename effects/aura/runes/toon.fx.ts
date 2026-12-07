// aura/runes, toon: glowing rune glyphs slowly circling a unit at chest height that show an active buff (defensive
// intensity). One flat disc of three bands (a dark outline, a pale element body, a near-white core stroke: the core is
// the brightest value) plays a 16-frame procedural flipbook (tools/textures/rune_orbit.py): three bold runes (dagaz,
// othala, thurs; straight strokes that do not read as letters) circle an orbit ring a third of a turn per loop period
// while a dashed inner ring turns the other way, so the period repeats seamlessly. The disc lies tipped toward the
// camera, so the orbit reads as an ellipse round the chest. Small four-point motes rise around the unit (embers for
// fire, frost twinkles for ice). Intro: the disc pops in past full size. Outro: it holds, swells a touch and shrinks
// away. Rendered in the elevated rig view. Numbers are art, tuned by eye; none is a target.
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

/** On the 60 Hz step grid, so the loop bursts land on whole steps. */
const INTRO = 8 / 60;
/** Loop period: the runes turn a third of a turn (one flipbook pass) per period. */
const P = 2.4;
const LOOP_END = INTRO + P;
const END = LOOP_END + 21 / 60;
const CARRY = 0.05;

/** Disc centre above the source (body centre, chest height), its size (the orbit is 0.6 of its half-size) and tilt. */
const CHEST = 0.22;
const SIZE = 2.1;
const TILT: [number, number, number] = [-72, 0, 0];
const CENTRE: Vec3 = [0, CHEST, 0];

type Phase = 'intro' | 'loop' | 'outro';
/** An unseen carrier that flies from the source to `at` and fires `subs` there at each of `times` (+ CARRY). */
const carrier = (id: string, phase: Phase, subs: string[], times: number[]): Emitter => ({
  id, phase, anchor: 'source', space: 'world', loop: phase === 'loop', maxParticles: 2, lifetime: CARRY, speed: 0,
  size: 0.05, rate: 0, bursts: times.map((time) => ({ time: +time.toFixed(4), count: 1 })), shape: { type: 'point' },
  velocity: carry(CENTRE, CARRY), colorOverLifetime: flat('#000000', 0),
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});

type Band = 'out' | 'body' | 'core';
const BANDS: { key: Band; col: (c: Colours) => Gradient; order: number }[] = [
  { key: 'out', col: (c) => flat(c.ink), order: 0 },
  { key: 'body', col: (c) => flat(c.hi), order: 1 },
  { key: 'core', col: (c) => flat(c.core), order: 2 },
];
const disc = (file: string, order: number, sheet: Emitter['textureSheet']) => ({
  rotation3d: TILT, textureSheet: sheet,
  render: { mode: 'mesh' as const, mesh: { procedural: 'quad' as const }, texture: { file }, blend: 'alpha' as const, intensity: 1, order, cull: 'none' as const },
});
/** The loop and outro discs play the 16 frames once per period from frame 0 (frame 16 = frame 0); the intro disc holds
 * frame 0. */
const PLAY = { cols: 4, rows: 4, frames: 16, mode: 'fps' as const, fps: 16 / P, startFrame: 0 };
const HOLD = { cols: 4, rows: 4, frames: 16, mode: 'fps' as const, fps: 0.001, startFrame: 0 };
const POP = [[0, 0.3], [0.4, 1.14], [0.65, 0.97], [0.8, 1], [1, 1]] as [number, number][];
const HOLD_SHRINK = [[0, 1], [0.25, 1], [0.45, 1.07], [1, 0]] as [number, number][];

type Sub = Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter> & { col: (c: Colours) => Gradient };
const SUBS: Sub[] = [];
for (const b of BANDS) {
  const file = `textures/toon/rune_orbit_${b.key}.png`;
  // One loop disc per period, landing a carry after the period starts and living a carry and a step past the period,
  // so the next one lands on the same frame before it goes; the intro disc covers the first carry.
  SUBS.push({ id: `run_${b.key}`, lifetime: P + CARRY + 1 / 60, size: SIZE, col: b.col, ...disc(file, b.order, PLAY) });
  SUBS.push({ id: `in_${b.key}`, lifetime: INTRO + 1 / 60, size: SIZE, col: b.col, sizeOverLifetime: POP, ...disc(file, b.order, HOLD) });
  // The outro disc lands on the last loop disc's frame and keeps turning with it, then swells and shrinks away.
  SUBS.push({ id: `out_${b.key}`, lifetime: 21 / 60, size: SIZE, col: b.col, sizeOverLifetime: HOLD_SHRINK, ...disc(file, b.order, PLAY) });
}
const ids = (stage: string) => BANDS.map((b) => `${stage}_${b.key}`);
const carriers: Emitter[] = [
  carrier('disc_in', 'intro', ids('in'), [0]),
  carrier('disc_loop', 'loop', ids('run'), [0]),
  carrier('disc_out', 'outro', ids('out'), [0]),
];

// Motes: small four-point stars rise around the body; a seed burst at the loop start stands in for the steady state.
const motes: Emitter = {
  id: 'motes', phase: 'loop', anchor: 'source', space: 'world', loop: true, maxParticles: 12, lifetime: [0.5, 0.7],
  speed: [0.05, 0.15], size: [0.1, 0.13], rate: 5, bursts: [{ time: 0, count: 3 }], rotation: 0,
  shape: { type: 'circle', radius: 0.6 }, velocity: [0, 0.55, 0], colorOverLifetime: [],
  sizeOverLifetime: [[0, 0.3], [0.15, 1.2], [0.35, 1], [1, 0]],
  render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
};
const moteCol = (c: Colours) => bandsAt([[0, c.core, 1], [0.3, c.hi, 1], [0.65, c.band, 1]]);

const subEmitters: Emitter[] = SUBS.map(({ col, ...o }) => ({
  sub: true, anchor: 'source', space: 'world', loop: false, maxParticles: 2, speed: 0, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, colorOverLifetime: [], ...o,
}) as Emitter);

const look = (p: Palette): Record<string, Gradient> => {
  const c = colours(p);
  return { ...Object.fromEntries(SUBS.map((s) => [s.id, s.col(c)])), motes: moteCol(c) };
};
const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.fire!;
const emitters: Emitter[] = [...carriers, motes, ...subEmitters];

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
