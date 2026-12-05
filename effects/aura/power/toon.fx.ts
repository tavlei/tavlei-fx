// aura/power, toon: a powered-up unit (defensive intensity). An upright oval shell (a flat ring turned away from the
// camera, dark outline band under a bright band) holds around the unit while thin flat energy spikes shoot up from a
// disc around the body and pop away, fast speed lines streak upward, tiny six-ray crackles pop on and off and the shell
// throws a thin copy outward twice per loop, over a low glow. It bursts on with a ring of tall spikes (intro), holds
// with one shell particle per loop period, pulses on the period and steady random streams (the loop is seamless) and
// drains in the outro with a crackle burst as the shell shrinks away. One look, recoloured per element; dark inverts
// the value order. Defensive tier: muted bands, thin spikes, the body shows through. Numbers are art; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
  holy: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'],
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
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

const INTRO = 0.4;
const LOOP_END = 2.4;
const END = 3.0;
/** Loop period (s): every loop layer repeats exactly once per period (or a whole number of times), and the random
 * streams are steady, so frames one period apart match. */
const P = LOOP_END - INTRO;

/** Element colours. Dark: inverted glow (dark bodies, a light outline and rim). Defensive tier: muted mid bands. */
const colours = (p: Palette, invert: boolean) => ({
  ink: invert ? mute(p[3], 0.2) : p[0],
  shade: invert ? p[0] : mute(p[1], 0.3),
  band: invert ? p[1] : mute(p[2], 0.3),
  hi: invert ? mute(p[2], 0.15) : mute(p[3], 0.2),
  core: invert ? p[3] : p[4],
  glow: p[2],
});
type Colours = ReturnType<typeof colours>;

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies fully inside the disc, so a mesh draws one flat
 * colour edge to edge (its own uvs would draw the disc's round edge over it). */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };

type PieceDef = {
  id: string;
  colour: (c: Colours) => Gradient;
  em: Partial<Emitter> & Pick<Emitter, 'render' | 'size'>;
  /** intro start (s): layers pop in one after another */
  delay: number;
  /** outro: how long the layer takes to shrink away (s); layers leave at different times */
  out: number;
};
const one = { anchor: 'source', speed: 0, rate: 0, shape: { type: 'point' }, space: 'local', maxParticles: 2, colorOverLifetime: [] } as const;
/** Breath: two slow swells per loop period. */
const BREATH: Curve = [[0, 1], [0.25, 1.04], [0.5, 1], [0.75, 1.04], [1, 1]];

/** One layer as three emitters: pops in with an overshoot (intro), one particle per loop period (loop), shrinks away
 * after a small swell (outro). */
function piece(d: PieceDef): Emitter[] {
  return [
    {
      ...one, ...d.em, id: `${d.id}_in`, phase: 'intro', loop: false, lifetime: INTRO - d.delay, bursts: [{ time: d.delay, count: 1 }],
      sizeOverLifetime: [[0, 0.2], [0.45, 1.15], [0.7, 0.95], [0.85, 1.02], [1, 1]],
    } as Emitter,
    { ...one, ...d.em, id: d.id, phase: 'loop', loop: true, lifetime: P, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: BREATH } as Emitter,
    {
      ...one, ...d.em, id: `${d.id}_out`, phase: 'outro', loop: false, lifetime: d.out, bursts: [{ time: 0, count: 1 }],
      sizeOverLifetime: [[0, 1], [0.3, 1.1], [1, 0]],
    } as Emitter,
  ];
}
const pieceLooks = (pieces: PieceDef[], c: Colours): Record<string, Gradient> =>
  Object.fromEntries(pieces.flatMap((d) => [`${d.id}_in`, d.id, `${d.id}_out`].map((id) => [id, d.colour(c)])));

const sprite = (texture: 'star' | 'soft_circle' | 'flash' | 'spark', blend: 'alpha' | 'additive' = 'alpha') =>
  ({ render: { mode: 'billboard' as const, texture, blend, intensity: 1 } });

/** The aura shell: an upright ring (the ring mesh stood up and turned 50 degrees away from the camera), which the
 * camera sees as a tall oval around the body; flat by FLAT. */
const shell = (inner: number, outer: number) => ({
  textureSheet: FLAT, rotation3d: [90, 0, 50] as [number, number, number],
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
});

// Steady layers: a low glow, the oval shell as a dark outline band under a bright band.
const PIECES: PieceDef[] = [
  { id: 'glow', colour: (c) => flat(c.glow, 0.1), delay: 0.04, out: 0.36, em: { size: 2.4, ...sprite('soft_circle', 'additive') } },
  // Fill: a translucent shade oval inside the shell, so the aura keeps a solid face on a light background.
  { id: 'fill', colour: (c) => flat(c.shade, 0.3), delay: 0, out: 0.3, em: { size: 1, ...shell(0, 0.88) } },
  { id: 'shell_ink', colour: (c) => flat(c.ink), delay: 0, out: 0.3, em: { size: 1, ...shell(0.86, 1.04) } },
  { id: 'shell', colour: (c) => flat(c.band), delay: 0, out: 0.3, em: { size: 1, ...shell(0.89, 1.0) } },
];

/** Energy spikes: thin flat cones (triangles from the side, flat by FLAT) that shoot up from a disc around the body,
 * pop past full size and shrink away fast: a spiky, flickering power silhouette. */
const spikes = (id: string, o: { radius: number; size: [number, number]; life: [number, number]; rate: number; lift: number; max: number; width: number }): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: o.max, lifetime: o.life, speed: 0, size: o.size, rate: o.rate,
  bursts: [], shape: { type: 'sphere', radius: o.radius }, space: 'world', velocity: [0, o.lift, 0],
  rotation3d: [[-8, 8], [0, 0], [-8, 8]], colorOverLifetime: [], textureSheet: FLAT,
  sizeOverLifetime: [[0, 0.2], [0.15, 1.15], [0.35, 1], [1, 0]],
  render: { mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: o.width, radiusTop: 0, height: 1, segments: 8 }, texture: 'disc', blend: 'alpha', intensity: 1 },
});

