// aura/wisps, toon: smoky wisps rise off a unit and curl away (defensive intensity). Intro: a ground ring snaps out,
// a crown of lobed puffs pops round the chest (the peak) and the first tendrils shoot up. Loop: tendrils (tapered
// ribbons in three nested bands: an outline, a body, a thin light head) rise from points round the body, lean out and
// hook over above the shoulders; where each one hooks it rolls off into a small lobed puff that swells and shrinks
// away. A flat ground ring with an outline breathes under the feet, a faint glow sits on the body (dark: an inverted,
// darkening glow) and small four-point sparks twinkle up. Outro: the ring shrinks away and the last puffs fold up.
// Dark: purple bodies under a light lilac rim, so they hold on the dark ground; neutral: a cool slate ramp with a dark
// outline, a mid body and a thin near-white head. Defensive tier: muted bands, low alpha, the unit stays visible.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { carried, carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];

/** Lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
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

/** Roles per element: `rim` the outer band, `body` the tendril body, `head` the light head, `glow` the body glow. */
type Roles = { rim: string; body: string; head: string; spark: string; glow: string; glowA: number };
const ROLES: Record<string, Roles> = {
  // Dark: a light lilac rim round deep purple bodies (inverted glow: the body glow darkens instead of lighting).
  dark: { rim: mute('#c79af0', 0.25), body: '#4a1a6a', head: '#8a3fc4', spark: '#e4d0fa', glow: '#14081c', glowA: 0.22 },
  // Neutral: a cool slate ramp, not grey: dark outline, mid body, thin near-white head.
  neutral: { rim: '#232a36', body: '#6a7a92', head: '#dfe6f0', spark: '#eef2f8', glow: '#a2b0c4', glowA: 0.03 },
};

const INTRO = 0.4;
const LOOP_END = 2.4;
const END = 3.0;
/** Loop period (s). Every loop layer repeats once per period; tendrils live at most half a period, so the seam frames
 * (half a period in and one period later) see the same steady state. */
const P = LOOP_END - INTRO;

const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const CL = 0.05;
const HIDDEN = bandsAt([[0, '#000000', 0]]);
const LOOKS: Record<string, (r: Roles) => Gradient> = {};
const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>, look: (r: Roles) => Gradient): Emitter => {
  LOOKS[o.id] = look;
  return { anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', colorOverLifetime: [], ...o };
};

// ---------------------------------------------------------------- tendrils
/** Tendril flight: up and out, gravity bends it over into a hook near its end. `dir` = -1 leans left, +1 right. */
const WISP_L = 0.95;
const WISP_G = 2.9;
const wispVel = (dir: number): Vec3 => [dir * 0.62, 2.75, 0];
/** Width over life: a quick scale pop, a steady body, then it thins to nothing (the hook rolls off into its puff). */
const WISP_SIZE: Curve = [[0, 0.2], [0.1, 1.25], [0.22, 1], [0.7, 1], [0.92, 0.45], [1, 0]];
/** Nested ribbon bands `[part, size, order]`: rim under body under a thin light head stripe. */
const WISP_BANDS: [string, number, number][] = [['rim', 0.19, 0], ['body', 0.12, 1], ['head', 0.04, 2]];
const WISP_LOOK: Record<string, (r: Roles) => Gradient> = {
  rim: (r) => bandsAt([[0, r.rim, 0.85], [0.75, r.rim, 0.6]]),
  body: (r) => bandsAt([[0, r.body, 0.85], [0.75, r.body, 0.65]]),
  head: (r) => bandsAt([[0, r.head, 0.95], [0.6, r.head, 0.7]]),
};
const wispSubs = (dir: number): Emitter[] => WISP_BANDS.map(([part, size, order]) => em({
  id: `wisp_${part}_${dir > 0 ? 'r' : 'l'}`, sub: true, maxParticles: 20, lifetime: WISP_L, size, bursts: [{ time: 0, count: 1 }],
  velocity: wispVel(dir), gravity: WISP_G, sizeOverLifetime: WISP_SIZE,
  // The ribbon keeps the last part of the flight; the tail thins and steps darker (white times the band colour).
  trail: {
    lifetime: 1, width: [[0, 1], [0.35, 0.9], [1, 0.2]], minVertexDistance: 0.01,
    colorOverTrail: bandsAt([[0, '#ffffff', 1], [0.55, '#d0d0d0', 1]]),
  },
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order },
}, WISP_LOOK[part]!));

