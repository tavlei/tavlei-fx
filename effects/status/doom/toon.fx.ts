// status/doom, toon (dark; basic): a doomed unit. A countdown dial floats above the head: a deep purple track ring
// round a dark void orb, with five outlined marks (ink outline, muted violet body, pale core) set on the ring like the
// hours of a clock. Intro: the dial and the orb pop in past full size and settle, a thin ring snaps out and a few dark
// puffs roll off the body. Loop: the five marks pop in one after another, then tick out one by one clockwise from the
// top: the next mark arms (its body turns magenta, the accent), swells and snaps shut, a small ring pops and magenta
// stars and dark drops fall from it onto the unit; the void orb throbs on every tick. Sparse dusty violet lobed smoke
// rises off the body. Outro (the count ends): the dial collapses into the orb, the orb swells and bursts in a short
// magenta-white flash, dark lobed puffs, a ring and stars thrown outward, all gone before the end. Basic: small, muted.
//
// Dial parts ride unseen carriers (spec/src/bands.ts `carry`) that fire their sub emitters at the dial; the bands of a
// part share its carrier, so they stay concentric. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Curve, Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

/** Dark ramp of taxonomy/element.yaml, dark to light. */
const D = ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'] as const;

/** Basic tier = low saturation: mixes a colour `k` of the way toward its own grey (luma). */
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

const VOID = D[0];
const INK = D[1];
const BODY = mute(D[2], 0.2);
const HI = mute(D[3], 0.15);
const CORE = D[4];
/** The accent: a muted magenta, analogous to the purple, on the armed mark, the tick stars and the burst. */
const ACCENT = mute('#e0489a', 0.15);
const SMOKE = [mute('#9a5fd0', 0.2), '#6a3e92'] as const;

const INTRO = 0.3;
const LOOP_END = 2.25;
const END = 3.0;
/** Loop period (s). */
const P = LOOP_END - INTRO;

/** Carrier life: its sub emitters fire this long after its birth. */
const CL = 0.05;
/** Held parts overlap their successor by this much, so no step shows a gap. */
const OVERLAP = 0.03;
/** Dial centre above the anchor (body centre), and the radius the marks sit on. */
const DIAL: Vec3 = [0, 0.86, 0];
const R = 0.5;
const N = 5;
/** Mark i sits clockwise from the top. */
const markAt = (i: number): Vec3 => {
  const a = (i / N) * Math.PI * 2;
  return [DIAL[0] + R * Math.sin(a), DIAL[1] + R * Math.cos(a), 0];
};
/** Mark i pops in at loop time POP0 + i * POP_STEP (carrier burst one CL earlier) and ticks out at TICK[i]. */
const POP_STEP = 0.05;
const TICK = [0.55, 0.85, 1.15, 1.45, 1.8];
/** Seconds a mark shows the accent before it ticks. */
const ARM = 0.28;

const billboard = (texture: 'disc' | 'ring_hard' | 'star' | 'puff' | 'flash', order?: number) =>
  ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });

const sub = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'colorOverLifetime' | 'render'> & Partial<Emitter>): Emitter => ({
  sub: true, anchor: 'source', space: 'world', loop: false, rate: 0, bursts: [{ time: 0, count: 1 }], maxParticles: 2, speed: 0,
  shape: { type: 'point' }, ...o,
});
/** An unseen carrier that fires `subs` at `at` from the anchor, CL seconds after each burst. */
const carrier = (id: string, phase: 'intro' | 'loop' | 'outro', at: Vec3, times: number[], subs: string[]): Emitter => ({
  id, phase, anchor: 'source', loop: phase === 'loop', maxParticles: 2, lifetime: CL, speed: 0, size: 0.01, rate: 0,
  bursts: times.map((time) => ({ time, count: 1 })), shape: { type: 'point' }, space: 'world', velocity: carry(at, CL),
  colorOverLifetime: flat(INK, 0), sizeOverLifetime: [[0, 0], [1, 0]], render: billboard('disc'),
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
});

/** A curve given in seconds over a life of `life` seconds. */
const secs = (life: number, pts: [s: number, v: number][]): Curve => pts.map(([s, v]) => [Math.min(1, Math.max(0, s / life)), v]);

// ---- The dial: track ring, void orb with its rim. ----
type Part = { key: string; texture: 'ring_hard' | 'disc'; size: number; color: string };
const DIAL_PARTS: Part[] = [
  { key: 'track', texture: 'ring_hard', size: (2 * R) / 0.81, color: INK },
  { key: 'rim', texture: 'disc', size: 0.44, color: BODY },
  { key: 'orb', texture: 'disc', size: 0.35, color: VOID },
];
const dialSet = (prefix: string, lifetime: number, curve: (p: Part) => Curve, colour: (p: Part) => Gradient = (p) => flat(p.color)): Emitter[] =>
  DIAL_PARTS.map((p) => sub({
    id: `${prefix}_${p.key}`, lifetime, size: p.size, sizeOverLifetime: curve(p), colorOverLifetime: colour(p), render: billboard(p.texture),
  }));
