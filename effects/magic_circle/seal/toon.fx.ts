// magic_circle/seal, toon: a glyph ring that closes around a target and locks with a flash (defensive intensity).
// Anticipation: three outlined tapered arcs pop in wide round the target and slide inward, slow then snapping shut,
// with nothing under them. Lock: as the arcs meet, a full outlined ring pops past size and settles in their place,
// a banded four-point flash bursts over the middle (the brightest beat), and a thin shock ring kicks outward. Hold: the
// locked seal (an outlined band with three flat four-point rivets where the arcs met and three bold rune marks stamped
// inside it between them) sits over one faint flat glow, a thin solid
// ring keeps closing in from outside onto the band, and the element's motes rise (fire embers, ice frost twinkles).
// Dissipation: the rivets and runes go first, then the band shrinks away. Every flat shape lies on the ground; the rig
// shows it from the elevated view. Light-background read: the arcs, band and rivets carry the ramp's darkest stop as an
// outline band; the glow is the only additive layer. Numbers are art, tuned by eye on the factory renders; none is a
// target.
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
  ice: muted(['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff']),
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

const END = 2.0;
/** The moment the arcs meet and the seal locks. */
const LOCK = 0.5;
const OUT = 1.5;

/** Flat mesh texture: an inner cell of a 4 x 4 sheet over `disc` lies inside the disc, so a mesh draws one flat colour. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const base = { anchor: 'source' as const, shape: { type: 'point' as const }, space: 'local' as const, colorOverLifetime: [], speed: 0, rate: 0, loop: false };
const once = (time: number) => ({ bursts: [{ time, count: 1 }], maxParticles: 1 });
const flat = (texture: 'disc' | 'ring_hard' | 'puff' | 'soft_circle', blend: 'alpha' | 'additive' = 'alpha') =>
  ({ render: { mode: 'horizontal' as const, texture, blend, intensity: 1 } });
const ring = (inner: number, outer: number) => ({
  textureSheet: FLAT,
  render: { mode: 'mesh' as const, mesh: { procedural: 'ring' as const, inner, outer, segments: 80 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const },
});
const arc = (radius: number, width: number, deg: number, turn: number) => ({
  textureSheet: FLAT, rotation3d: [0, turn, 0] as [number, number, number],
  render: { mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc: deg, segments: 40 }, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, cull: 'none' as const },
});

/** A held piece born at `t0` (absolute s, at or after LOCK; its burst counts from the impact phase start), popping in from `from` past full size, going out from `t1`, gone at END. */
const held = (id: string, t0: number, t1: number, from: number, extra: Partial<Emitter> & Pick<Emitter, 'render'>): Emitter => {
  const life = END - 0.04 - t0;
  const k = 0.08 / life;
  const o = (t1 - t0) / life;
  return {
    ...base, id, phase: 'impact', ...once(t0 - LOCK), lifetime: life, size: 1,
    sizeOverLifetime: [[0, from], [k, 1.12], [k * 1.8, 1], [o, 1], [o + (1 - o) * 0.5, 0.6], [1, 0]], ...extra,
  };
};

/** Closing arcs: pop in wide, hang, then snap shut onto the ring radius at LOCK. */
const CLOSE: [number, number][] = [[0, 0], [0.1, 1.6], [0.18, 1.5], [0.55, 1.38], [0.85, 1.15], [0.97, 1], [1, 1]];
const ARC_R = 1.0;
/** Rivet bands: [id, size, birth (absolute s)]. */
const RIVET: [string, number, number][] = [['rivet_o', 0.6, LOCK], ['rivet', 0.48, LOCK], ['rivet_c', 0.24, LOCK]];
const CARRY_S = 0.05;
/** Rune marks: size and distance from the centre (inside the band, between the rivets). */
const RUNE_SIZE = 0.72;
const RUNE_R = 0.56;
const RUNES = ['dagaz', 'jera', 'thurs'] as const;

