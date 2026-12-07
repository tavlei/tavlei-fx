// environment_loop/force_field, toon (lightning; idle tier): an energy barrier filling a doorway, seen from the side
// rig. A dark doorframe (two posts and a lintel, each a dark outline band under a slate body) holds a flat field: a
// muted indigo fill, a lighter fresnel band down each side and a bright edge line along each post (the edge glow).
// Emitter caps sit on the two top corners (outline, body and a near-white core, the brightest value), and they pulse.
// The ripple: bright dashes with a dark shell run across the field from post to post on four lanes at fixed times,
// thinning out as they reach the far post; crackle stars pop on the edges and caps. Intro: the frame pops in, the field
// switches on a beat later. Outro: the field collapses sideways to a line and the frame thins away. Low saturation (idle).
// Every static layer is one particle per loop period, placed by an unseen carrier (spec/src/bands.ts `carry`); bands are
// stretched flat discs (`capsule`). Loop bursts end before the period does, so the loop has no seam. Numbers are art,
// tuned by eye on the factory renders; none is a target.
import { capsule, carry, type Vec3 } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml lightning ramp, dark to light. */
const LIGHTNING: Palette = ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'];

/** Idle tier = lower saturation: mixes a colour `k` of the way toward its own grey (luma). */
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

const INTRO = 0.3;
/** Loop period (s) = loop phase length: every loop burst repeats once per period. */
const P = 1.4;
const LOOP_END = INTRO + P;
const OUTRO = 0.6;
const END = LOOP_END + OUTRO;
const CL = 0.04; // carrier life (two steps)
const HIDDEN = flat('#ffffff', 0);

// Layout, relative to the source (rig point, 1 m above the ground): ground at y = -1.
const GROUND = -1;
const TOP = 1.15; // lintel line
const FIELD_TOP = 1.08;
const POST_X = 0.8;
const EDGE_X = 0.65;
const BAND_X = 0.55;

/** Flat mesh texture: an inner cell of a 4 x 4 sheet over `disc` lies fully inside the disc, so a band is one flat
 * colour edge to edge (a stretched disc becomes a rectangle). */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const DRIFT = 0.04;

type Piece = {
  id: string;
  head: Vec3;
  colour: (c: Colours) => Gradient;
  em: (stage: Stage) => Partial<Emitter> & Pick<Emitter, 'size' | 'render'>;
};
type Stage = 'in' | 'loop' | 'out';

/** A flush-ended band from `a` to `b` (head at `b`), drawn flat. */
const band = (a: Vec3, b: Vec3, w: number, order: number) => {
  const c = capsule(a, b, w, { reach: 0, drift: DRIFT });
  return {
    size: w, velocity: c.velocity, textureSheet: FLAT,
    render: { mode: 'stretched' as const, stretch: c.stretch, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order },
  };
};
const cap = (size: number, order: number) => ({
  size, render: { mode: 'billboard' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order },
});

const colours = (p: Palette) => ({
  ink: p[0],
  slate: mute(p[1], 0.62),
  fill: mute(p[1], 0.35),
  band: mute(p[2], 0.35),
  edge: mute(p[3], 0.15),
  capBody: mute(p[2], 0.3),
  hot: p[4],
  shell: mute(p[1], 0.2),
  dash: mute(p[3], 0.1),
});
type Colours = ReturnType<typeof colours>;

