// aura/flame, toon: a unit wrapped in a flame aura of its element (defensive intensity). Rebuilt after the 2026-12-06
// audit and its critic round. One flame body (a big upright teardrop, wide round base, in three nested value bands:
// outer band, mid, hot core) flickers in held cel steps at the unit, and two or three teardrop tongues at a time (the `streak` mask stood on
// its round end) lick out of its top, each stepping down in value as it rises; a flat ground ring holds the aura to the
// unit. Twice per loop the fire surges (the body swells, tall tongues shoot up). It catches with a pop and a flare
// (intro), holds seamlessly (loop) and shrinks in steps, inner bands first, into a few pale puffs and embers (outro:
// lower value, saturation and opacity than the fire). One look, recoloured per element. Defensive tier: muted bands.
// Rendered in the elevated rig view (the ring lies flat). Numbers are art, tuned by eye; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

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

const INTRO = 0.4;
const LOOP_END = 2.25;
/** Loop period (s). */
const P = LOOP_END - INTRO;
const END = 3.0;

/** Element colours, light to dark: core (near white), hi, band (saturated mid), shade (darker outer band); smoke is a
 * pale, greyed tint of the element for the outro puffs. Dark keeps the same value order (no inversion). */
const colours = (p: Palette) => ({
  core: p[4],
  hi: mute(p[3], 0.15),
  band: mute(p[2], 0.25),
  shade: mute(p[1], 0.3),
  smoke: mute(p[3], 0.65),
});

/** Teardrop tongue: the `streak` mask (round head, tapering tail) stood on its head, so the tip licks upward. */
const TONGUE = { render: { mode: 'billboard' as const, texture: 'streak' as const, blend: 'alpha' as const, intensity: 1 } };
/** Tongue size over life: pops big at birth (overshoot), settles, shrinks to its tip. */
const LICK: [number, number][] = [[0, 0.3], [0.12, 1.2], [0.3, 1], [0.7, 0.75], [1, 0]];

type Phase = 'intro' | 'loop' | 'outro';
const tongues = (id: string, phase: Phase, o: { size: [number, number]; rate: number; rise: number; life: [number, number]; bursts?: { time: number; count: number }[] }): Emitter => ({
  id, phase, anchor: 'source', loop: phase === 'loop', maxParticles: 12, lifetime: o.life, speed: [0, 0.1], size: o.size,
  rate: o.rate, bursts: o.bursts ?? [], rotation: LEAN, shape: { type: 'sphere', radius: 0.1 }, space: 'world',
  velocity: [0, o.rise, 0], colorOverLifetime: [], sizeOverLifetime: LICK, ...TONGUE,
});
/** Tongues fan out of the top of the body: two or three at a time, leaning up to 20 degrees either way. */
const LEAN: [number, number] = [-125, -55];

/** One steady layer (body lobe or ground ring) as three emitters: pops in, flickers in cel steps through the loop,
 * shrinks away in steps in the outro (inner layers first). */
const PUFF = { render: { mode: 'billboard' as const, texture: 'puff' as const, blend: 'alpha' as const, intensity: 1 } };
const one = { anchor: 'source', speed: 0, rate: 0, shape: { type: 'point' }, space: 'local', maxParticles: 2, colorOverLifetime: [] } as const;
/** Cel flicker of the body: held sizes that jump (on twos), four beats per loop period. */
const FLICKER: [number, number][] = [
  [0, 1], [0.12, 1], [0.125, 1.06], [0.25, 1.06], [0.255, 0.97], [0.37, 0.97], [0.375, 1.04], [0.5, 1.04],
  [0.505, 1], [0.62, 1], [0.625, 1.07], [0.75, 1.07], [0.755, 0.98], [0.87, 0.98], [0.875, 1.03], [1, 1.03],
];
type Layer = { id: string; em: Partial<Emitter> & Pick<Emitter, 'render' | 'size'>; delay: number; out: number };
function layer(d: Layer): Emitter[] {
  return [
    { ...one, ...d.em, id: `${d.id}_in`, phase: 'intro', loop: false, lifetime: INTRO - d.delay, bursts: [{ time: d.delay, count: 1 }],
      sizeOverLifetime: [[0, 0.2], [0.45, 1.2], [0.7, 0.95], [1, 1]] } as Emitter,
    { ...one, ...d.em, id: d.id, phase: 'loop', loop: true, lifetime: P, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: FLICKER } as Emitter,
    { ...one, ...d.em, id: `${d.id}_out`, phase: 'outro', loop: false, lifetime: d.out, bursts: [{ time: 0, count: 1 }],
      sizeOverLifetime: [[0, 0.88], [0.25, 0.88], [0.26, 0.66], [0.55, 0.66], [0.56, 0.4], [1, 0.2]] } as Emitter,
  ];
}
/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies inside the disc, so a mesh is one flat colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** Thin flat ring lying around the unit (ring mesh in XZ). */
const ring = (inner: number, outer: number) => ({
  size: 1, textureSheet: FLAT,
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 64 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order: -1 },
});
/** The body: one big upright teardrop (round, wide base; the tip licks up). */
const BODY = { rotation: -90, render: TONGUE.render };

