// weather/aurora, toon (arcane, ice; idle): slow waving curtains of coloured light high in the sky, over the top of the
// view, behind gameplay. Two wavy ribbon bands: a big front curtain and a smaller, dimmer one further back and higher.
// A curtain is a row of tall rounded strips of two heights, overlapping along a wavy line (their overlaps leave the vertical
// streaks of an aurora), each strip in three flat value bands that share its lower edge: a dark back band that runs
// up into the sky (it keeps the curtain readable on a light sky), a muted mid band, and a bright band on the lower
// edge, the brightest value. Thin pale rays shimmer over the mid band. The wave: every strip is renewed once a second
// with a small scale pop, and the renewals ripple along the curtain from one end to the other. In front, the element's
// flavour: an arcane sparkle field (twinkling stars) or ice snowflakes that drift down out of the curtain.
// Idle tier: muted colours, small parts, nothing in the play space below the top third of the view.
//
// Seamless loop: each strip slot holds exactly two strips at every moment (one born every T s, each living 2T s, at a
// fixed time of the loop), so the curtain's coverage never changes; the intro prewarms each slot with the two strips
// the loop would have there, so frame 1 matches the loop; the outro is short and keeps what is alive (the curtain thins
// out after the effect is stopped). Rays and flavour are steady rates with whole counts per loop period.
// Numbers are art, tuned by eye on the factory renders; none is a target.
//
// Strips sit where invisible carriers die (`carry`): one carrier per slot, firing that slot's band layers there.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'arcane' | 'ice';
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<El, Palette> = {
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
};

/** Idle tier = low saturation: mixes a colour `k` of the way toward its own grey (luma). */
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
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);
/** A flavour layer: shown only for its element, zero alpha for the rest. */
const only = (el: El, mine: El, g: Gradient): Gradient => (el === mine ? g : g.map((k) => ({ ...k, a: 0 })));

const INTRO = 0.8;
const T = 1; // a slot renews a strip every T s; each strip lives 2T
const P = 4 * T; // loop period
const LOOP_END = INTRO + P;
const END = LOOP_END + 0.3;
const SRC = [0, 1, 0] as const; // rig `point`
const CL = 0.05; // carrier life (three steps)

/** A curtain: `n` slots across x in [-x0, x0], lower edge waving round `y`, at depth `z`; strips `w` wide. */
type Curtain = { id: string; n: number; x0: number; y: number; amp: number; freq: number; ph: number; z: number; w: number; len: number; dim: number; order: number };
const CURTAINS: Curtain[] = [
  { id: 'far', n: 13, x0: 2.0, y: 2.25, amp: 0.12, freq: 1.7, ph: 2.2, z: -2.5, w: 0.3, len: 0.7, dim: 0.55, order: -6 },
  { id: 'near', n: 17, x0: 1.85, y: 1.76, amp: 0.15, freq: 2.2, ph: 0.6, z: -0.5, w: 0.3, len: 1.05, dim: 1, order: -3 },
];
const slotAt = (c: Curtain, k: number): [number, number, number] => {
  const x = -c.x0 + (2 * c.x0 * k) / (c.n - 1);
  return [x, c.y + c.amp * Math.sin(c.freq * x + c.ph), c.z];
};
/** When slot k renews within each T: the renewals ripple along the curtain. */
const offOf = (c: Curtain, k: number) => Math.round(((k / c.n) * T) / (1 / 60)) * (1 / 60);

/** Strips drift down very slowly: the head (lower edge) leads, the band grows up behind it. */
const DRIFT = 0.04;
/** A strip pops in a little past full width, holds, and narrows away over its last tenth (its twin covers the gap). */
const STRIP_POP: [number, number][] = [[0, 0.3], [0.05, 1.12], [0.1, 1], [0.9, 1], [1, 0.3]];