const L = (x: number, y: number): Vec3 => [x, y, 0];
/** Static pieces of the barrier: the head point of each is where its carrier fires. */
const PIECES: Piece[] = [];
for (const s of [-1, 1] as const) {
  const side = s < 0 ? 'l' : 'r';
  PIECES.push(
    { id: `post_ol_${side}`, head: L(s * POST_X, TOP), colour: (c) => flat(c.ink), em: () => band(L(s * POST_X, GROUND), L(s * POST_X, TOP), 0.27, 1) },
    { id: `post_${side}`, head: L(s * POST_X, TOP), colour: (c) => flat(c.slate), em: () => band(L(s * POST_X, GROUND), L(s * POST_X, TOP), 0.16, 2) },
    { id: `band_${side}`, head: L(s * BAND_X, FIELD_TOP), colour: (c) => flat(c.band, 0.5), em: () => band(L(s * BAND_X, GROUND), L(s * BAND_X, FIELD_TOP), 0.22, -2) },
    { id: `edge_${side}`, head: L(s * EDGE_X, FIELD_TOP), colour: (c) => flat(c.edge), em: () => band(L(s * EDGE_X, GROUND), L(s * EDGE_X, FIELD_TOP), 0.07, -1) },
    { id: `cap_ol_${side}`, head: L(s * POST_X, TOP), colour: (c) => flat(c.ink), em: () => cap(0.4, 3) },
    { id: `cap_${side}`, head: L(s * POST_X, TOP), colour: (c) => flat(c.capBody), em: () => cap(0.29, 4) },
    { id: `cap_core_${side}`, head: L(s * POST_X, TOP), colour: (c) => flat(c.hot), em: () => cap(0.15, 5) },
  );
}
PIECES.push(
  { id: 'fill', head: L(0, FIELD_TOP), colour: (c) => flat(c.fill, 0.32), em: () => band(L(0, GROUND), L(0, FIELD_TOP), 1.36, -3) },
  // The lintel shares the right post's head point; drawn under the caps.
  { id: 'lintel_ol', head: L(POST_X, TOP), colour: (c) => flat(c.ink), em: () => band(L(-POST_X, TOP), L(POST_X, TOP), 0.24, 1) },
  { id: 'lintel', head: L(POST_X, TOP), colour: (c) => flat(c.slate), em: () => band(L(-POST_X, TOP), L(POST_X, TOP), 0.13, 2) },
);
const FIELD_IDS = new Set(['fill', 'band_l', 'band_r', 'edge_l', 'edge_r']);
const isCore = (id: string) => id.startsWith('cap_core');

/** Cap cores pulse: uneven beats, equal ends (seamless). */
const PULSE: Curve = [[0, 1], [0.18, 1.25], [0.3, 0.9], [0.52, 1.2], [0.64, 0.95], [0.8, 1.3], [0.9, 1], [1, 1]];

const stageOf = (stage: Stage, id: string) => {
  const field = FIELD_IDS.has(id);
  if (stage === 'in') {
    // The frame pops in at once; the field switches on a beat later (squash-in from thin).
    const delay = field ? 0.12 : 0;
    return {
      phase: 'intro' as const, delay, life: INTRO - delay,
      curve: (field ? [[0, 0.15], [0.4, 1], [1, 1]] : [[0, 0.3], [0.25, 1.15], [0.45, 0.95], [0.65, 1], [1, 1]]) as Curve,
    };
  }
  if (stage === 'loop') return { phase: 'loop' as const, delay: 0, life: P, curve: (isCore(id) ? PULSE : [[0, 1], [1, 1]]) as Curve };
  // Outro: the field collapses sideways to a line first, the frame thins away at the end.
  return {
    phase: 'outro' as const, delay: 0, life: OUTRO,
    curve: (field ? [[0, 1], [0.1, 1], [0.45, 0.05], [0.55, 0], [1, 0]] : [[0, 1], [0.55, 1], [0.65, 1.06], [1, 0]]) as Curve,
  };
};

const sid = (id: string, stage: Stage) => (stage === 'loop' ? id : `${id}_${stage}`);

