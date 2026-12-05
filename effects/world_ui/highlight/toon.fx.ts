// world_ui/highlight, toon (holy, neutral; idle): a calm marker round an object the player can use. A broken reticle of
// four tapered arcs (dark outline, mid body, thin near-white core band) round a thin inner ring; a thin
// ripple grows out of the inner ring once a second (the inner ring kicks on the beat) and small light ticks rise off them. Intro: the pieces pop
// in one after another with an overshoot; loop: the reticle breathes (one particle per layer per loop period, the
// ripple and ticks run whole counts per period, so the seam does not show); outro: the pieces shrink away. Idle tier:
// small, muted, soft. Rendered from the elevated rig view (lying flat). Numbers are art, tuned by eye; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const HOLY: Palette = ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'];
/** Neutral: a faint cool slate take on the neutral ramp (#26262b .. #fafafc), so it is not colourless. */
const NEUTRAL: Palette = ['#222a36', '#5f6b7d', '#a6b0c0', '#c4ccd8', '#f2f6fb'];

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

/** Value bands per element: thick dark outline, shade, mid body (the dominant mass), near-white core line only. */
const bandsOf = (p: Palette) =>
  p === NEUTRAL
    ? { ink: p[0], shade: p[1], body: p[2], core: p[4] }
    : { ink: p[1], shade: mute(p[1], 0.1), body: mute(p[2], 0.2), core: p[4] };
type Bands = ReturnType<typeof bandsOf>;

