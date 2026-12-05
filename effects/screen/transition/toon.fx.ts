// screen/transition, toon (neutral; basic): a slanted night-curtain wipe that covers the whole view, holds, and wipes on.
// Intro (cover): a deep indigo curtain with lighter diagonal stripes slides in from the left behind a warm banded leading
// edge (an amber band, a pale gold line, a rust outline) and snaps to a stop over the whole view. Loop (hold, e.g. while
// a level loads): the stripes scroll one gap a cycle, star motes twinkle and drift slower, and a blue sheen line runs across; the loop
// is exact. Outro (reveal, on stop()): the curtain slides on out to the right, its trailing edge banded the same way, and
// the view opens from the left. Star sparks (gold to amber to rust) flick off the moving edges and hang behind the reveal.
// In a game the same layers sit on a camera-facing plane.
// The curtain is a flat square; its edge bands, stripes and sheen are the near arcs of huge rings (near-straight strips);
// each is born where an unseen carrier, sent from the centre of the view, dies (spec/src/bands.ts `carry`).
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';
import { carry, type Vec3 } from '../../../spec/src/bands';

/** Night curtain (the neutral element's own accent hue): deep indigo body, stripes, sheen. */
const C = { body: '#141a3d', stripe: '#232d66', sheenBand: '#3b4c9c', sheenLine: '#a9bcff', mote: '#6f86d6' } as const;
/** Warm leading edge and sparks: rust outline, amber band, pale gold line. */
const W = { ol: '#7a2f0c', band: '#f29a2e', line: '#ffe9a8', spark: '#fff4cf' } as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const flat = (c: string, a = 1): Gradient => bandsAt([[0, c, a]]);

const INTRO = 0.45;
const LOOP_END = 0.65;
const END = 1.27;
const P = LOOP_END - INTRO;

/** Carrier flight: one simulation step (a carrier fires its band where it stands then). */
const CARRY = 0.03;
const FLY = 1 / 60;

/** Slant of the curtain edge (degrees about the view axis) and the slide direction (across the edge). */
const SLANT = -14;
const U: Vec3 = [Math.cos((SLANT * Math.PI) / 180), Math.sin((SLANT * Math.PI) / 180), 0];
const along = (d: number): Vec3 => [U[0] * d, U[1] * d, 0];

/** The view at the effect plane is about 2.19 m from the centre to an edge; slanted, the corners reach 2.65 m along U. */
const SIDE = 6.4;
/** Curtain start (centre, along U) for the cover: its leading bands start just outside the left edge. */
const START = -5.75;
/** Slide speed: the cover reaches the centre at the end of the intro. */
const SPEED = -START / (INTRO - FLY);
/** The reveal is a little quicker than the cover (the view is wanted back). */
const OUT_SPEED = 1.2 * SPEED;

/** Edge bands, from the curtain edge out: offsets (m) and colour. Each is the near arc of a huge ring (radius R, its
 * centre R behind the band), so it is a near-straight strip with no full-view quad under the curtain (low overdraw). */
