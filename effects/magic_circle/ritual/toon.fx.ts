// magic_circle/ritual, toon: a large ritual circle on the ground (defensive intensity) with six candles of light
// standing on its outer ring. Anticipation: the outer ring pops in past full size and settles, then the second ring,
// then three long thin arcs (a broken inner ring), a small hub and six tapered spokes out to the candles. The candles light one after another round the circle (each a
// banded flame, a round bulb with a tapered tip, over a small pool of light on the ground). Hold: the circle sits flat and muted over a two-step
// flat glow while the candle flames flicker and the element's motes rise (fire embers, nature spores and
// leaves). Dissipation: the candles go out in the order they were lit, then the arcs and hub, then the rings, each
// shrinking. Every flat shape lies on the ground (horizontal or a flat mesh); the rig shows it from the elevated view.
// Light-background read: each ring and flame is alpha with the ramp's darkest stop as its outline band; the glow
// is the only additive layer. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import { carry } from '../../../spec/src/bands';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];

/** Defensive tier = low saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
const muted = (p: string[]): Palette => p.map((c, i) => mute(c, i === 4 ? 0.1 : 0.28)) as unknown as Palette;

/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  fire: muted(['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8']),
  nature: muted(['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8']),
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** A flavour layer: shown only for the listed elements, zero alpha for the rest. */
const only = (el: string, els: string[], g: Gradient): Gradient => (els.includes(el) ? g : g.map((k) => ({ ...k, a: 0 })));
const HIDDEN: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

const END = 2.1;
const HOLD = 0.42;
const OUT = 1.6;
/** Draw in: from nothing past full size and settle; hold; go out shrinking from `out` (share of life). */
const drawIn = (life: number, out: number): [number, number][] => {
  const k = 0.09 / life;
  return [[0, 0], [k, 1.12], [k * 1.6, 1], [out, 1], [Math.min(1, out + (1 - out) * 0.5), 0.6], [1, 0]];
};

/** Flat mesh texture: an inner cell of a 4 x 4 sheet over `disc` lies inside the disc, so a mesh draws one flat colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const base = { anchor: 'source' as const, shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [], speed: 0, rate: 0, loop: false };
const once = (time: number) => ({ bursts: [{ time, count: 1 }], maxParticles: 1 });

/** A flat piece that draws in at `t0` and goes out at `t1` (absolute seconds). */
const piece = (id: string, t0: number, t1: number, extra: Partial<Emitter> & Pick<Emitter, 'render'>): Emitter => {
  const life = Math.min(END - t0, t1 - t0 + 0.32);
  return { ...base, id, phase: 'anticipation', ...once(t0), lifetime: life, size: 1, sizeOverLifetime: drawIn(life, (t1 - t0) / life), ...extra };
};
const arc = (radius: number, width: number, deg: number, turn: number) => ({
  textureSheet: FLAT, rotation3d: [0, turn, 0] as [number, number, number],
  render: { mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc: deg, segments: 40 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const },
});
const ring = (inner: number, outer: number) => ({
  textureSheet: FLAT,
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 80 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const },
});

/** Candle radius (on the outer ring) and count. */
const R = 1.48;
const N = 6;
const LIGHT0 = 0.24;
const LIGHT_STEP = 0.045;
const CANDLE_LIFE = OUT - LIGHT0 + 0.1;
const CARRY_S = 0.06;
/** Turn of the ground star so its points line up with the candles. */
const STAR_DEG = 90;
/** Flame flicker: pops in, wobbles in steps, snuffs out shrinking. */
const FLICKER: [number, number][] = [[0, 0], [0.05, 1.25], [0.09, 1], [0.25, 1.06], [0.4, 0.95], [0.55, 1.05], [0.7, 0.96], [0.86, 1], [0.93, 0.5], [1, 0]];
const POOL: [number, number][] = [[0, 0], [0.05, 1.15], [0.09, 1], [0.86, 1], [1, 0]];

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const ink = bandsAt([[0, p[0], 0.95]]);
  const solid = (c: string) => bandsAt([[0, c, 1]]);
  const g: Record<string, Gradient> = {
    glow: bandsAt([[0, p[2], 0.012]]), glow_in: bandsAt([[0, p[2], 0.014]]),
    outer_o: ink, outer: solid(p[2]),
    second_o: ink, second: solid(p[1]),
    arc0: solid(p[2]), arc1: solid(p[2]), arc2: solid(p[2]),
    pool: bandsAt([[0, p[2], 0.55]]),
    bulb_o: ink, bulb: solid(p[3]), bulb_c: solid(p[4]),
    tip_o: ink, tip: solid(p[3]), tip_c: solid(p[4]),
    embers: only(el, ['fire'], bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.55, p[2], 1], [0.8, p[1], 1]])),
    spores: only(el, ['nature'], bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]])),
    leaves: only(el, ['nature'], bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]])),
  };
  for (let i = 0; i < 3; i++) {
    g[`star_o${i}`] = ink;
    g[`star${i}`] = solid(p[2]);
    g[`star_c${i}`] = solid(p[4]);
  }
  for (let i = 0; i < N; i++) {
    g[`seed_pool${i}`] = HIDDEN;
    g[`seed_bulb${i}`] = HIDDEN;
    g[`seed_tip${i}`] = HIDDEN;
  }
  return g;
};

/** Candle flame: a round bulb at the foot and a tapered tip rising out of it, each in bands. */
const bulbParts: [string, number][] = [['bulb_o', 0.34], ['bulb', 0.27], ['bulb_c', 0.14]];
const tipParts: [string, number][] = [['tip_o', 0.5], ['tip', 0.42], ['tip_c', 0.26]];
const BULB_Y = 0.16;
const TIP_Y = 0.3;