/** Unseen carriers: one per distinct head point and stage, firing every piece that starts there. */
function structure(stage: Stage): Emitter[] {
  const out: Emitter[] = [];
  const heads = new Map<string, { head: Vec3; delay: number; ids: string[] }>();
  for (const pc of PIECES) {
    const st = stageOf(stage, pc.id);
    const key = `${pc.head.join(',')}@${st.delay}`;
    const h = heads.get(key) ?? { head: pc.head, delay: st.delay, ids: [] };
    h.ids.push(sid(pc.id, stage));
    heads.set(key, h);
    out.push({
      id: sid(pc.id, stage), sub: true, anchor: 'source', loop: false, maxParticles: 2, lifetime: st.life, speed: 0, rate: 0,
      bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
      sizeOverLifetime: st.curve, ...pc.em(stage),
    } as Emitter);
  }
  const phase = stageOf(stage, 'post_l').phase;
  let k = 0;
  for (const h of heads.values()) {
    out.unshift({
      id: `carrier_${stage}_${k++}`, phase, anchor: 'source', loop: stage === 'loop', maxParticles: 1, lifetime: CL, speed: 0,
      size: 0.01, rate: 0, bursts: [{ time: h.delay, count: 1 }], shape: { type: 'point' }, space: 'local',
      velocity: carry(h.head, CL), colorOverLifetime: [],
      subEmitters: h.ids.map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    });
  }
  return out;
}

// ---- Ripple: dashes run across the field from the left post to the right one, at fixed lanes and times (all born
// and gone inside one period, so the loop has no seam).
const DASH_SPEED = 1.8;
const DASH_LIFE = 0.66;
const LANES: [y: number, times: number[]][] = [
  [-0.55, [0.02, 0.6]],
  [-0.05, [0.22]],
  [0.45, [0.4, 0.05]],
  [0.82, [0.66]],
];
const DASH_X = -0.52;
const dashCurve: Curve = [[0, 0.3], [0.08, 1.2], [0.16, 1], [0.78, 1], [1, 0]];
const dashes: Emitter[] = [
  ...LANES.map(([y, times], i): Emitter => ({
    id: `dash_carrier_${i}`, phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: CL, speed: 0, size: 0.01,
    rate: 0, bursts: times.map((time) => ({ time, count: 1 })), shape: { type: 'point' }, space: 'local',
    velocity: carry([DASH_X, y, 0], CL), colorOverLifetime: [],
    subEmitters: [{ trigger: 'death', emitter: 'dash_shell' }, { trigger: 'death', emitter: 'dash' }],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  })),
  {
    id: 'dash_shell', sub: true, anchor: 'source', loop: false, maxParticles: 8, lifetime: DASH_LIFE, speed: 0, size: 0.1, rate: 0,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [DASH_SPEED, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: dashCurve,
    render: { mode: 'stretched', stretch: 0.36 / DASH_SPEED, texture: 'disc', blend: 'alpha', intensity: 1, order: -1 },
  },
  {
    id: 'dash', sub: true, anchor: 'source', loop: false, maxParticles: 8, lifetime: DASH_LIFE, speed: 0, size: 0.055, rate: 0,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: [DASH_SPEED, 0, 0], colorOverLifetime: [],
    sizeOverLifetime: dashCurve,
    render: { mode: 'stretched', stretch: 0.32 / DASH_SPEED, texture: 'disc', blend: 'alpha', intensity: 1, order: -1 },
  },
];

// ---- Crackle: stars pop on the edges and the caps at fixed times (dark backing star under a light one).
const CRACKLE: [x: number, y: number, phase: 'intro' | 'loop', time: number][] = [
  [-POST_X, TOP, 'intro', 0.1],
  [POST_X, TOP, 'intro', 0.16],
  [-EDGE_X, 0.25, 'loop', 0.12],
  [EDGE_X, -0.45, 'loop', 0.48],
  [-POST_X, TOP + 0.05, 'loop', 0.85],
  [EDGE_X, 0.62, 'loop', 1.08],
];
const crackle: Emitter[] = [
  ...CRACKLE.map(([x, y, phase, time], i): Emitter => ({
    id: `crackle_carrier_${i}`, phase, anchor: 'source', loop: phase === 'loop', maxParticles: 1, lifetime: CL, speed: 0, size: 0.01,
    rate: 0, bursts: [{ time, count: 1 }], shape: { type: 'point' }, space: 'local', velocity: carry([x, y, 0], CL),
    colorOverLifetime: [],
    subEmitters: [{ trigger: 'death', emitter: 'crackle_back' }, { trigger: 'death', emitter: 'crackle' }],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  })),
  {
    id: 'crackle_back', sub: true, anchor: 'source', loop: false, maxParticles: 4, lifetime: 0.2, speed: 0, size: 0.42, rate: 0,
    rotation: [0, 90], bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.2, 1.15], [0.45, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 6 },
  },
  {
    id: 'crackle', sub: true, anchor: 'source', loop: false, maxParticles: 4, lifetime: 0.2, speed: 0, size: 0.3, rate: 0,
    rotation: [0, 90], bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.4], [0.2, 1.15], [0.45, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 7 },
  },
];