type Lane = { at: Vec3; dir: number; t: number };
/** Tendril roots round the body (local to the waist anchor; the ground is at y = -1) and their birth in the period. */
const LANES: Lane[] = [
  { at: [0.3, -0.55, 0.1], dir: 1, t: 0.0 },
  { at: [-0.22, -0.1, 0.2], dir: -1, t: 0.26 },
  { at: [0.12, 0.25, -0.2], dir: 1, t: 0.52 },
  { at: [-0.32, -0.6, -0.1], dir: -1, t: 0.78 },
  { at: [0.24, -0.15, 0.25], dir: 1, t: 1.04 },
  { at: [-0.1, 0.3, -0.15], dir: -1, t: 1.3 },
  { at: [0.34, 0.05, -0.05], dir: 1, t: 1.56 },
  { at: [-0.3, -0.35, 0.05], dir: -1, t: 1.82 },
];
const subsOf = (dir: number) => WISP_BANDS.map(([part]) => `wisp_${part}_${dir > 0 ? 'r' : 'l'}`);
/** Where a tendril hooks over: its puff is born there as the ribbon thins. */
const hookAt = (l: Lane): Vec3 => {
  const d = carried(wispVel(l.dir), WISP_L * 0.88, WISP_G);
  return [l.at[0] + d[0], l.at[1] + d[1], l.at[2] + d[2]];
};

/** A hidden carrier: flies from the anchor to `at` and fires `subs` there at `times` (s from its phase start). */
const seed = (id: string, phase: 'intro' | 'loop' | 'outro', at: Vec3, times: number[], subs: string[]): Emitter => em({
  id, phase, loop: phase === 'loop', maxParticles: times.length + 1, lifetime: CL, size: 0.01, velocity: carry(at, CL),
  bursts: times.map((time) => ({ time, count: 1 })), subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
}, () => HIDDEN);

// ---------------------------------------------------------------- curl puffs
/** Lobed puff bands `[part, size, order]`: a rim lobe under a body lobe, and a small light top lobe. One fixed rotation
 * per lobe set and no noise, so the bands stay nested. */
const PUFF_SIZE: Curve = [[0, 0.25], [0.18, 1.15], [0.32, 1], [0.7, 1.08], [1, 0]];
const curlSubs: Emitter[] = ([['rim', 0.5, 0, 0], ['body', 0.38, 1, 0], ['head', 0.15, 2, 0.06]] as const).map(([part, size, order, up]) => em({
  id: `curl_${part}`, sub: true, maxParticles: 34, lifetime: 0.62, size, bursts: [{ time: 0, count: 1 }],
  velocity: [0, 0.38 + up, 0], rotation: 25, sizeOverLifetime: PUFF_SIZE,
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order },
}, (r) => (part === 'rim' ? bandsAt([[0, r.rim, 0.85], [0.6, r.rim, 0.6]]) : part === 'body'
  ? bandsAt([[0, r.body, 0.85], [0.6, r.body, 0.65]]) : bandsAt([[0, r.head, 0.9], [0.5, r.head, 0.6]]))));
const CURL_IDS = curlSubs.map((e) => e.id);

