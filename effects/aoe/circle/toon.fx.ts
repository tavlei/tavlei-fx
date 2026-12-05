// aoe/circle, toon: an area burst at a point, seen from above (rigView elevated). Telegraph: a dark-edged ring marks the
// real radius while a flat fill grows inside it. Impact: the fill flashes to a light band, a star pops at the centre,
// stars and streaks burst up across the circle with a scale pop. Linger: the fill and edge dim in steps and the last
// puffs rise. The edge ring stays at the true radius. Alpha hard masks with a dark backing so it reads on a light
// background. Palette only changes per element. Numbers are art, tuned by eye on the render sheets.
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

const PALETTES = pick('fire', 'lightning', 'arcane', 'ice', 'dark', 'holy', 'nature', 'poison');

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

const RAD = 1.45; // area radius (m): ring_hard outer radius is 0.45 x size, disc radius 0.45 x size
const S = RAD / 0.45;

const flat = { anchor: 'target' as const, loop: false, rate: 0, shape: { type: 'point' as const }, space: 'local' as const, speed: 0 };
const hz = (texture: 'ring_hard' | 'disc' | 'star' | 'puff'): Emitter['render'] => ({ mode: 'horizontal', texture, blend: 'alpha', intensity: 1 });

const layers: Layer[] = [
  {
    // Fill: grows during the telegraph, stays through impact, dims in steps.
    ...flat, id: 'fill', phase: 'telegraph', maxParticles: 1, lifetime: 1.4, size: S * 0.96, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.1], [0.32, 1], [1, 1]],
    col: (p) => bandsFade([[0, p[1], 0.35], [0.36, p[3], 0.85], [0.46, p[2], 0.7], [0.7, p[1], 0.3]]), render: hz('disc'),
  },
  {
    // Edge: dark outline, light body; pulses at the telegraph, flashes at impact, thins away.
    ...flat, id: 'edge_dark', phase: 'telegraph', maxParticles: 1, lifetime: 1.4, size: S * 1.06, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 1], [0.36, 1], [0.4, 1.06], [0.5, 1], [1, 1]],
    col: (p) => bandsFade([[0, p[0], 1], [0.7, p[0], 0.8], [0.85, p[0], 0.4]]), render: hz('ring_hard'),
  },
  {
    ...flat, id: 'edge', phase: 'telegraph', maxParticles: 1, lifetime: 1.4, size: S, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 1], [0.36, 1], [0.4, 1.06], [0.5, 1], [1, 1]],
    col: (p) => bandsFade([[0, p[2], 1], [0.36, p[3], 1], [0.5, p[3], 1], [0.75, p[2], 0.6]]), render: hz('ring_hard'),
  },
  {
    // Inner telegraph ring contracts onto the centre.
    ...flat, id: 'inner', phase: 'telegraph', maxParticles: 1, lifetime: 0.5, size: S * 0.8, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.2], [0.7, 1], [1, 1]], col: (p) => bandsAt([[0, p[3], 0.9], [0.7, p[2], 0.9]]), render: hz('ring_hard'),
  },
  {
    // Burst: streaks shoot up across the area (stretched billboards), bright to saturated.
    ...flat, id: 'streaks', phase: 'impact', maxParticles: 30, lifetime: [0.35, 0.5], speed: 0, size: [0.3, 0.46], bursts: [{ time: 0, count: 14 }, { time: 0.06, count: 10 }],
    shape: { type: 'circle', radius: RAD * 0.6 }, space: 'world', velocity: [0, 3.6, 0],
    sizeOverLifetime: [[0, 0.7], [0.25, 1.15], [1, 0.1]],
    col: (p) => bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]), render: { mode: 'stretched', stretch: 0.1, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    // Stars pop across the area and shrink out.
    ...flat, id: 'stars', phase: 'impact', maxParticles: 20, lifetime: [0.4, 0.6], speed: 0, size: [0.3, 0.46], bursts: [{ time: 0.03, count: 12 }],
    shape: { type: 'circle', radius: RAD * 0.65 }, space: 'world', velocity: [0, 1.2, 0], rotation: [-15, 15],
    sizeOverLifetime: [[0, 0.3], [0.15, 1.25], [0.6, 1], [1, 0]],
    col: (p) => bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Linger: flat lobed puffs rise from the area and thin.
    ...flat, id: 'puffs', phase: 'linger', maxParticles: 10, lifetime: [0.5, 0.65], speed: 0, size: [0.4, 0.6], bursts: [{ time: 0, count: 6 }],
    shape: { type: 'circle', radius: RAD * 0.6 }, space: 'world', velocity: [0, 0.8, 0], rotation: [0, 360],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0.4]],
    col: (p) => bandsAt([[0, p[2], 0.8], [0.5, p[1], 0.55], [0.8, p[0], 0.3]]), render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
  {
    ...flat, id: 'flash_dark', phase: 'impact', maxParticles: 1, lifetime: 0.14, size: 2.2, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.4], [0.3, 1.15], [1, 0.7]], col: (p) => bandsAt([[0, p[0], 1]]), render: hz('star'),
  },
  {
    ...flat, id: 'flash', phase: 'impact', maxParticles: 1, lifetime: 0.12, size: 1.7, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.4], [0.3, 1.2], [1, 0.7]], col: (p) => bandsAt([[0, p[4], 1], [0.6, p[3], 1]]), render: hz('star'),
  },
];

export default defineEffect({
  id: 'aoe/circle',
  style: 'toon',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.6,
  seed: 1,
  phases: [
    { name: 'telegraph', start: 0, end: 0.5 },
    { name: 'impact', start: 0.5, end: 0.8 },
    { name: 'linger', start: 0.8, end: 1.6 },
  ],
  motion: { kind: 'none' },
  rigView: 'elevated',
  ...assemble(layers, 'fire'),
  lights: [{ id: 'burst', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 5], [1, 1.5]], range: 4 }],
  feel: { shake: [{ phase: 'impact', amplitude: 0.08, frequency: 18, seconds: 0.25 }] },
});
