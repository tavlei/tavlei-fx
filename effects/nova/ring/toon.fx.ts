// nova/ring, toon: a shockwave ring from the caster, seen from above (rigView elevated). Anticipation: a small ring
// contracts onto the caster with a dark ground disc. Impact: a star flash, then a fat three-band ring (dark outline,
// saturated body, light leading edge) snaps out to the damage radius with a scale pop, shards and flat dust puffs fly
// out. Dissipation: the ring thins and fades, the ground disc leaves last. Alpha hard masks with a dark backing so
// it reads on a light background. Numbers are art, tuned by eye on the render sheets.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type P = readonly [string, string, string, string, string];
// taxonomy/element.yaml ramps, dark to light.
const ALL: Record<string, P> = {
  neutral: ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'],
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  ice: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'],
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
  earth: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'],
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
  void: ['#0a0620', '#2c1a78', '#6a48d8', '#a8b4ff', '#fff0c8'],
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  holy: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'],
  blood: ['#1e0408', '#6e0a14', '#b8142a', '#f0506a', '#ffd0d6'],
  tech: ['#06203a', '#0f60c0', '#18c8e8', '#8af0ff', '#f0feff'],
};
const pick = (...k: string[]): Record<string, P> => Object.fromEntries(k.map((x) => [x, ALL[x]!]));

const PALETTES = pick('ice', 'fire', 'lightning', 'arcane', 'dark', 'holy');

type Layer = Omit<Emitter, 'colorOverLifetime'> & { col: (p: P) => Gradient };
/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** Same as `bandsAt`, but the last band fades its alpha to 0 by t = 1 (a soft exit, no pop). */
function bandsFade(stops: [t: number, color: string, a: number][]): Gradient {
  const g = bandsAt(stops);
  g[g.length - 1] = { ...g[g.length - 1]!, a: 0 };
  return g;
}
/** Each layer carries its colour as a function of the element palette; the default element is the base colour. */
function assemble(layers: Layer[], def: string) {
  const grads = (p: P) => Object.fromEntries(layers.map((l) => [l.id, l.col(p)]));
  return {
    defaultElement: def,
    elements: Object.fromEntries(Object.entries(PALETTES).map(([k, p]) => [k, { gradients: grads(p) }])),
    emitters: layers.map(({ col, ...e }) => ({ ...e, colorOverLifetime: col(PALETTES[def]!) })) as Emitter[],
  };
}


const RAD = 1.6; // damage radius (m): ring_hard outer radius is 0.45 x size

const flat = { anchor: 'source' as const, loop: false, rate: 0, shape: { type: 'point' as const }, space: 'local' as const };
const hz = (texture: 'ring_hard' | 'disc' | 'star' | 'puff'): Emitter['render'] => ({ mode: 'horizontal', texture, blend: 'alpha', intensity: 1 });
/** A ring that grows from `s0` to the full radius: three stacked bands. */
const ring = (id: string, k: number, col: (p: P) => Gradient): Layer => ({
  ...flat, id, phase: 'impact', maxParticles: 1, lifetime: 0.65, speed: 0, size: (RAD / 0.45) * k, bursts: [{ time: 0, count: 1 }],
  sizeOverLifetime: [[0, 0.15], [0.3, 0.8], [0.45, 1.06], [0.6, 1], [1, 1]],
  col, render: hz('ring_hard'),
});

const layers: Layer[] = [
  {
    // Ground disc: the area marker, dark and low; the last thing to leave.
    ...flat, id: 'ground', phase: 'impact', maxParticles: 1, lifetime: 0.9, speed: 0, size: (RAD / 0.45) * 0.9, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.2], [0.3, 1], [1, 1]],
    col: (p) => bandsFade([[0, p[1], 0.5], [0.4, p[1], 0.4], [0.6, p[0], 0.3], [0.75, p[0], 0.2]]), render: hz('disc'),
  },
  {
    // Anticipation: a ring contracts onto the caster.
    ...flat, id: 'charge_dark', phase: 'anticipation', maxParticles: 1, lifetime: 0.25, speed: 0, size: 2.2, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 1.2], [1, 0.25]], col: (p) => bandsAt([[0, p[0], 1]]), render: hz('ring_hard'),
  },
  {
    ...flat, id: 'charge', phase: 'anticipation', maxParticles: 1, lifetime: 0.25, speed: 0, size: 2.0, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 1.2], [1, 0.25]], col: (p) => bandsAt([[0, p[3], 1], [0.6, p[2], 1]]), render: hz('ring_hard'),
  },
  ring('ring_dark', 1.06, (p) => bandsAt([[0, p[0], 1], [0.7, p[0], 0.8], [0.9, p[0], 0.4]])),
  ring('ring_light', 1.0, (p) => bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.7, p[3], 0.6]])),
  ring('ring_body', 0.93, (p) => bandsAt([[0, p[2], 1], [0.55, p[1], 0.95], [0.85, p[1], 0.6]])),
  {
    // Shards: stars fly out along the ground ahead of the ring and shrink.
    ...flat, id: 'shards', phase: 'impact', maxParticles: 24, lifetime: [0.4, 0.55], speed: [3, 4.6], size: [0.28, 0.4], bursts: [{ time: 0.02, count: 16 }],
    shape: { type: 'circle', radius: 0.2 }, rotation: [0, 360],
    sizeOverLifetime: [[0, 0.6], [0.2, 1.15], [0.7, 0.9], [1, 0]],
    col: (p) => bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]]), render: hz('star'),
  },
  {
    // Dust: flat lobed puffs pushed out by the ring, alpha, dark.
    ...flat, id: 'dust', phase: 'impact', maxParticles: 12, lifetime: [0.5, 0.65], speed: [1.6, 2.4], size: [0.5, 0.7], bursts: [{ time: 0.05, count: 8 }],
    shape: { type: 'circle', radius: 0.3 }, rotation: [0, 360],
    sizeOverLifetime: [[0, 0.4], [0.35, 1], [1, 1.2]],
    col: (p) => bandsAt([[0, p[1], 0.8], [0.5, p[0], 0.55], [0.8, p[0], 0.3]]), render: hz('puff'),
  },
  {
    // Flash: a big light star on the caster for two frames, with a dark backing.
    ...flat, id: 'flash_dark', phase: 'impact', maxParticles: 1, lifetime: 0.14, speed: 0, size: 2.0, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.4], [0.3, 1.15], [1, 0.7]], col: (p) => bandsAt([[0, p[0], 1]]), render: hz('star'),
  },
  {
    ...flat, id: 'flash', phase: 'impact', maxParticles: 1, lifetime: 0.12, speed: 0, size: 1.6, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.4], [0.3, 1.2], [1, 0.7]], col: (p) => bandsAt([[0, p[4], 1], [0.6, p[3], 1]]), render: hz('star'),
  },
];

export default defineEffect({
  id: 'nova/ring',
  style: 'toon',
  taxonomy: { role: 'nova', attach: ['caster', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.4,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.25 },
    { name: 'impact', start: 0.25, end: 0.9 },
    { name: 'dissipation', start: 0.9, end: 1.4 },
  ],
  motion: { kind: 'none' },
  rigView: 'elevated',
  ...assemble(layers, 'ice'),
  lights: [{ id: 'burst', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 5], [0.4, 3], [1, 0]], range: 4 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.08, frequency: 18, seconds: 0.25 }], hitstop: { seconds: 0.05 } },
});