/** `side`: the edge band runs sideways along the curtain line (to the next slot and a bit past), not up. */
type Band = { key: 'back' | 'back2' | 'mid' | 'edge'; len: number; w: number; dorder: number; side?: boolean };
/** Odd slots get the shorter back band (`back2`), so the curtain's top edge is ragged like aurora rays. */
const bandsOf = (c: Curtain): Band[] => [
  { key: 'back', len: c.len, w: c.w, dorder: 0 },
  { key: 'back2', len: c.len * 0.78, w: c.w, dorder: 0 },
  { key: 'mid', len: c.len * 0.42, w: c.w * 0.9, dorder: 1 },
  { key: 'edge', len: ((2 * c.x0) / (c.n - 1)) * 1.7, w: 0.07 + 0.05 * c.dim, dorder: 2, side: true },
];

const strip = (c: Curtain, b: Band, id: string, life: number, max: number): Emitter => ({
  id, sub: true, anchor: 'source', loop: false, maxParticles: max, lifetime: life, speed: 0, size: b.w, rate: 0,
  bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: b.side ? [DRIFT, -0.002, 0] : [0, -DRIFT, 0],
  colorOverLifetime: HIDDEN, sizeOverLifetime: STRIP_POP,
  render: { mode: 'stretched', stretch: Math.max(0, b.len - b.w) / DRIFT, texture: 'disc', blend: 'alpha', intensity: 1, order: c.order + b.dorder },
});

const carrier = (id: string, phase: 'intro' | 'loop', at: [number, number, number], times: number[], subs: string[], rate = 0, shape: Emitter['shape'] = { type: 'point' }): Emitter => ({
  id, phase, anchor: 'source', loop: phase === 'loop', maxParticles: 8, lifetime: CL, speed: 0, size: 0.01, rate,
  bursts: times.map((time) => ({ time, count: 1 })), shape, space: 'world',
  velocity: carry([at[0] - SRC[0], at[1] - SRC[1], at[2] - SRC[2]], CL), colorOverLifetime: HIDDEN,
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});

/** Emitters with the gradient key each one uses. */
type Keyed = { e: Emitter; key: string };

function curtain(c: Curtain): Keyed[] {
  const out: Keyed[] = [];
  const all = bandsOf(c);
  const bandsAtSlot = (k: number) => all.filter((b) => b.key !== (k % 2 ? 'back' : 'back2'));
  // Loop strips: shared per band (every slot's strip lives 2T).
  for (const b of all) out.push({ e: strip(c, b, `${c.id}_${b.key}`, 2 * T, c.n * 3), key: `${c.id}_${b.key}` });
  for (let k = 0; k < c.n; k++) {
    const at = slotAt(c, k);
    const off = offOf(c, k);
    // Loop: one strip per T at this slot's offset.
    const bands = bandsAtSlot(k);
    const loopIds = bands.map((b) => `${c.id}_${b.key}`);
    out.push({ e: carrier(`${c.id}${k}`, 'loop', at, Array.from({ length: P / T }, (_, n) => off + n * T), loopIds), key: 'hidden' });
    // Intro prewarm: the two strips the loop has here at its start, born at the intro start with the rest of their lives.
    const pre = [INTRO + T + off, INTRO + off].filter((l) => l > 0.1);
    const ids = pre.flatMap((life, j) => bands.map((b) => {
      const id = `${c.id}${k}_${b.key}_in${j}`;
      out.push({ e: strip(c, b, id, life, 1), key: `${c.id}_${b.key}` });
      return id;
    }));
    out.push({ e: carrier(`${c.id}${k}_in`, 'intro', at, [0], ids), key: 'hidden' });
  }
  return out;
}