const dialIds = (prefix: string) => DIAL_PARTS.map((p) => `${prefix}_${p.key}`);

const INTRO_LIFE = INTRO - CL + CL + OVERLAP;
const POP: Curve = secs(INTRO_LIFE, [[0, 0.4], [0.07, 1.3], [0.14, 0.93], [0.21, 1.02], [0.26, 1]]);
const LOOP_LIFE = P + OVERLAP;
/** The orb throbs on every tick and squeezes once more when the count is out; the track stays put. */
const THROB: Curve = secs(LOOP_LIFE, [
  [0, 1],
  ...TICK.flatMap((t): [number, number][] => [[t - CL - 0.02, 1], [t - CL + 0.04, 1.18], [t - CL + 0.12, 1]]),
  [LOOP_LIFE, 1],
]);
const OUTRO_HOLD = 0.13;
/** Outro: the track collapses into the orb; the orb swells, then is crushed as it bursts. */
const COLLAPSE_LIFE = 0.22;
const collapseCurve = (p: Part): Curve => p.key === 'track'
  ? secs(COLLAPSE_LIFE, [[0, 1], [0.05, 0.78], [0.1, 0.56], [0.15, 0.42], [0.18, 0.2], [COLLAPSE_LIFE, 0]])
  : secs(COLLAPSE_LIFE, [[0, 1], [0.06, 1.3], [0.15, 1.5], [0.18, 0.7], [COLLAPSE_LIFE, 0]]);

// ---- The marks: ink outline, muted violet body (magenta when armed), pale core. ----
type Shell = { key: string; size: number };
const SHELLS: Shell[] = [
  { key: 'ink', size: 0.28 },
  { key: 'body', size: 0.21 },
  { key: 'core', size: 0.095 },
];
const markIds = (i: number) => SHELLS.map((s) => `mark${i}_${s.key}`);
const markLife = (i: number) => TICK[i]! - i * POP_STEP;
const markSet = (i: number): Emitter[] => {
  const life = markLife(i);
  const curve = secs(life, [[0, 0.4], [0.06, 1.35], [0.12, 0.92], [0.18, 1], [life - 0.1, 1], [life - 0.05, 1.32], [life - 0.025, 0.7], [life, 0.1]]);
  const armAt = Math.max(0.2, life - ARM) / life;
  return SHELLS.map((s) => sub({
    id: `mark${i}_${s.key}`, lifetime: life, size: s.size, sizeOverLifetime: curve,
    colorOverLifetime: s.key === 'ink' ? flat(INK)
      : s.key === 'body' ? bandsAt([[0, HI, 1], [0.1 / life, BODY, 1], [armAt, ACCENT, 1]])
        : flat(CORE),
    render: billboard('disc', 1),
  }));
};

const TICK_SUBS = ['tick_ring', 'tick_stars', 'tick_drops'];

