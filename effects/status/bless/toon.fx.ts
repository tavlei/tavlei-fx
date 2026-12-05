// status/bless, toon (holy, neutral slate; basic): a blessed unit. Proc (the bless starts or is refreshed): thin light rays fall from
// above onto the unit, then a narrow spotlight column of light (gold outline, gold band, cream core) pops wide over it
// and breaks up into rays, a flat ring snaps out round the body and the halo pops in over the head with an overshoot.
// Loop: a small banded halo (gold outline, gold band, cream core) hovers over the head and bobs gently; every 0.6 s a
// bright ring flashes off it; golden sparkles rise up the body to it inside a pale two-band ring. Outro: the halo fades out and the last motes float off.
// Small and low saturation (basic tier). Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient, MaterialStack } from '../../../spec/src/fxir';

type Pal = readonly [string, string, string, string, string];
/** Holy ramp of taxonomy/element.yaml, dark to light. */
const HOLY: Pal = ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'];
/** Basic tier: the body band a little paler (less saturated) than the raw ramp gold. */
const HOLY_BAND = '#f2cf6a';
/** Neutral: a faint cool slate ramp (dark outline, mid body, near-white only as a thin core), so it is not colourless. */
const NEUTRAL: Pal = ['#222a36', '#5f6b7d', '#a6b0c0', '#c4ccd8', '#f2f6fb'];
const NEUTRAL_BAND = '#a6b0c0';

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const LOOP_START = 0.2;
const LOOP_END = 2.0;
const END = 2.6;

/** Flat mesh texture: one inner cell of a 4 x 4 sheet over `disc` lies fully inside the disc (one flat colour). */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };

/** The halo hovers over the head: each copy rises hidden from the body centre (thrown up, gravity pulls it back), shows
 * only round the top of its arc (0.75 m up, bobbing to 0.8 m and back) and hands over to the next copy at the same
 * height. One copy per 0.2 s, each visible for 0.2 s (plus a sliver of overlap), so the halo never blinks. */
const HOVER = { lifetime: 0.5, velocity: [0, 4, 0] as [number, number, number], gravity: 10 };
const SHOW = 0.58;
const hidden = (c: Curve): Curve => [[0, 0], [SHOW - 0.001, 0], ...c.map(([t, v]) => [SHOW + t * (1 - SHOW), v] as [number, number])];

const halo = (inner: number, outer: number) => ({
  textureSheet: FLAT,
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 48 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 },
});
/** The halo's three bands (outline outside and inside, gold band, thin cream core). */
const haloBands = (P: Pal, BAND: string): [id: string, inner: number, outer: number, color: string][] => [
  ['outline', 0.2, 0.31, P[1]],
  ['band', 0.215, 0.295, BAND],
  ['core', 0.243, 0.265, P[4]],
];
const one = { anchor: 'source', speed: 0, rate: 0, shape: { type: 'point' }, space: 'local', maxParticles: 4 } as const;

function haloLayers(P: Pal, BAND: string): Emitter[] {
  return haloBands(P, BAND).flatMap(([id, inner, outer, color]) => [
    {
      // Proc: the halo pops in over the head with an overshoot.
      ...one, ...halo(inner, outer), id: `halo_${id}_pop`, phase: 'proc', loop: false, ...HOVER, size: 1,
      bursts: [{ time: 0.12, count: 1 }],
      colorOverLifetime: bandsAt([[0, id === 'band' ? P[3] : color, 1], [0.8, color, 1]]),
      sizeOverLifetime: hidden([[0, 0.3], [0.3, 1.35], [0.65, 0.92], [1, 1]]),
    } as Emitter,
    {
      // Loop: the held halo, bobbing.
      ...one, ...halo(inner, outer), id: `halo_${id}`, phase: 'loop', loop: true, ...HOVER, size: 1, rate: 5, bursts: [],
      colorOverLifetime: bandsAt([[0, color, 1]]),
      sizeOverLifetime: hidden([[0, 1], [1, 1]]),
    } as Emitter,
    {
      // Outro: one last copy swells a little and fades out in hard alpha steps (it keeps its size).
      ...one, ...halo(inner, outer), id: `halo_${id}_out`, phase: 'outro', loop: false, ...HOVER, size: 1,
      bursts: [{ time: 0, count: 1 }],
      colorOverLifetime: bandsAt([[0, color, 1], [0.8, color, 0.65], [0.9, color, 0.35]]),
      sizeOverLifetime: hidden([[0, 1], [0.25, 1.06], [1, 1.02]]),
    } as Emitter,
  ]);
}