// Surges: twice per loop period the fire flares (a swell of the body and a few tall tongues), so the hold breathes.
const SURGES = [0.75, 1.62];

// Back to front: ground ring, outer tongues, outer body lobe, mid tongues, mid lobe, core tongues, core lobe, embers.
// The body is one flame mass (a big teardrop in three nested value bands); the tongues lick out of it, leaning.
const LAYERS: Layer[] = [
  { id: 'ring_ink', em: ring(0.66, 0.8), delay: 0, out: 0.7 },
  { id: 'ring', em: ring(0.69, 0.77), delay: 0, out: 0.7 },
  // Two side lobes lean out of the base, so the flame mass is wide at the bottom with three tongues.
  { id: 'side_l', em: { size: 1.25, ...BODY, rotation: -128 }, delay: 0.06, out: 0.55 },
  { id: 'side_r', em: { size: 1.15, ...BODY, rotation: -50 }, delay: 0.06, out: 0.55 },
  { id: 'body', em: { size: 1.7, ...BODY }, delay: 0.04, out: 0.62 },
  { id: 'side_l_mid', em: { size: 0.8, ...BODY, rotation: -125 }, delay: 0.1, out: 0.48 },
  { id: 'side_r_mid', em: { size: 0.74, ...BODY, rotation: -54 }, delay: 0.1, out: 0.48 },
  { id: 'body_mid', em: { size: 1.2, ...BODY }, delay: 0.08, out: 0.52 },
  { id: 'body_core', em: { size: 0.72, ...BODY }, delay: 0.12, out: 0.42 },
];
const L = Object.fromEntries(LAYERS.flatMap(layer).map((e) => [e.id, e]));
const pick = (...ids: string[]) => ids.map((id) => L[id]!);