/** Intro copy of a loop stream: stepped bursts late in the intro, so spikes already run when the loop starts. */
const warm = (e: Emitter, times: number[], count: number): Emitter =>
  ({ ...e, id: `${e.id}_warm`, phase: 'intro', loop: false, rate: 0, bursts: times.map((time) => ({ time, count })) });
// Spawned in a sphere around the body (not a disc at its middle), so spikes surge over the whole shell.
const SPIKES = spikes('spikes', { radius: 0.95, size: [0.6, 0.9], life: [0.22, 0.3], rate: 44, lift: 2.0, max: 16, width: 0.12 });
const SPIKES_HOT = spikes('spikes_hot', { radius: 0.75, size: [0.4, 0.6], life: [0.18, 0.24], rate: 30, lift: 1.6, max: 10, width: 0.09 });

const extras: Emitter[] = [
  SPIKES, SPIKES_HOT,
  warm(SPIKES, [0.22, 0.28, 0.34], 4), warm(SPIKES_HOT, [0.26, 0.32, 0.38], 3),
  {
    // Speed lines: thin bright streaks shoot up around the shell.
    id: 'streaks', phase: 'loop', anchor: 'source', loop: true, maxParticles: 10, lifetime: [0.2, 0.26], speed: 0, size: [0.08, 0.1],
    rate: 26, bursts: [], shape: { type: 'sphere', radius: 0.85 }, space: 'world', velocity: [0, 5, 0], colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.6]], render: { mode: 'stretched', stretch: 0.08, texture: 'spark', blend: 'alpha', intensity: 1 },
  },
  {
    // Crackle: tiny six-ray flashes pop on and off around the body.
    id: 'crackle', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6, lifetime: 0.1, speed: 0, size: [0.22, 0.3], rate: 14,
    bursts: [], rotation: [0, 60], shape: { type: 'sphere', radius: 0.7 }, space: 'world', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1.2], [0.5, 1], [1, 0.4]], ...sprite('flash'),
  },
  {
    // Pulse: the shell throws a thin copy outward twice per loop period.
    id: 'pulse', phase: 'loop', anchor: 'source', loop: true, maxParticles: 3, lifetime: 0.35, speed: 0, size: 1, rate: 0,
    bursts: [0.1, 0.1 + P / 2].map((t) => ({ time: t, count: 1 })), shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.3, 1.12], [1, 1.22]], ...shell(0.94, 1.0),
  },
  {
    // Intro: the power-up bursts out: the shell pops from a sliver, a ring of spikes shoots up.
    ...spikes('in_spikes', { radius: 0.6, size: [0.8, 1.05], life: [0.28, 0.34], rate: 0, lift: 2.6, max: 12, width: 0.12 }),
    phase: 'intro', loop: false, bursts: [{ time: 0.04, count: 9 }],
  },
  {
    // Outro: the power drains: a last flash ring out of the shell, crackle burst.
    id: 'out_crackle', phase: 'outro', anchor: 'source', loop: false, maxParticles: 8, lifetime: [0.12, 0.2], speed: 0, size: [0.26, 0.34],
    rate: 0, bursts: [{ time: 0.02, count: 4 }, { time: 0.12, count: 3 }], rotation: [0, 60], shape: { type: 'sphere', radius: 0.7 },
    space: 'world', colorOverLifetime: [], sizeOverLifetime: [[0, 1.2], [0.5, 1], [1, 0.3]], ...sprite('flash'),
  },
];

const look = (p: Palette, invert: boolean): Record<string, Gradient> => {
  const c = colours(p, invert);
  return {
    ...pieceLooks(PIECES, c),
    spikes: bandsAt([[0, c.hi, 1], [0.2, c.band, 1], [0.55, c.shade, 1]]),
    spikes_hot: bandsAt([[0, c.core, 1], [0.25, c.hi, 1], [0.6, c.band, 1]]),
    spikes_warm: bandsAt([[0, c.hi, 1], [0.2, c.band, 1], [0.55, c.shade, 1]]),
    spikes_hot_warm: bandsAt([[0, c.core, 1], [0.25, c.hi, 1], [0.6, c.band, 1]]),
    streaks: bandsAt([[0, c.core, 1], [0.5, c.hi, 1]]),
    crackle: bandsAt([[0, c.core, 1], [0.5, c.hi, 1]]),
    pulse: bandsAt([[0, c.hi, 1], [0.35, c.band, 0.8], [0.7, c.band, 0.4]]),
    in_spikes: bandsAt([[0, c.hi, 1], [0.3, c.band, 1], [0.7, c.shade, 1]]),
    out_crackle: bandsAt([[0, c.core, 1], [0.5, c.hi, 1]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k === 'dark')]));
const BASE = ELEMENTS.lightning!;
const emitters: Emitter[] = [...PIECES.flatMap(piece), ...extras];

export default defineEffect({
  id: 'aura/power',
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
  defaultElement: 'lightning',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  lights: [{ id: 'aura_light', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 0.9], [1, 0.9]], range: 3 }],
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