// The intro crown: bigger lobed puffs pop round the chest (the peak), then shrink away.
const popSubs: Emitter[] = ([['rim', 0.95, 0], ['body', 0.74, 1], ['head', 0.32, 2]] as const).map(([part, size, order]) => em({
  id: `pop_${part}`, sub: true, maxParticles: 8, lifetime: 0.5, size, bursts: [{ time: 0, count: 1 }], velocity: [0, 0.6, 0],
  rotation: -15, sizeOverLifetime: [[0, 0.3], [0.2, 1.2], [0.35, 1], [0.65, 0.9], [1, 0]],
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order },
}, (r) => (part === 'rim' ? bandsAt([[0, r.rim, 0.95], [0.5, r.rim, 0.7]]) : part === 'body'
  ? bandsAt([[0, r.head, 1], [0.3, r.body, 0.9]]) : bandsAt([[0, '#ffffff', 1], [0.25, r.head, 0.9]]))));
const CROWN: Vec3[] = Array.from({ length: 6 }, (_, i) => {
  const a = (i / 6) * Math.PI * 2 + 0.3;
  return [Math.cos(a) * 0.62, 0.05 + Math.sin(a) * 0.5, Math.sin(a) * 0.15];
});

// ---------------------------------------------------------------- ground ring
const flatRing = (inner: number, outer: number, order: number) => ({
  textureSheet: FLAT,
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order: order - 2 },
});
const BREATH: Curve = [[0, 1], [0.25, 1.05], [0.5, 1], [0.75, 1.05], [1, 1]];
const RING_BANDS: [string, number, number, (r: Roles) => Gradient][] = [
  ['ring_rim', 0.78, 1, (r) => bandsAt([[0, r.rim, 0.9]])],
  ['ring', 0.83, 0.95, (r) => bandsAt([[0, r.body, 0.75]])],
];
const GROUND: Vec3 = [0, -0.98, 0];
const ringSeedSubs: string[] = [];
const rings: Emitter[] = RING_BANDS.flatMap(([id, inner, outer, look], i) => {
  const base = { size: 1.25, ...flatRing(inner, outer, i), maxParticles: 3, bursts: [{ time: 0, count: 1 }], sub: true };
  ringSeedSubs.push(`${id}_in`, id, `${id}_out`);
  return [
    em({ ...base, id: `${id}_in`, lifetime: INTRO, sizeOverLifetime: [[0, 0.2], [0.4, 1.25], [0.7, 0.95], [1, 1]] }, look),
    em({ ...base, id, lifetime: P, sizeOverLifetime: BREATH }, look),
    em({ ...base, id: `${id}_out`, lifetime: 0.45, sizeOverLifetime: [[0, 1], [0.3, 1.1], [1, 0]] }, look),
  ];
});

// ---------------------------------------------------------------- glow, sparks
const glowBase = { size: 1.9, render: { mode: 'billboard' as const, texture: 'soft_circle' as const, blend: 'alpha' as const, intensity: 1 }, maxParticles: 2, bursts: [{ time: 0, count: 1 }] };
const glowLook = (r: Roles) => bandsAt([[0, r.glow, r.glowA]]);
const glows: Emitter[] = [
  em({ ...glowBase, id: 'glow_in', phase: 'intro', lifetime: INTRO, sizeOverLifetime: [[0, 0.3], [0.5, 1.1], [1, 1]] }, glowLook),
  em({ ...glowBase, id: 'glow', phase: 'loop', loop: true, lifetime: P, sizeOverLifetime: BREATH }, glowLook),
  em({ ...glowBase, id: 'glow_out', phase: 'outro', lifetime: 0.5, sizeOverLifetime: [[0, 1], [1, 0]] }, glowLook),
];
const SPARK_SIZE: Curve = [[0, 0], [0.15, 1.25], [0.35, 0.8], [0.55, 1.1], [0.75, 0.7], [1, 0]];
const sparkLook = (r: Roles) => bandsAt([[0, r.spark, 1], [0.45, r.head, 1], [0.75, r.body, 1]]);
const sparkBase = {
  size: [0.11, 0.15] as [number, number], shape: { type: 'sphere' as const, radius: 0.6 }, velocity: [0, 0.9, 0] as Vec3, rotation: [-20, 20] as [number, number],
  sizeOverLifetime: SPARK_SIZE, render: { mode: 'billboard' as const, texture: 'star' as const, blend: 'alpha' as const, intensity: 1, order: 3 },
};
const sparks: Emitter[] = [
  em({ ...sparkBase, id: 'sparks_in', phase: 'intro', maxParticles: 14, lifetime: [0.5, 0.8], speed: [0.6, 1.2], bursts: [{ time: 0.05, count: 10 }] }, sparkLook),
  em({ ...sparkBase, id: 'sparks', phase: 'loop', loop: true, maxParticles: 12, lifetime: [0.6, 0.8], rate: 6 }, sparkLook),
  em({ ...sparkBase, id: 'sparks_out', phase: 'outro', maxParticles: 10, lifetime: [0.35, 0.5], speed: [0.3, 0.7], bursts: [{ time: 0.02, count: 7 }] }, sparkLook),
];