// ---- Glow: the only soft layer, low alpha, over the whole doorway (one particle per period: seamless).
const glow: Emitter[] = [
  {
    id: 'glow', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: P, speed: 0, size: 2.6, rate: 0,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.5, 1.04], [1, 1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  },
  {
    id: 'glow_in', phase: 'intro', anchor: 'source', loop: false, maxParticles: 1, lifetime: INTRO - 0.12, speed: 0, size: 2.6,
    rate: 0, bursts: [{ time: 0.12, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.6], [0.4, 1.05], [1, 1]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  },
  {
    id: 'glow_out', phase: 'outro', anchor: 'source', loop: false, maxParticles: 1, lifetime: OUTRO * 0.5, speed: 0, size: 2.6,
    rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.2]],
    render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1 },
  },
];

const look = (p: Palette): Record<string, Gradient> => {
  const c = colours(p);
  const g: Record<string, Gradient> = {};
  for (const pc of PIECES) {
    for (const stage of ['in', 'loop', 'out'] as const) g[sid(pc.id, stage)] = pc.colour(c);
  }
  // The field switches on white-hot at the edges, then settles.
  g.edge_l_in = bandsAt([[0, c.hot, 1], [0.5, c.edge, 1]]);
  g.edge_r_in = g.edge_l_in;
  g.fill_in = bandsAt([[0, c.band, 0.45], [0.4, c.fill, 0.32]]);
  g.edge_l_out = bandsAt([[0, c.hot, 1], [0.2, c.edge, 1]]);
  g.edge_r_out = g.edge_l_out;
  g.cap_core_l_out = bandsAt([[0, c.hot, 1], [0.5, c.band, 1]]);
  g.cap_core_r_out = g.cap_core_l_out;
  g.dash_shell = flat(c.shell);
  g.dash = bandsAt([[0, c.hot, 1], [0.2, c.dash, 1]]);
  g.crackle_back = flat(c.ink, 0.9);
  g.crackle = bandsAt([[0, c.hot, 1], [0.5, c.edge, 1]]);
  g.glow = flat(p[2], 0.035);
  g.glow_in = flat(p[2], 0.035);
  g.glow_out = flat(p[2], 0.03);
  return g;
};
const BASE = look(LIGHTNING);

const emitters: Emitter[] = [...glow, ...structure('in'), ...structure('loop'), ...structure('out'), ...dashes, ...crackle];
const colourOf = (id: string) => BASE[id] ?? HIDDEN;

export default defineEffect({
  id: 'environment_loop/force_field',
  style: 'toon',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: { lightning: { gradients: Object.fromEntries(emitters.map((e) => [e.id, colourOf(e.id)])) } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: colourOf(e.id) })),
  lights: [
    {
      id: 'field_light', anchor: 'source', phase: 'loop', color: 'element', range: 3,
      intensity: [[0, 0.9], [0.18, 1.1], [0.3, 0.8], [0.52, 1.05], [0.64, 0.85], [0.8, 1.15], [0.9, 0.9], [1, 0.9]],
    },
  ],
});