/** Column bands: noise rays scrolling down; the dissolve threshold climbs over each copy's life, so the column breaks
 * into rays and thins away. */
const rays = { node: 'noise' as const, scale: 2, scroll: [0, 0.05] as [number, number], octaves: 1 as const, seed: 11 };
const cut = (from: number, to: number): MaterialStack => ({ nodes: [rays, { node: 'dissolve', from, to, edge: 0, edgeColor: '#000000' }] });
const materials: Record<string, MaterialStack> = {
  ray_outline: cut(0.12, 0.7),
  ray_band: cut(0.2, 0.78),
  ray_core: cut(0.3, 0.92),
  ray_guide: cut(0.2, 0.5),
};
/** A narrow spotlight from above: wide at the unit, narrow at the top (fades off before the frame edge). */
const column = (bottom: number, top: number, mat: string) => ({
  textureSheet: { cols: 1, rows: 15, mode: 'fps' as const, fps: 0.0001, startFrame: 7 },
  render: {
    mode: 'mesh' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, material: mat, cull: 'none' as const,
    mesh: { procedural: 'cone' as const, radiusBottom: bottom, radiusTop: top, height: 1.65, segments: 32 },
  },
});
const T_HIT = 0.36;
const POP: Curve = [[0, 0.5], [0.12, 1.18], [0.3, 1], [1, 0.75]];