const emitters: Emitter[] = [
  ...pick('ring_ink_in', 'ring_ink', 'ring_ink_out', 'ring_in', 'ring', 'ring_out'),
  tongues('outer', 'loop', { size: [0.9, 1.1], rate: 6, rise: 1.1, life: [0.42, 0.52] }),
  {
    id: 'surge_body', phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: 0.28, speed: 0, size: 2.1, rate: 0,
    bursts: SURGES.map((t) => ({ time: t, count: 1 })), shape: { type: 'point' }, space: 'local', colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.8], [0.3, 1.1], [1, 0.85]], ...BODY,
  },
  tongues('surge', 'loop', { size: [1.3, 1.5], rate: 0, rise: 1.4, life: [0.36, 0.44], bursts: SURGES.map((t) => ({ time: t, count: 3 })) }),
  ...pick('side_l_in', 'side_l', 'side_l_out', 'side_r_in', 'side_r', 'side_r_out', 'body_in', 'body', 'body_out'),
  ...pick('side_l_mid_in', 'side_l_mid', 'side_l_mid_out', 'side_r_mid_in', 'side_r_mid', 'side_r_mid_out'),
  tongues('mid', 'loop', { size: [0.62, 0.76], rate: 7, rise: 0.85, life: [0.36, 0.44] }),
  ...pick('body_mid_in', 'body_mid', 'body_mid_out'),
  tongues('core', 'loop', { size: [0.36, 0.44], rate: 7, rise: 0.7, life: [0.3, 0.38] }),
  ...pick('body_core_in', 'body_core', 'body_core_out'),
  {
    id: 'embers', phase: 'loop', anchor: 'source', loop: true, maxParticles: 12, lifetime: [0.5, 0.7], speed: [0.1, 0.3],
    size: [0.08, 0.11], rate: 8, bursts: [], rotation: [-20, 20], shape: { type: 'sphere', radius: 0.4 }, space: 'world',
    velocity: [0, 1.8, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.15, 1.2], [0.5, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  // Intro: the aura catches with a flare of tall tongues out of the popping body.
  tongues('flare', 'intro', { size: [1.2, 1.4], rate: 0, rise: 1.5, life: [0.32, 0.4], bursts: [{ time: 0.05, count: 4 }] }),
  tongues('flare_mid', 'intro', { size: [0.7, 0.85], rate: 0, rise: 1.2, life: [0.3, 0.36], bursts: [{ time: 0.08, count: 3 }] }),
  // Outro: the body and ring shrink in steps (inner first), last small tongues, then a few pale puffs and embers.
  tongues('out_tongues', 'outro', { size: [0.6, 0.75], rate: 0, rise: 0.9, life: [0.26, 0.32], bursts: [{ time: 0, count: 3 }] }),
  {
    id: 'out_smoke', phase: 'outro', anchor: 'source', loop: false, maxParticles: 6, lifetime: [0.3, 0.36], speed: [0.1, 0.25],
    size: [0.24, 0.3], rate: 0, bursts: [{ time: 0.38, count: 4 }], rotation: [0, 360], shape: { type: 'sphere', radius: 0.25 },
    space: 'world', velocity: [0, 1.2, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 0.7]], ...PUFF,
  },
  {
    id: 'out_embers', phase: 'outro', anchor: 'source', loop: false, maxParticles: 10, lifetime: [0.35, 0.45], speed: [0.3, 0.6],
    size: [0.08, 0.11], rate: 0, bursts: [{ time: 0.3, count: 7 }], rotation: [-20, 20], shape: { type: 'sphere', radius: 0.3 },
    space: 'world', velocity: [0, 1.8, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 1.2], [0.4, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
];

const look = (p: Palette): Record<string, Gradient> => {
  const c = colours(p);
  const flat = (col: string, a = 1) => bandsAt([[0, col, a]]);
  const out: Record<string, Gradient> = {
    outer: bandsAt([[0, c.hi, 1], [0.15, c.band, 1], [0.6, c.shade, 1]]),
    surge: bandsAt([[0, c.core, 1], [0.15, c.hi, 1], [0.45, c.band, 1]]),
    surge_body: bandsAt([[0, c.hi, 1], [0.3, c.band, 1]]),
    mid: bandsAt([[0, c.core, 1], [0.12, c.hi, 1], [0.55, c.band, 1]]),
    core: bandsAt([[0, c.core, 1], [0.6, c.hi, 1]]),
    embers: bandsAt([[0, c.core, 1], [0.35, c.hi, 1], [0.75, c.band, 1]]),
    flare: bandsAt([[0, c.core, 1], [0.15, c.hi, 1], [0.45, c.band, 1]]),
    flare_mid: bandsAt([[0, c.core, 1], [0.5, c.hi, 1]]),
    out_tongues: bandsAt([[0, c.band, 1], [0.5, c.shade, 1]]),
    out_smoke: bandsAt([[0, c.smoke, 0.45], [0.6, c.smoke, 0.25]]),
    out_embers: bandsAt([[0, c.core, 1], [0.35, c.hi, 1], [0.75, c.band, 1]]),
  };
  const layerCol: Record<string, Gradient> = {
    ring_ink: flat(c.shade, 0.9), ring: flat(c.band), body: flat(c.band), side_l: flat(c.band), side_r: flat(c.band),
    side_l_mid: flat(c.hi), side_r_mid: flat(c.hi), body_mid: flat(c.hi), body_core: flat(c.core),
  };
  for (const [id, g] of Object.entries(layerCol)) for (const k of [`${id}_in`, id, `${id}_out`]) out[k] = g;
  return out;
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p)]));
const BASE = ELEMENTS.fire!;

export default defineEffect({
  id: 'aura/flame',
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
  lights: [{ id: 'aura_light', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 0.8], [1, 0.8]], range: 3 }],
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  // The ground ring lies flat: the elevated view shows it as a ring.
  rigView: 'elevated',
});