const emitters: Emitter[] = [
  // Smoke: sparse dusty violet lobed puffs rise off the body toward the dial (alpha, flat bands, under everything).
  {
    id: 'smoke', phase: 'loop', anchor: 'source', loop: true, maxParticles: 12, lifetime: [0.85, 1], speed: [0.05, 0.15],
    size: [0.26, 0.32], rate: 8, bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.55 }, space: 'world',
    velocity: [0, 0.6, 0], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, SMOKE[0], 0.85], [0.55, SMOKE[1], 0.75]]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1.05], [0.6, 1.1], [0.8, 0.75], [0.9, 0.45], [1, 0.15]],
    render: billboard('puff'),
  },
  // Intro: a puff of smoke rolls off the body as the doom lands.
  {
    id: 'smoke_in', phase: 'proc', anchor: 'source', loop: false, maxParticles: 6, lifetime: [0.45, 0.55], speed: [0.7, 1],
    size: [0.24, 0.3], rate: 0, bursts: [{ time: 0.02, count: 5 }], shape: { type: 'sphere', radius: 0.2 }, space: 'world',
    velocity: [0, 0.5, 0], rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, SMOKE[0], 0.85], [0.45, SMOKE[1], 0.75]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.6, 1.05], [0.8, 0.7], [0.9, 0.4], [1, 0.1]],
    render: billboard('puff'),
  },
  // Carriers (unseen): the dial for the intro, one per loop period, the outro collapse; the marks and their ticks.
  carrier('c_in', 'intro', DIAL, [0], [...dialIds('in'), 'in_ring']),
  carrier('c_dial', 'loop', DIAL, [0], dialIds('dial')),
  carrier('c_out', 'outro', DIAL, [0], dialIds('out')),
  carrier('c_burst', 'outro', DIAL, [OUTRO_HOLD], ['burst_flash_back', 'burst_flash', 'burst_ring', 'burst_puffs', 'burst_stars']),
  ...TICK.map((_, i) => carrier(`c_mark${i}`, 'loop', markAt(i), [i * POP_STEP], markIds(i))),
  ...TICK.map((t, i) => carrier(`c_tick${i}`, 'loop', markAt(i), [t - CL + 0.04], TICK_SUBS)),
  // Intro: dial pops in past full size, a thin ring snaps out.
  ...dialSet('in', INTRO_LIFE, () => POP),
  sub({
    id: 'in_ring', lifetime: 0.26, size: 1.5, maxParticles: 1,
    colorOverLifetime: bandsAt([[0, HI, 1], [0.35, BODY, 0.8], [0.7, BODY, 0.45]]),
    sizeOverLifetime: [[0, 0.6], [0.4, 0.9], [1, 1.05]], render: billboard('ring_hard'),
  }),
  // Loop: the held dial, the orb throbbing on each tick.
  ...dialSet('dial', LOOP_LIFE, (p) => (p.key === 'track' ? [[0, 1], [1, 1]] : THROB)),
  // Loop: the marks.
  ...TICK.flatMap((_, i) => markSet(i)),
  // Ticks: a small ring pops where the mark shut, magenta stars and dark drops fall onto the unit.
  sub({
    id: 'tick_ring', lifetime: 0.2, size: 0.42, maxParticles: 2,
    colorOverLifetime: bandsAt([[0, HI, 1], [0.4, BODY, 0.85], [0.75, BODY, 0.5]]),
    sizeOverLifetime: [[0, 0.5], [0.35, 0.9], [1, 1.1]], render: billboard('ring_hard'),
  }),
  sub({
    id: 'tick_stars', lifetime: [0.4, 0.5], size: [0.09, 0.11], maxParticles: 6, bursts: [{ time: 0, count: 3 }], speed: [0.6, 1],
    shape: { type: 'sphere', radius: 0.05 }, velocity: [0, 0.4, 0], gravity: 4, rotation: [0, 45],
    colorOverLifetime: bandsAt([[0, CORE, 1], [0.25, ACCENT, 1], [0.7, BODY, 1]]),
    sizeOverLifetime: [[0, 0.4], [0.15, 1.25], [0.35, 1], [0.8, 0.8], [1, 0.2]], render: billboard('star', 1),
  }),
  sub({
    id: 'tick_drops', lifetime: [0.45, 0.55], size: [0.12, 0.15], maxParticles: 6, bursts: [{ time: 0, count: 2 }], speed: [0.2, 0.4],
    shape: { type: 'sphere', radius: 0.05 }, gravity: 3, rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, INK, 1], [0.6, INK, 0.8], [0.85, INK, 0.45]]),
    sizeOverLifetime: [[0, 0.5], [0.2, 1.1], [0.7, 0.9], [1, 0.3]], render: billboard('puff'),
  }),
  // Outro: the dial collapses into the orb...
  ...dialSet('out', COLLAPSE_LIFE, collapseCurve),
  // ...and the orb bursts: a short flash, a ring, dark lobed puffs and stars thrown outward.
  sub({
    id: 'burst_flash_back', lifetime: 0.13, size: 1.1, maxParticles: 1, rotation: 15,
    colorOverLifetime: bandsAt([[0, ACCENT, 1], [0.5, BODY, 1]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.25], [0.6, 1], [1, 0.4]], render: billboard('flash', 1),
  }),
  sub({
    id: 'burst_flash', lifetime: 0.1, size: 0.62, maxParticles: 1, rotation: 15,
    colorOverLifetime: bandsAt([[0, CORE, 1], [0.6, HI, 1]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.25], [0.6, 1], [1, 0.3]], render: billboard('flash', 1),
  }),
  sub({
    id: 'burst_ring', lifetime: 0.34, size: 1.6, maxParticles: 1,
    colorOverLifetime: bandsAt([[0, HI, 1], [0.3, BODY, 0.9], [0.6, INK, 0.75], [0.82, INK, 0.4]]),
    sizeOverLifetime: [[0, 0.3], [0.3, 0.85], [1, 1.1]], render: billboard('ring_hard'),
  }),
  sub({
    id: 'burst_puffs', lifetime: [0.48, 0.56], size: [0.26, 0.32], maxParticles: 8, bursts: [{ time: 0, count: 7 }], speed: [1.6, 2.1],
    shape: { type: 'sphere', radius: 0.1 }, rotation: [0, 360], gravity: -0.5,
    colorOverLifetime: bandsAt([[0, BODY, 1], [0.25, INK, 0.95]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1.15], [0.6, 1], [0.8, 0.7], [0.9, 0.4], [1, 0.1]], render: billboard('puff'),
  }),
  sub({
    id: 'burst_stars', lifetime: [0.32, 0.44], size: [0.1, 0.12], maxParticles: 8, bursts: [{ time: 0, count: 6 }], speed: [2.2, 2.8],
    shape: { type: 'sphere', radius: 0.1 }, gravity: 2.5, rotation: [0, 45],
    colorOverLifetime: bandsAt([[0, CORE, 1], [0.3, ACCENT, 1], [0.7, BODY, 1]]),
    sizeOverLifetime: [[0, 0.4], [0.15, 1.3], [0.35, 1], [1, 0]], render: billboard('star', 1),
  }),
];

export default defineEffect({
  id: 'status/doom',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'mobile' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: INTRO },
  ],
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: { dark: { gradients: {} } },
  emitters,
});