const build = (P: Pal, BAND: string): Emitter[] => [
  // Pale warm aura round the body: ring only (no fill, so it never reads as a plate), two hard bands (pale gold rim,
  // cream inner band), low alpha. One particle per loop period (seamless), then an outro copy that fades in steps.
  ...([['glow_outer', 1.0, P[3], 0.1], ['glow_inner', 0.92, P[4], 0.1]] as const).flatMap(([id, size, color, a]): Emitter[] => [
    {
      id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 2, lifetime: LOOP_END - LOOP_START, speed: 0, size,
      rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: bandsAt([[0, color, a]]), sizeOverLifetime: [[0, 1], [0.5, 1.04], [1, 1]],
      render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    },
    {
      id: `${id}_out`, phase: 'outro', anchor: 'source', loop: false, maxParticles: 1, lifetime: 0.45, speed: 0, size,
      rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: bandsAt([[0, color, a], [0.5, color, a * 0.5], [0.8, color, a * 0.2]]), sizeOverLifetime: [[0, 1], [1, 1.1]],
      render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    },
  ]),
  // Proc anticipation: thin rays fall from above onto the unit (thrown up hidden, visible only on the way down).
  {
    id: 'rays_fall', phase: 'proc', anchor: 'source', loop: false, maxParticles: 8,
    lifetime: 0.44, speed: 0, size: [0.05, 0.07], rate: 0, bursts: [{ time: 0, count: 5 }],
    shape: { type: 'sphere', radius: 0.28 }, space: 'world', velocity: [0, 10, 0], gravity: 40,
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.8, P[3], 1]]),
    sizeOverLifetime: [[0, 0], [0.56, 0], [0.57, 1], [0.9, 1], [1, 0.4]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  // Proc anticipation: a thin guide ray of light comes down first.
  { ...one, maxParticles: 1, id: 'guide', phase: 'proc', loop: false, lifetime: T_HIT + 0.02, size: 1, bursts: [{ time: 0, count: 1 }], sizeOverLifetime: [[0, 0.3], [0.5, 1], [1, 1.2]], colorOverLifetime: bandsAt([[0, P[3], 0.55], [0.5, P[3], 0.85], [0.8, P[4], 1]]), ...column(0.035, 0.012, 'ray_guide') },
  // Proc impact: the spotlight column, outline, gold band, cream core.
  { ...one, maxParticles: 1, id: 'col_outline', phase: 'proc', loop: false, lifetime: 0.5, size: 1, bursts: [{ time: T_HIT, count: 1 }], sizeOverLifetime: POP, colorOverLifetime: bandsAt([[0, P[1], 0.95]]), ...column(0.26, 0.07, 'ray_outline') },
  { ...one, maxParticles: 1, id: 'col_band', phase: 'proc', loop: false, lifetime: 0.48, size: 1, bursts: [{ time: T_HIT, count: 1 }], sizeOverLifetime: POP, colorOverLifetime: bandsAt([[0, P[3], 1], [0.35, BAND, 1]]), ...column(0.23, 0.06, 'ray_band') },
  { ...one, maxParticles: 1, id: 'col_core', phase: 'proc', loop: false, lifetime: 0.4, size: 1, bursts: [{ time: T_HIT, count: 1 }], sizeOverLifetime: POP, colorOverLifetime: bandsAt([[0, P[4], 1]]), ...column(0.11, 0.03, 'ray_core') },
  // Proc: a flat ring snaps out round the body (outline under the band).
  {
    ...one, maxParticles: 1, id: 'flare_ring_back', phase: 'proc', loop: false, lifetime: 0.34, size: 1.5, bursts: [{ time: T_HIT, count: 1 }],
    sizeOverLifetime: [[0, 0.25], [0.35, 0.95], [1, 1.1]], colorOverLifetime: bandsAt([[0, P[1], 0.95], [0.5, P[1], 0.6], [0.75, P[1], 0.25]]),
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    ...one, maxParticles: 1, id: 'flare_ring', phase: 'proc', loop: false, lifetime: 0.34, size: 1.42, bursts: [{ time: T_HIT, count: 1 }],
    sizeOverLifetime: [[0, 0.25], [0.35, 0.95], [1, 1.1]], colorOverLifetime: bandsAt([[0, P[4], 1], [0.25, P[3], 1], [0.5, BAND, 0.8], [0.75, P[2], 0.35]]),
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  // Halo: proc pop, loop hold, outro shrink.
  ...haloLayers(P, BAND),
  {
    // Halo beat: every 0.6 s a thin bright ring flashes off the halo and swells out (same hover as the halo copies).
    ...one, ...halo(0.255, 0.285), id: 'halo_beat', phase: 'loop', loop: true, ...HOVER, size: 1, rate: 1 / 0.6, bursts: [],
    colorOverLifetime: bandsAt([[0, P[4], 1], [SHOW + 0.12, P[3], 0.9], [SHOW + 0.26, BAND, 0.6]]),
    sizeOverLifetime: hidden([[0, 1], [1, 1.55]]),
  } as Emitter,
  {
    // Proc: a puff of motes thrown up with the column.
    id: 'flare_motes', phase: 'proc', anchor: 'source', loop: false, maxParticles: 12,
    lifetime: [0.5, 0.7], speed: [0.4, 0.8], size: [0.09, 0.13], rate: 0, bursts: [{ time: T_HIT + 0.02, count: 9 }],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', velocity: [0, 1.2, 0], rotation: [-20, 20],
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.35, P[3], 1], [0.6, BAND, 1], [0.8, P[1], 0.8]]),
    sizeOverLifetime: [[0, 0.4], [0.15, 1.2], [0.6, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Loop: golden sparkles rise up the body to the halo and twinkle out (steady stream, the loop seam does not show).
    id: 'motes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16,
    lifetime: [1.0, 1.2], speed: [0, 0.1], size: [0.09, 0.12], rate: 10, bursts: [{ time: 0, count: 4 }],
    shape: { type: 'sphere', radius: 0.45 }, space: 'world', velocity: [0, 0.9, 0], rotation: [-20, 20],
    noise: { strength: 0.2, frequency: 1.2, scrollSpeed: 0.5, octaves: 1 },
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.3, P[3], 1], [0.55, BAND, 1], [0.8, P[1], 0.8]]),
    sizeOverLifetime: [[0, 0], [0.15, 1], [0.7, 0.85], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Outro: the last motes float off.
    id: 'outro_motes', phase: 'outro', anchor: 'source', loop: false, maxParticles: 8,
    lifetime: [0.45, 0.55], speed: [0.2, 0.4], size: [0.08, 0.1], rate: 0, bursts: [{ time: 0.02, count: 5 }],
    shape: { type: 'sphere', radius: 0.4 }, space: 'world', velocity: [0, 0.8, 0],
    colorOverLifetime: bandsAt([[0, P[3], 0.9], [0.4, BAND, 0.8], [0.7, P[1], 0.6]]),
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
];

const grads = (p: Pal, band: string) => Object.fromEntries(build(p, band).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'status/bless',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'proc', start: 0, end: 0.9 },
    { name: 'loop', start: LOOP_START, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: { holy: { gradients: {} }, neutral: { gradients: grads(NEUTRAL, NEUTRAL_BAND) } },
  materials,
  emitters: build(HOLY, HOLY_BAND),
  rigView: 'elevated',
});