const INTRO = 0.4;
const LOOP_END = 2.4;
const END = 3.0;
/** Loop period (s). */
const PERIOD = LOOP_END - INTRO;

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies fully inside the disc (one flat colour). */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const arc = (radius: number, width: number, deg: number, turn: number) => ({
  textureSheet: FLAT, rotation3d: [0, turn, 0] as [number, number, number],
  render: { mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc: deg, segments: 24 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
});

const one = { anchor: 'source', speed: 0, rate: 0, shape: { type: 'point' }, space: 'local', maxParticles: 2, size: 1 } as const;
/** Breath: two slow swells per loop period. */
const BREATH: Curve = [[0, 1], [0.25, 1.035], [0.5, 1], [0.75, 1.035], [1, 1]];

/** Beat: the inner ring kicks out a little each time a ripple leaves it (twice per loop period, once a second). */
const BEAT: Curve = [[0, 1.07], [0.06, 0.97], [0.12, 1], [0.5, 1.07], [0.56, 0.97], [0.62, 1], [1, 1.07]];

type Piece = { id: string; colour: (b: Bands) => Gradient; em: Partial<Emitter> & Pick<Emitter, 'render'>; delay: number; out: number; hold?: Curve };
/** One layer as three emitters: pops in with an overshoot, one particle per loop period, shrinks away. */
function piece(d: Piece, b: Bands): Emitter[] {
  const colorOverLifetime = d.colour(b);
  return [
    {
      ...one, ...d.em, id: `${d.id}_in`, phase: 'intro', loop: false, lifetime: INTRO - d.delay, bursts: [{ time: d.delay, count: 1 }],
      colorOverLifetime, sizeOverLifetime: [[0, 0.3], [0.45, 1.14], [0.7, 0.96], [1, 1]],
    } as Emitter,
    { ...one, ...d.em, id: d.id, phase: 'loop', loop: true, lifetime: PERIOD, bursts: [{ time: 0, count: 1 }], colorOverLifetime, sizeOverLifetime: d.hold ?? BREATH } as Emitter,
    {
      ...one, ...d.em, id: `${d.id}_out`, phase: 'outro', loop: false, lifetime: d.out, bursts: [{ time: 0, count: 1 }],
      colorOverLifetime, sizeOverLifetime: [[0, 1], [0.3, 1.08], [1, 0]],
    } as Emitter,
  ];
}

const flat = (pick: (b: Bands) => string, a = 1) => (b: Bands) => bandsAt([[0, pick(b), a]]);
const TURNS = [45, 135, 225, 315];
/** Arc bands, back to front: each band narrower and shorter, so the outline wraps the tips too. */
const ARC_BANDS: [id: string, radius: number, width: number, deg: number, pick: (b: Bands) => string][] = [
  ['ink', 0.94, 0.27, 60, (b) => b.ink],
  ['body', 0.91, 0.2, 53, (b) => b.body],
  ['core', 0.875, 0.045, 34, (b) => b.core],
];
const mring = (inner: number, outer: number) => ({
  textureSheet: FLAT,
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
});
/** A flat hard ring (ring_hard: radii 0.72..0.9 of the half size): all rings share one texture batch. */
const hring = (size: number) => ({ size, render: { mode: 'horizontal' as const, texture: 'ring_hard' as const, blend: 'alpha' as const, intensity: 1 } });
const pieces: Piece[] = [
  // Thin inner ring: outline outside and inside, shade band.
  { id: 'inner_ink', delay: 0.04, out: 0.35, hold: BEAT, colour: flat((b) => b.ink), em: hring(1.22) },
  { id: 'inner_rim', delay: 0.04, out: 0.35, hold: BEAT, colour: flat((b) => b.ink), em: hring(1.0) },
  { id: 'inner', delay: 0.04, out: 0.35, hold: BEAT, colour: flat((b) => b.body), em: hring(1.12) },
  // The reticle arcs.
  ...ARC_BANDS.flatMap(([band, radius, width, deg, pick], li) =>
    TURNS.map((turn, i) => ({
      id: `arc${i}_${band}`, delay: 0.1 + li * 0.015, out: 0.45 + i * 0.03, colour: flat(pick), em: arc(radius, width, deg, turn),
    })),
  ),
];

function build(p: Palette): Emitter[] {
  const b = bandsOf(p);
  return [
    ...pieces.flatMap((d) => piece(d, b)),
    // Ripple: once a second a ring grows out of the inner ring past the arcs and fades away in hard alpha steps
    // (outline under it, so it reads on light ground). Bursts on the inner ring's beat.
    ...([['ripple_ink', 0.44, 0.495, (c: Bands) => c.ink, 0.75], ['ripple', 0.448, 0.487, (c: Bands) => c.shade, 1]] as const).map(
      ([id, inner, outer, pick, a]) => ({
        ...one, ...mring(inner, outer), id, phase: 'loop', loop: true, lifetime: 0.95, rate: 0, maxParticles: 3,
        bursts: [{ time: 0, count: 1 }, { time: 1, count: 1 }],
        colorOverLifetime: bandsAt([[0, pick(b), a], [0.4, pick(b), a * 0.65], [0.7, pick(b), a * 0.35], [0.9, pick(b), 0]]),
        sizeOverLifetime: [[0, 1], [0.35, 1.7], [1, 2.15]],
      }) as Emitter,
    ),
    {
      // Small light ticks rise off the reticle and pop away (steady stream; 4 per second).
      id: 'ticks', phase: 'loop', anchor: 'source', loop: true, maxParticles: 8,
      lifetime: [0.7, 0.9], speed: 0, size: [0.15, 0.18], rate: 4, bursts: [],
      shape: { type: 'circle', radius: 0.9 }, space: 'local', velocity: [0, 0.6, 0],
      colorOverLifetime: bandsAt([[0, b.body, 1], [0.45, b.shade, 1], [0.75, b.shade, 0.7]]),
      sizeOverLifetime: [[0, 0], [0.15, 1], [0.7, 0.8], [1, 0]],
      render: { mode: 'stretched', stretch: 0.18, texture: 'streak', blend: 'alpha', intensity: 1 },
    },
  ];
}

const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'world_ui/highlight',
  style: 'toon',
  taxonomy: { role: 'world_ui', attach: ['unit', 'point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: { holy: { gradients: grads(HOLY) }, neutral: { gradients: grads(NEUTRAL) } },
  emitters: build(HOLY),
  rigView: 'elevated',
});