const look = (p: Palette, el: string): Record<string, Gradient> => {
  const ink = bandsAt([[0, p[0], 0.95]]);
  const solid = (c: string) => bandsAt([[0, c, 1]]);
  const g: Record<string, Gradient> = {
    glow: bandsAt([[0, p[2], 0.014]]),
    band_o: ink, band: solid(p[2]),
    rivet_o: ink, rivet: solid(p[3]), rivet_c: solid(p[4]),
    pulse: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
    shock_o: ink, shock: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
    flash_o: ink, flash: bandsAt([[0, '#ffffff', 1], [0.4, p[4], 1]]), flash_b: solid(p[3]),
    embers: only(el, ['fire'], bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.55, p[2], 1], [0.8, p[1], 1]])),
    frost: only(el, ['ice'], bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]])),
  };
  for (let i = 0; i < 3; i++) {
    g[`seed${i}`] = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];
    g[`rseed${i}`] = g[`seed${i}`]!;
    g[`rune${i}_o`] = ink;
    g[`rune${i}`] = solid(p[3]);
    g[`arc${i}_o`] = ink;
    g[`arc${i}`] = bandsAt([[0, p[3], 1], [0.75, p[2], 1]]);
  }
  return g;
};

// Draw order: batches draw in the order of their first emitter: flat glow, pulse and shock rings, closing arc and band
// meshes, flat rivets, rune inks then rune bodies; order 1: the upright flash and motes.
const emitters: Emitter[] = [
  // Ground glow: one flat faint additive disc under the locked seal (no smooth gradient, nothing under the anticipation).
  held('glow', LOCK, OUT, 0.6, { size: 2.3, ...flat('disc', 'additive') }),
  {
    // Hold: a thin solid ring keeps closing in from outside onto the band, stepping down in value.
    ...base, id: 'pulse', phase: 'hold', loop: true, rate: 1.8, bursts: [], maxParticles: 2, lifetime: 0.45, size: 1,
    sizeOverLifetime: [[0, 1.45], [0.7, 1.12], [1, 1.08]], ...ring(0.95, 1),
  },
  // Lock: a thin outlined shock ring kicks outward off the band, stepping down in value (no alpha fade).
  ...([['shock_o', 0.87, 1.03], ['shock', 0.9, 1]] as const).map(([id, inner, outer]): Emitter => ({
    ...base, id, phase: 'impact', ...once(0), lifetime: 0.22, size: 1.1,
    sizeOverLifetime: [[0, 1], [0.4, 1.3], [0.8, 1.42], [1, 1.45]], ...ring(inner, outer),
  })),
  // Closing arcs: outlined, popping in wide and snapping shut.
  ...[0, 1, 2].flatMap((i): Emitter[] => {
    const turn = 90 + i * 120;
    const c = { ...base, phase: 'anticipation' as const, ...once(0), lifetime: LOCK + 0.02, size: 1, sizeOverLifetime: CLOSE };
    return [
      { ...c, id: `arc${i}_o`, ...arc(ARC_R + 0.03, 0.14, 106, turn) },
      { ...c, id: `arc${i}`, ...arc(ARC_R, 0.08, 100, turn) },
    ];
  }),
  // The locked band: a full outlined ring that takes over from the arcs.
  held('band_o', LOCK, OUT, 1, ring(0.86, 1.1)),
  held('band', LOCK, OUT, 1, ring(0.9, 1.06)),
  // Rivets: where the arcs met, three outlined flat four-point marks pop on the band and lock it.
  ...RIVET.map(([id, size, t0]) => ({
    ...base, id, sub: true, bursts: [{ time: 0, count: 1 }], maxParticles: 3, space: 'world' as const,
    lifetime: END - 0.06 - t0, size, rotation: 45,
    sizeOverLifetime: [[0, 0], [0.05, 1.3], [0.09, 1], [(OUT - 0.2 - t0) / (END - 0.06 - t0), 1], [(OUT + 0.08 - t0) / (END - 0.06 - t0), 0], [1, 0]] as [number, number][],
    render: { mode: 'horizontal' as const, texture: 'star' as const, blend: 'alpha' as const, intensity: 1 },
  })),
  ...[30, 150, 270].map((deg, i): Emitter => {
    const a = (deg * Math.PI) / 180;
    return {
      ...base, id: `seed${i}`, phase: 'impact', ...once(0), lifetime: CARRY_S, size: 0.01, space: 'world',
      velocity: carry([Math.cos(a) * ARC_R * 0.98, 0.005, -Math.sin(a) * ARC_R * 0.98], CARRY_S),
      subEmitters: RIVET.map(([id]) => ({ trigger: 'death' as const, emitter: id })),
      render: { mode: 'horizontal', texture: 'star', blend: 'alpha', intensity: 1 },
    };
  }),
  // Seal runes: right after the flash three different bold flat rune marks stamp inside the band, between the rivets,
  // and stay until the rivets go (ink and a pale body: same-size stacked bands; all inks first, so they draw under).
  ...(['out', 'body'] as const).flatMap((band) => RUNES.map((rune, i): Emitter => {
    const t0 = LOCK + 0.06;
    const life = END - 0.06 - t0;
    return {
      ...base, id: band === 'out' ? `rune${i}_o` : `rune${i}`, sub: true, bursts: [{ time: 0, count: 1 }], maxParticles: 1,
      space: 'world', lifetime: life, size: RUNE_SIZE, rotation: 0,
      sizeOverLifetime: [[0, 0], [0.06, 1.25], [0.11, 1], [(OUT - 0.15 - t0) / life, 1], [(OUT + 0.1 - t0) / life, 0], [1, 0]],
      render: { mode: 'horizontal', texture: { file: `textures/toon/rune_${rune}_${band}.png` }, blend: 'alpha', intensity: 1 },
    };
  })),
  ...[90, 210, 330].map((deg, i): Emitter => {
    const a = (deg * Math.PI) / 180;
    return {
      ...base, id: `rseed${i}`, phase: 'impact', ...once(0.06 - CARRY_S), lifetime: CARRY_S, size: 0.01, space: 'world',
      velocity: carry([Math.cos(a) * RUNE_R, 0.006, -Math.sin(a) * RUNE_R], CARRY_S),
      subEmitters: [`rune${i}_o`, `rune${i}`].map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'horizontal', texture: 'star', blend: 'alpha', intensity: 1 },
    };
  }),
  // Lock flash: a banded four-point burst over the middle, gone in ~4 frames.
  ...([['flash_o', 1.9], ['flash_b', 1.62], ['flash', 1.15]] as const).map(([id, size]): Emitter => ({
    ...base, id, phase: 'impact', ...once(0), lifetime: 0.17, size, space: 'world',
    sizeOverLifetime: [[0, 0.4], [0.25, 1.15], [0.5, 1], [1, 0.1]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  })),
  {
    // Flavour, fire: small embers rising off the band and stepping down in value.
    id: 'embers', phase: 'hold', anchor: 'source', loop: true, rate: 10, bursts: [], maxParticles: 12,
    lifetime: [0.5, 0.7], speed: 0, size: [0.06, 0.09], shape: { type: 'circle', radius: 1.0 }, space: 'world',
    velocity: [0, 1.0, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.15, 1.1], [0.8, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Flavour, ice: frost twinkles popping over the band.
    id: 'frost', phase: 'hold', anchor: 'source', loop: true, rate: 8, bursts: [], maxParticles: 8,
    lifetime: [0.35, 0.45], speed: 0, size: [0.16, 0.22], rotation: [-20, 20], shape: { type: 'circle', radius: 1.0 },
    space: 'world', velocity: [0, 0.45, 0], colorOverLifetime: [], sizeOverLifetime: [[0, 0.3], [0.25, 1.1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
];

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.fire!;

export default defineEffect({
  id: 'magic_circle/seal',
  style: 'toon',
  taxonomy: { role: 'magic_circle', attach: ['area'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: LOCK },
    { name: 'impact', start: LOCK, end: LOCK + 0.18 },
    { name: 'hold', start: LOCK + 0.18, end: OUT },
    { name: 'dissipation', start: OUT, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  rigView: 'elevated',
});
