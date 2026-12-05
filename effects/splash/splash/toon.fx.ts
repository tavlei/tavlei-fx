// splash/splash, toon: a liquid hit on the ground, seen from above (rigView elevated). Impact: a dark-edged puddle disc
// and two ripple rings snap out, a crown of tines (stretched streaks) shoots up and droplets (hard discs) fly out and
// fall under gravity, with flat foam puffs. Dissipation: the ripples thin out, the puddle shrinks. Droplets keep a
// mid, saturated value so they read on a light background. Palette only changes per element (water, poison, blood).
// Numbers are art, tuned by eye on the render sheets.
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

const PALETTES = pick('water', 'poison', 'blood');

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

const flat = { anchor: 'source' as const, loop: false, rate: 0, shape: { type: 'point' as const }, space: 'local' as const, speed: 0 };
const hz = (texture: 'ring_hard' | 'disc' | 'puff'): Emitter['render'] => ({ mode: 'horizontal', texture, blend: 'alpha', intensity: 1 });

const CROWN = (k: number) => ({ procedural: 'cone' as const, radiusBottom: 0.45 * k, radiusTop: 0.85 * k, height: 1.0, segments: 14 });

const layers: Layer[] = [
  {
    // Puddle: a dark disc with a lighter disc inside, pops wide and settles, shrinks away last.
    ...flat, id: 'puddle_dark', phase: 'impact', maxParticles: 1, lifetime: 1.2, size: 2.1, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.2], [0.15, 1.15], [0.3, 1], [0.8, 0.95], [1, 0.4]], col: (p) => bandsFade([[0, p[0], 0.95], [0.6, p[0], 0.6], [0.8, p[0], 0.35]]), render: hz('disc'),
  },
  {
    ...flat, id: 'puddle', phase: 'impact', maxParticles: 1, lifetime: 1.2, size: 1.75, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.2], [0.15, 1.15], [0.3, 1], [0.8, 0.95], [1, 0.4]], col: (p) => bandsFade([[0, p[2], 1], [0.5, p[1], 0.95], [0.7, p[1], 0.6], [0.85, p[1], 0.3]]), render: hz('disc'),
  },
  {
    // Ripples: two thin rings, one after the other, dark and light.
    ...flat, id: 'ripple_dark', phase: 'impact', maxParticles: 2, lifetime: 0.55, size: 2.8, bursts: [{ time: 0.04, count: 1 }, { time: 0.2, count: 1 }],
    sizeOverLifetime: [[0, 0.3], [0.5, 0.8], [1, 1]], col: (p) => bandsAt([[0, p[0], 1], [0.5, p[0], 0.7], [0.8, p[0], 0.3]]), render: hz('ring_hard'),
  },
  {
    ...flat, id: 'ripple', phase: 'impact', maxParticles: 2, lifetime: 0.55, size: 2.6, bursts: [{ time: 0.04, count: 1 }, { time: 0.2, count: 1 }],
    sizeOverLifetime: [[0, 0.3], [0.5, 0.8], [1, 1]], col: (p) => bandsAt([[0, p[4], 1], [0.4, p[3], 0.9], [0.75, p[2], 0.5]]), render: hz('ring_hard'),
  },
  {
    // Crown: a flared sheet of water that shoots up at impact (outline, body, light lip), then collapses.
    ...flat, id: 'crown_dark', phase: 'impact', maxParticles: 1, lifetime: 0.55, size: 1.06, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.2], [0.18, 1.1], [0.4, 1], [1, 0.3]], col: (p) => bandsAt([[0, p[0], 1], [0.7, p[0], 0.7], [0.9, p[0], 0.3]]),
    render: { mode: 'mesh', mesh: CROWN(1.08), texture: 'noise', blend: 'alpha', intensity: 1, material: 'solid', cull: 'none' },
  },
  {
    ...flat, id: 'crown', phase: 'impact', maxParticles: 1, lifetime: 0.55, size: 1, bursts: [{ time: 0, count: 1 }],
    sizeOverLifetime: [[0, 0.2], [0.18, 1.1], [0.4, 1], [1, 0.3]], col: (p) => bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.7, p[2], 0.7], [0.9, p[1], 0.3]]),
    render: { mode: 'mesh', mesh: CROWN(1), texture: 'noise', blend: 'alpha', intensity: 1, material: 'solid', cull: 'none' },
  },
  {
    // Droplets: hard discs flung up and out, falling back; saturated mid values.
    ...flat, id: 'drops', phase: 'impact', maxParticles: 40, lifetime: [0.7, 1.0], speed: [1.4, 2.6], size: [0.14, 0.26], bursts: [{ time: 0.02, count: 22 }],
    shape: { type: 'cone', angle: 60, radius: 0.2 }, space: 'world', gravity: 7, velocity: [0, 3.0, 0],
    sizeOverLifetime: [[0, 0.8], [0.15, 1.2], [0.8, 1], [1, 0.3]],
    col: (p) => bandsAt([[0, p[2], 1], [0.7, p[1], 1]]), render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Foam puffs on the puddle.
    ...flat, id: 'foam', phase: 'impact', maxParticles: 8, lifetime: [0.45, 0.6], speed: [0.3, 0.8], size: [0.3, 0.42], bursts: [{ time: 0.04, count: 5 }],
    shape: { type: 'circle', radius: 0.2 }, rotation: [0, 360], sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 0.6]],
    col: (p) => bandsAt([[0, p[3], 0.95], [0.5, p[2], 0.7], [0.8, p[2], 0.35]]), render: hz('puff'),
  },
];

export default defineEffect({
  id: 'splash/splash',
  style: 'toon',
  taxonomy: { role: 'splash', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.3,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.4 },
    { name: 'dissipation', start: 0.4, end: 1.3 },
  ],
  motion: { kind: 'none' },
  materials: { solid: { nodes: [] } },
  rigView: 'elevated',
  ...assemble(layers, 'water'),
});