// ---------------------------------------------------------------- assembly
const emitters: Emitter[] = [
  seed('ring_seed_in', 'intro', GROUND, [0], RING_BANDS.map(([id]) => `${id}_in`)),
  seed('ring_seed', 'loop', GROUND, [0], RING_BANDS.map(([id]) => id)),
  seed('ring_seed_out', 'outro', GROUND, [0], RING_BANDS.map(([id]) => `${id}_out`)),
  ...rings,
  ...glows,
  // Intro: every lane fires a tendril (staggered), so the loop starts already wreathed; the crown pops at 0.08 s.
  ...LANES.map((l, i) => seed(`lane${i}_in`, 'intro', l.at, [0.02 + 0.035 * i], subsOf(l.dir))),
  ...CROWN.map((at, i) => seed(`crown${i}`, 'intro', at, [0.06 + 0.015 * i], popSubs.map((e) => e.id))),
  // Loop: one tendril per lane per period; its puff rolls off where it hooks over (wrapped into the period).
  ...LANES.map((l, i) => seed(`lane${i}`, 'loop', l.at, [l.t, (l.t + P / 2) % P].sort((a, b) => a - b), subsOf(l.dir))),
  ...LANES.map((l, i) => seed(`curl${i}`, 'loop', hookAt(l), [l.t, l.t + P / 2].map((t) => (t + WISP_L * 0.88 - CL) % P).sort((a, b) => a - b), CURL_IDS)),
  ...LANES.map((l, i) => seed(`curl${i}_in`, 'intro', hookAt(l), [0.02 + 0.035 * i + WISP_L * 0.88 - CL].filter((t) => t < INTRO), CURL_IDS)),
  // Outro: the last puffs fold up round the body.
  ...CROWN.slice(0, 4).map((at, i) => seed(`fold${i}`, 'outro', [at[0] * 0.8, at[1] + 0.6, at[2]], [0.02 + 0.05 * i], CURL_IDS)),
  ...[-1, 1].flatMap(wispSubs),
  ...curlSubs,
  ...popSubs,
  ...sparks,
];
// Seeds that fire nothing in a phase (intro curls whose time falls after the intro) are dropped.
const live = emitters.filter((e) => e.bursts.length > 0 || e.rate > 0 || e.sub);

const look = (r: Roles): Record<string, Gradient> => Object.fromEntries(live.map((e) => [e.id, LOOKS[e.id]!(r)]));
const ELEMENTS = Object.fromEntries(Object.entries(ROLES).map(([k, r]) => [k, look(r)]));

export default defineEffect({
  id: 'aura/wisps',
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
  defaultElement: 'dark',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: live.map((e) => ({ ...e, colorOverLifetime: ELEMENTS.dark![e.id]! })),
  // The ground ring lies flat: the elevated view shows it as a ring under the wisps.
  rigView: 'elevated',
});
