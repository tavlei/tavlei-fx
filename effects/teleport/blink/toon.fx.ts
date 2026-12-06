// teleport/blink, toon: the character vanishes at `from` and appears at `to`; both ends use the same shapes so the jump
// reads as one move. Anticipation: a dark-edged ring snaps shut and streaks pull upward at the leave point. Release: a
// star flash and flat puffs where it left. Impact: the same flash, a ring pop and streaks falling into place at the
// arrive point. Dissipation: stars and puffs drift off. Alpha-blended hard masks with a dark backing, so it reads on a
// light background. Numbers are art, tuned by eye on the render sheets.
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

const PALETTES = pick('arcane', 'lightning', 'dark', 'void');

type Layer = Omit<Emitter, 'colorOverLifetime'> & { col: (p: P) => Gradient };
/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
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


const R0 = 0.38; // end-point radius (m); the ends sit at x = +-1.4, so everything stays inside the frame

type Anchor = 'source' | 'target';
/** One end of the jump: `p0` = start of its flash. Layers get the end's id prefix. */
function end(pre: string, anchor: Anchor, shrink: boolean, tIn: 'anticipation' | 'impact', tFlash: 'release' | 'impact', tOut: 'release' | 'impact' | 'dissipation', k = 1): Layer[] {
  const R = R0 * k;
  const common = { anchor, loop: false, speed: 0 as number, rate: 0, shape: { type: 'point' as const }, space: 'local' as const };
  return [
    {
      // Ring: shrinks in on the leave point, pops out on the arrive point. Dark outline, body, light edge.
      ...common, id: `${pre}_ring_dark`, phase: tIn, maxParticles: 1, lifetime: 0.24, size: R * 2.5, bursts: [{ time: 0, count: 1 }],
      sizeOverLifetime: shrink ? [[0, 1.1], [1, 0.2]] : [[0, 0.2], [0.55, 1.15], [1, 1]],
      col: (p) => bandsAt([[0, p[0], 1]]), render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    },
    {
      ...common, id: `${pre}_ring_body`, phase: tIn, maxParticles: 1, lifetime: 0.24, size: R * 2.3, bursts: [{ time: 0, count: 1 }],
      sizeOverLifetime: shrink ? [[0, 1.1], [1, 0.2]] : [[0, 0.2], [0.55, 1.15], [1, 1]],
      col: (p) => bandsAt([[0, p[2], 1], [0.7, p[1], 0.9]]), render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    },
    {
      // Streaks: pulled up out of the leave point / dropped into the arrive point.
      ...common, id: `${pre}_streaks`, phase: tIn, maxParticles: 10, lifetime: [0.22, 0.28], size: [0.2, 0.28],
      bursts: [{ time: 0, count: 3 }, { time: 0.06, count: 3 }, { time: 0.12, count: 3 }],
      speed: 0, velocity: [0, shrink ? 3.2 : -3.2, 0], shape: { type: 'sphere' as const, radius: R * 0.5 },
      sizeOverLifetime: [[0, 0.9], [0.4, 1], [1, 0.2]],
      col: (p) => bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
      render: { mode: 'stretched', stretch: 0.1, texture: 'streak', blend: 'alpha', intensity: 1 },
    },
    {
      // Flash: a dark star backing and a light star on top, pop in big and settle.
      ...common, id: `${pre}_flash_dark`, phase: tFlash, maxParticles: 1, lifetime: 0.16, size: R * 2.1, bursts: [{ time: 0, count: 1 }],
      sizeOverLifetime: [[0, 0.4], [0.3, 1.2], [1, 0.6]],
      col: (p) => bandsAt([[0, p[0], 1]]), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    },
    {
      ...common, id: `${pre}_flash`, phase: tFlash, maxParticles: 1, lifetime: 0.16, size: R * 1.7, bursts: [{ time: 0, count: 1 }],
      sizeOverLifetime: [[0, 0.4], [0.3, 1.2], [1, 0.6]],
      col: (p) => bandsAt([[0, p[4], 1], [0.6, p[3], 1]]), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    },
    {
      // Puffs: three flat lobed puffs, alpha, dark to mid.
      ...common, id: `${pre}_puffs`, phase: tOut, maxParticles: 6, lifetime: [0.4, 0.5], size: [0.28, 0.38], speed: [0.15, 0.4],
      bursts: [{ time: 0, count: 4 }], shape: { type: 'sphere' as const, radius: R * 0.4 }, rotation: [0, 360], velocity: [0, 0.5, 0],
      sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0.4]],
      col: (p) => bandsAt([[0, p[2], 0.95], [0.5, p[1], 0.8]]), render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    },
    {
      // Stars scattered away from the point.
      ...common, id: `${pre}_stars`, phase: tOut, maxParticles: 8, lifetime: [0.4, 0.55], size: [0.14, 0.2], speed: [0.5, 0.9],
      bursts: [{ time: 0.02, count: 5 }], rotation: [-15, 15],
      sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [0.6, 1], [1, 0]],
      col: (p) => bandsAt([[0, p[3], 1], [0.5, p[2], 1]]), render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    },
  ];
}

/** The link: banded streaks shot from the leave point toward the arrive point (x +2 m), so it reads as one move. */
const link: Layer[] = [
  {
    id: 'link_streaks', phase: 'release', anchor: 'source', loop: false, maxParticles: 14, lifetime: [0.22, 0.3], speed: 0, size: [0.22, 0.3], rate: 0,
    bursts: [{ time: 0, count: 5 }, { time: 0.05, count: 5 }, { time: 0.1, count: 4 }], shape: { type: 'sphere', radius: 0.25 }, space: 'world',
    velocity: [7, 0, 0], sizeOverLifetime: [[0, 0.9], [0.4, 1], [1, 0.3]],
    col: (p) => bandsAt([[0, p[3], 1], [0.5, p[2], 1], [0.8, p[1], 0.8]]),
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'link_wisps', phase: 'release', anchor: 'source', loop: false, maxParticles: 6, lifetime: [0.3, 0.4], speed: 0, size: [0.2, 0.3], rate: 0,
    bursts: [{ time: 0, count: 3 }, { time: 0.08, count: 3 }], shape: { type: 'sphere', radius: 0.15 }, space: 'world', rotation: [0, 360],
    velocity: [4.5, 0.3, 0], sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 0.3]],
    col: (p) => bandsAt([[0, p[2], 0.9], [0.5, p[1], 0.7]]), render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
];

const layers: Layer[] = [
  ...link,
  ...end('out', 'source', true, 'anticipation', 'release', 'release', 1.5),
  ...end('in', 'target', false, 'impact', 'impact', 'dissipation'),
];

export default defineEffect({
  id: 'teleport/blink',
  style: 'toon',
  taxonomy: { role: 'teleport', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.3,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.25 },
    { name: 'release', start: 0.25, end: 0.4 },
    { name: 'impact', start: 0.4, end: 0.65 },
    { name: 'dissipation', start: 0.65, end: 1.3 },
  ],
  motion: { kind: 'none' },
  ...assemble(layers, 'arcane'),
  lights: [
    { id: 'out_light', anchor: 'source', phase: 'release', color: 'element', intensity: [[0, 1.6], [1, 0]], range: 1.4 },
    { id: 'in_light', anchor: 'target', phase: 'impact', color: 'element', intensity: [[0, 1.8], [1, 0]], range: 1.4 },
  ],
});