/** Shimmer rays over the near curtain's mid band, and the element flavour, fired from a few carrier slots. */
function extras(): Keyed[] {
  const c = CURTAINS[1]!;
  const out: Keyed[] = [];
  const subs = ['ray', 'twinkle', 'flake'];
  for (const k of [1, 4, 7, 10, 13]) {
    const at = slotAt(c, k);
    const lift: [number, number, number] = [at[0], at[1] + 0.05, at[2] + 0.05];
    const shape = { type: 'circle' as const, radius: 0.3 };
    out.push({ e: carrier(`fx${k}_in`, 'intro', lift, [0, 0.4], subs, 2, shape), key: 'hidden' });
    out.push({ e: carrier(`fx${k}`, 'loop', lift, [], subs, 2, shape), key: 'hidden' });
  }
  out.push({
    key: 'ray',
    e: {
      id: 'ray', sub: true, anchor: 'source', loop: false, maxParticles: 30, lifetime: [0.7, 0.9], speed: 0, size: 0.05, rate: 0,
      bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [0, -0.1, 0],
      colorOverLifetime: HIDDEN, sizeOverLifetime: [[0, 0], [0.15, 1.3], [0.3, 1], [0.75, 1], [1, 0]],
      render: { mode: 'stretched', stretch: (0.42 - 0.05) / 0.1, texture: 'disc', blend: 'alpha', intensity: 1, order: 0 },
    },
  });
  out.push({
    key: 'twinkle',
    e: {
      id: 'twinkle', sub: true, anchor: 'source', loop: false, maxParticles: 30, lifetime: [0.5, 0.8], speed: 0, size: [0.06, 0.09],
      rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'circle', radius: 0.2 }, space: 'world', rotation: [0, 45],
      velocity: [0, 0.6, 0], colorOverLifetime: HIDDEN, sizeOverLifetime: [[0, 0], [0.15, 1.3], [0.3, 1], [0.8, 0.8], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
    },
  });
  out.push({
    key: 'flake',
    e: {
      id: 'flake', sub: true, anchor: 'source', loop: false, maxParticles: 30, lifetime: [1.2, 1.5], speed: 0, size: [0.07, 0.1],
      rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'circle', radius: 0.2 }, space: 'world', rotation: [0, 360],
      velocity: [0, -0.25, 0], noise: { strength: 0.08, frequency: 0.8, scrollSpeed: 0.4, octaves: 1 },
      colorOverLifetime: HIDDEN, sizeOverLifetime: [[0, 0], [0.12, 1.2], [0.25, 1], [0.85, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
    },
  });
  return out;
}

const KEYED: Keyed[] = [...CURTAINS.flatMap(curtain), ...extras()];

function look(el: El): Record<string, Gradient> {
  const p = RAMPS[el];
  const back = mute(p[1], 0.25);
  const mid = mute(p[2], 0.3);
  const edge = mute(p[3], 0.15);
  const g: Record<string, Gradient> = { hidden: HIDDEN };
  for (const c of CURTAINS) {
    const a = c.dim;
    g[`${c.id}_back`] = bandsAt([[0, back, 0.55 * a]]);
    g[`${c.id}_back2`] = g[`${c.id}_back`]!;
    g[`${c.id}_mid`] = bandsAt([[0, mid, 0.7 * a]]);
    g[`${c.id}_edge`] = bandsAt([[0, c.dim < 1 ? edge : p[4], 0.9 * a]]);
  }
  g.ray = bandsAt([[0, edge, 0.3], [0.15, edge, 0.6], [0.6, edge, 0.35]]);
  g.twinkle = only(el, 'arcane', bandsAt([[0, edge, 0.5], [0.15, p[4], 0.95], [0.5, edge, 0.7]]));
  g.flake = only(el, 'ice', bandsAt([[0, edge, 0.5], [0.12, p[4], 0.95], [0.6, edge, 0.75]]));
  return Object.fromEntries(KEYED.map(({ e, key }) => [e.id, g[key]!]));
}

const ELS: El[] = ['arcane', 'ice'];
const LOOKS = Object.fromEntries(ELS.map((el) => [el, look(el)])) as Record<El, Record<string, Gradient>>;

export default defineEffect({
  id: 'weather/aurora',
  style: 'toon',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: LOOKS[el] }])),
  emitters: KEYED.map(({ e }) => ({ ...e, colorOverLifetime: LOOKS.arcane[e.id]! })),
});