const EDGE = [
  { id: 'band', from: -0.02, to: 0.15, color: W.band },
  { id: 'line', from: 0.15, to: 0.25, color: W.line },
  { id: 'ol', from: 0.25, to: 0.31, color: W.ol },
] as const;
const R = 200;

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc`, so a mesh draws one flat colour edge to edge. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
type Rot = [[number, number], [number, number], [number, number]];
/** A quad faces the camera already (XY plane): slant it about the view axis. */
const QUAD_ROT: Rot = [[0, 0], [0, 0], [SLANT, SLANT]];
/** A ring lies in XZ: stand it up to face the camera, turned half a segment so the near arc is a segment's middle
 * (the 1.4 degree corners of a 256-segment ring fall near the view's edges, not across its middle). */
const HALF_SEG = 180 / 256;
const STAND: Rot = [[90, 90], [HALF_SEG, HALF_SEG], [0, 0]];
const QUAD = {
  mode: 'mesh' as const, mesh: { procedural: 'quad' as const }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const,
};
const arc = (inner: number, outer: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 256 }, texture: 'disc' as const,
  blend: 'alpha' as const, intensity: 1, cull: 'none' as const, order: 1,
});

const hidden = flat(C.body, 0);

type Phase = 'intro' | 'loop' | 'outro';
/** An unseen carrier that takes `subs` to `at` (along U) and fires them there. */
const carrier = (id: string, phase: Phase, at: number, subs: string[], loop = false): Emitter => ({
  id, phase, anchor: 'source', space: 'world', loop, maxParticles: 2, lifetime: CARRY, speed: 0,
  size: 0.05, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, velocity: carry(along(at), CARRY),
  colorOverLifetime: hidden, subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
});
const moving = (id: string, speed: number, life: number, color: string, rot: Rot, render: Emitter['render']): Emitter => ({
  id, sub: true, anchor: 'source', space: 'world', loop: false, maxParticles: 2, lifetime: life, speed: 0, size: 1,
  rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, velocity: along(speed),
  rotation3d: rot, textureSheet: FLAT, colorOverLifetime: flat(color), render,
});

/** A sliding curtain with its banded edge: `centre` of the curtain (along U); `lead` +1 = bands ahead (cover),
 * -1 = bands behind (reveal). */
function curtain(tag: string, phase: Phase, centre: number, lead: 1 | -1, life: number, speed: number): Emitter[] {
  const edge = centre + (lead * SIDE) / 2;
  const bands = EDGE.map((b) =>
    moving(`${tag}_${b.id}`, speed, life, b.color, STAND, arc(R + b.from, R + b.to)));
  const sheet: Emitter = { ...moving(`${tag}_curtain`, speed, life, C.body, QUAD_ROT, { ...QUAD, order: 0 }), size: SIDE };
  return [
    carrier(`${tag}_curtain_carrier`, phase, centre, [sheet.id]),
    carrier(`${tag}_bands_carrier`, phase, edge - lead * R, bands.map((b) => b.id)),
    sheet,
    ...bands,
  ];
}

/** Cover: the curtain slides in; it lives a few steps past the stop (out of view by then) so the hold takes over clean. */
const COVER_LIFE = INTRO - FLY / 2;
/** Reveal: the curtain slides on out to the right, past the far corner. */
const REVEAL_LIFE = (SIDE / 2 + 2.9 + 0.35) / OUT_SPEED;

/** Sheen across the held curtain: arcs of the same kind, run left to right once a cycle. */
const SHEEN_FROM = -3.4;
const SHEEN_SPEED = (2 * -SHEEN_FROM) / P;
const SHEEN = [
  { id: 'sheen_band', from: -0.16, to: 0.16, color: C.sheenBand },
  { id: 'sheen_line', from: -0.05, to: 0.05, color: C.sheenLine },
] as const;

/** Across the edge (perpendicular to U). */
const V: Vec3 = [-U[1], U[0], 0];
/** Spots along the edge line where sparks flick off (m from the middle of the view, across U). */
const SPOTS = [-1.7, -0.4, 0.9, 2.0] as const;
/**
 * Clean four-point star sparks off a moving edge: at each phase time in `times`, a carrier per spot lands on the edge
 * (`edgeAt(t)` along U, one carrier flight later) and fires a few stars that drift on (`dir` +1) or hang back (-1).
 */
function sparks(tag: string, phase: Phase, times: number[], edgeAt: (t: number) => number, dir: 1 | -1): Emitter[] {
  return times.flatMap((t, i) => SPOTS.map((v, j): Emitter[] => {
    const k = (i + j) % 2;
    const at = edgeAt(t);
    const id = `${tag}_spark${i}_${j}`;
    const sub: Emitter = {
      id, sub: true, anchor: 'source', space: 'world', loop: false, maxParticles: 3, lifetime: [0.26, 0.36],
      speed: [0.3, 0.7], size: [0.12, 0.2], rate: 0, bursts: [{ time: 0, count: 2 + k }], shape: { type: 'sphere', radius: 0.2 },
      velocity: along(dir * 1.2), rotation: [-15, 15],
      colorOverLifetime: bandsAt([[0, W.spark, 1], [0.2, W.band, 1], [0.55, W.ol, 1], [0.85, W.ol, 0.5]]),
      sizeOverLifetime: [[0, 0.3], [0.15, 1.25], [0.35, 1], [1, 0.2]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
    };
    const c = carrier(`${id}_carrier`, phase, 0, [id]);
    c.velocity = carry([U[0] * at + V[0] * v, U[1] * at + V[1] * v, 0], CARRY);
    c.bursts = [{ time: t, count: 1 }];
    return [c, sub];
  }).flat());
}

/**
 * Stripes in the curtain (its internal pattern): near-straight arcs parallel to the edge, `STRIPE_GAP` apart. They ride
 * the curtain in and out and, while it holds, drift one gap a cycle, so each cycle ends where the next begins (an exact
 * loop). Every stripe of a phase is one shared sub-emitter fired by a carrier per stripe.
 */
const STRIPE_GAP = 0.85;
const STRIPE_W = 0.14;
const STRIPES = Array.from({ length: 8 }, (_, i) => -3.4 + i * STRIPE_GAP);
function stripes(tag: string, phase: Phase, at: readonly number[], speed: number, life: number): Emitter[] {
  const sub = { ...moving(`${tag}_stripe`, speed, life, C.stripe, STAND, { ...arc(R - STRIPE_W, R + STRIPE_W), order: 1 }), maxParticles: at.length + 1 };
  return [...at.map((x, i) => carrier(`${tag}_stripe_carrier${i}`, phase, x + R, [sub.id], phase === 'loop')), sub];
}

const emitters: Emitter[] = [
  // ---- Intro: cover.
  ...curtain('in', 'intro', START, 1, COVER_LIFE, SPEED),
  // Sparks flick off the leading edge as it sweeps across.
  ...stripes('in', 'intro', STRIPES.map((x) => START + x), SPEED, INTRO - FLY),
  ...sparks('in', 'intro', [0.12, 0.26], (t) => START + SIDE / 2 + 0.28 + SPEED * t, 1),
  {
    // ---- Loop: hold. One square a cycle, a little longer than the cycle: stop() lets it go within the outro's first
    // steps, after the reveal curtain is in place.
    id: 'hold', phase: 'loop', anchor: 'source', space: 'local', loop: true, maxParticles: 3, lifetime: P + 0.045, speed: 0, bursts: [{ time: CARRY, count: 1 }],
    size: SIDE, rate: 0, shape: { type: 'point' }, rotation3d: QUAD_ROT, textureSheet: FLAT,
    colorOverLifetime: flat(C.body), render: { ...QUAD, order: 0 },
  },
  ...stripes('hold', 'loop', STRIPES, STRIPE_GAP / P, P),
  {
    // Star motes on the held curtain: a slower second layer that drifts along with the stripes and twinkles.
    id: 'motes', phase: 'loop', anchor: 'source', space: 'world', loop: true, maxParticles: 24, lifetime: [0.24, 0.34],
    speed: 0, size: [0.12, 0.2], rate: 60, bursts: [], shape: { type: 'sphere', radius: 3 }, velocity: along(0.7), rotation: [-15, 15],
    colorOverLifetime: bandsAt([[0, C.sheenLine, 1], [0.35, C.mote, 1], [0.7, C.sheenBand, 1], [0.85, C.sheenBand, 0.5]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1.2], [0.4, 1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 2 },
  },
  { ...carrier('sheen_carrier', 'loop', SHEEN_FROM + R, SHEEN.map((b) => b.id), true) },
  ...SHEEN.map((b, i) => moving(b.id, SHEEN_SPEED, P - 0.02, b.color, STAND, { ...arc(R + b.from, R + b.to), order: 3 + i })),
  // ---- Outro: reveal.
  ...curtain('out', 'outro', 0, -1, REVEAL_LIFE, OUT_SPEED),
  // Sparks left behind the trailing edge: they hang, twinkle and go (the residue).
  ...stripes('out', 'outro', STRIPES.slice(0, 7).map((x) => x + STRIPE_GAP), OUT_SPEED, REVEAL_LIFE),
  ...sparks('out', 'outro', [0.1, 0.22], (t) => -SIDE / 2 - 0.28 + OUT_SPEED * t, -1),
];

export default defineEffect({
  id: 'screen/transition',
  style: 'toon',
  taxonomy: { role: 'screen', attach: ['screen'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  emitters,
});