// Draw order: batches draw in the order of their first emitter: soft glow, flat meshes (rings, arcs, hub), pools, then
// the upright flames and motes.
const emitters: Emitter[] = [
  // Ground glow in two flat additive steps (no smooth gradient): a wide faint disc and a smaller one over it.
  piece('glow', 0, OUT + 0.15, { size: 3.5, render: { mode: 'horizontal', texture: 'disc', blend: 'additive', intensity: 1 } }),
  piece('glow_in', 0.04, OUT + 0.12, { size: 2.5, render: { mode: 'horizontal', texture: 'disc', blend: 'additive', intensity: 1 } }),
  piece('outer_o', 0, OUT + 0.2, ring(1.37, 1.59)),
  piece('outer', 0, OUT + 0.2, ring(1.41, 1.55)),
  piece('second_o', 0.06, OUT + 0.17, ring(1.14, 1.28)),
  piece('second', 0.06, OUT + 0.17, ring(1.17, 1.25)),
  // A broken inner ring: three long thin tapered arcs, drawn in one after another.
  ...[0, 1, 2].map((i) => piece(`arc${i}`, 0.12 + i * 0.03, OUT + 0.1, arc(0.84, 0.1, 104, 90 + i * 120))),
  // A six-ray ritual star lying on the ground from the centre out to the candles (not concentric rings): three flat
  // six-ray bursts turned 60 degrees apart, so their long rays make six equal points, in three bands (ink, body, pale
  // core); the bursts pop in one after another as the candles light. One batch per band.
  ...([['star_o', 1.84, 1], ['star', 1.66, 2], ['star_c', 1.2, 3]] as const).flatMap(([id, size, order]) =>
    [0, 1, 2].map((i) => piece(`${id}${i}`, LIGHT0 - 0.06 + i * 0.05, OUT + 0.08 - i * 0.02, {
      size, rotation: STAR_DEG + i * 60,
      render: { mode: 'horizontal', texture: 'flash', blend: 'alpha', intensity: 1, order },
    }))),
  // Pools of light on the ground under each candle (flat discs), shared by the six carriers.
  {
    ...base, id: 'pool', sub: true, bursts: [{ time: 0, count: 1 }], maxParticles: N, space: 'world',
    lifetime: CANDLE_LIFE, size: 0.42, sizeOverLifetime: POOL,
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // Candle flames: a banded bulb and a tip standing on the ring (round foot, point up), flickering in steps.
  ...[...bulbParts, ...tipParts].map(([id, size]): Emitter => ({
    ...base, id, sub: true, bursts: [{ time: 0, count: 1 }], maxParticles: N, space: 'world',
    lifetime: CANDLE_LIFE, size, rotation: id.startsWith('tip') ? -90 : 0, sizeOverLifetime: FLICKER,
    render: { mode: 'billboard', texture: id.startsWith('tip') ? 'streak' : 'disc', blend: 'alpha', intensity: 1, order: 1 },
  })),
  // Carriers: hidden, fly from the centre to each candle point and light it there on death.
  ...Array.from({ length: N }, (_, i) => {
    const a = (Math.PI * 2 * i) / N + Math.PI / 2;
    const x = Math.cos(a) * R, z = Math.sin(a) * R;
    const t = LIGHT0 + i * LIGHT_STEP - CARRY_S;
    const seed = (id: string, y: number, subs: string[]): Emitter => ({
      ...base, id, phase: 'anticipation', ...once(t), lifetime: CARRY_S, size: 0.01, space: 'world',
      velocity: carry([x, y, z], CARRY_S), subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
    });
    return [seed(`seed_pool${i}`, 0.01, ['pool']), seed(`seed_tip${i}`, TIP_Y, tipParts.map(([id]) => id)),
      seed(`seed_bulb${i}`, BULB_Y, bulbParts.map(([id]) => id))];
  }).flat(),
  {
    // Flavour, fire: small embers rising off the circle and stepping down in value.
    id: 'embers', phase: 'hold', anchor: 'source', loop: true, rate: 10, bursts: [], maxParticles: 14,
    lifetime: [0.55, 0.75], speed: 0, size: [0.06, 0.09], shape: { type: 'circle', radius: 1.4 }, space: 'world',
    velocity: [0, 1.0, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.15, 1.1], [0.8, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Flavour, nature: spores rising.
    id: 'spores', phase: 'hold', anchor: 'source', loop: true, rate: 8, bursts: [], maxParticles: 12,
    lifetime: [0.6, 0.8], speed: 0, size: [0.07, 0.1], shape: { type: 'circle', radius: 1.4 }, space: 'world',
    velocity: [0, 0.8, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.15, 1.1], [0.8, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Flavour, nature: crescent leaves drifting up and tumbling.
    id: 'leaves', phase: 'hold', anchor: 'source', loop: true, rate: 5, bursts: [], maxParticles: 8,
    lifetime: [0.6, 0.75], speed: 0, size: [0.2, 0.26], rotation: [0, 360], shape: { type: 'circle', radius: 1.2 },
    space: 'world', velocity: [0.25, 0.6, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.85, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 1 },
  },
];

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;

export default defineEffect({
  id: 'magic_circle/ritual',
  style: 'toon',
  taxonomy: { role: 'magic_circle', attach: ['area'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: HOLD },
    { name: 'hold', start: HOLD, end: OUT },
    { name: 'dissipation', start: OUT, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  rigView: 'elevated',
});
