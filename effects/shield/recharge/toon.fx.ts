// shield/recharge, toon (lightning, tech): a unit's spent barrier charges back up. Anticipation: an outlined footprint
// ring pops in on the ground, then hex cells pop onto the front of the dome from the bottom up, row by row with a
// ragged front (each cell arrives white-hot, then settles to a light fill inside a dark edge), crackling where a row
// meets the silhouette. Impact (the soft pulse): a star closes the cap, a stepped rim snaps onto the silhouette (dark
// ink outside, a light band, a white core for two frames), the shell body flashes in behind the cells and a ring kicks
// out along the ground. Hold and dissipation: the cells shrink out bottom-first in the order they came, the body and
// the rim fade in steps, small motes drift up; the footprint goes last. Defensive tier: medium size, ramps muted toward
// grey, white only on arrival and pulse frames. Side rig view, centred on the ground.
// Light-background read: dark cell edges, the ink rim and the outlined footprint carry the shape; fills are alpha.
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, Vec3 } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  tech: ['#06203a', '#0f60c0', '#18c8e8', '#8af0ff', '#f0feff'],
};

/** Low-saturation tier: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
/** Defensive tier: mid and light stops muted, the dark stops kept so outlines stay ink. */
const tier = (p: Palette): Palette => [p[0], mute(p[1], 0.15), mute(p[2], 0.3), mute(p[3], 0.3), p[4]] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]`: flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Dome radius (m); the unit stands at the centre. */
const R = 1.45;
const PULSE = 0.5;
const CL = 0.05; // carrier life
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
const once = { loop: false, rate: 0, speed: 0 } as const;

/** Hex cells: flat-top hexagons (a 6-segment ring) turned to face the camera, on a hex grid over the dome's front. */
const A = 0.2; // grid circumradius (m)
const FACE: [number, number, number] = [90, 0, 0];
const hex = (inner: number, outer: number) => ({ procedural: 'ring' as const, inner, outer, segments: 6 });
/** Deterministic jitter in [0, 1) per cell. */
const jit = (i: number) => {
  const s = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
  return s - Math.floor(s);
};
type Cell = { pos: Vec3; t: number; edge: boolean };
const CELLS: Cell[] = (() => {
  const out: Cell[] = [];
  const max = R - A * 0.9;
  for (let c = -8; c <= 8; c++) {
    const x = c * 1.5 * A;
    for (let r = 0; r < 10; r++) {
      const y = A * 0.55 + r * Math.sqrt(3) * A + (Math.abs(c) % 2 ? (Math.sqrt(3) / 2) * A : 0);
      if (x * x + y * y > max * max) continue;
      const z = Math.sqrt(Math.max(0, R * R - x * x - y * y)) + 0.03;
      out.push({ pos: [x, y, z], t: 0, edge: false });
    }
  }
  out.sort((a, b) => a.pos[1] - b.pos[1] || a.pos[0] - b.pos[0]);
  out.forEach((cell, i) => {
    cell.t = 0.06 + (cell.pos[1] / R) * 0.36 + jit(i) * 0.05;
    const neighbours = out.filter((o) => Math.abs(o.pos[1] - cell.pos[1]) < 0.01);
    cell.edge = cell.pos[0] === Math.min(...neighbours.map((o) => o.pos[0])) || cell.pos[0] === Math.max(...neighbours.map((o) => o.pos[0]));
  });
  return out;
})();
const CELL_LIFE = 0.62;

const look = (p: Palette): Record<string, Gradient> => {
  const g: Record<string, Gradient> = {};
  CELLS.forEach((_, i) => (g[`cell_carrier_${i}`] = bandsAt([[0, p[2], 0]])));
  return {
    ...g,
    foot_ink: bandsAt([[0, p[0], 0.9], [0.55, p[0], 0.7], [0.8, p[0], 0.4], [0.92, p[0], 0.15]]),
    foot: bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.8, p[2], 0.55], [0.92, p[2], 0.2]]),
    kick: bandsAt([[0, p[3], 1], [0.2, p[2], 1], [0.5, p[1], 0.85], [0.8, p[1], 0.45]]),
    body: bandsAt([[0, p[3], 0.6], [0.1, p[2], 0.28], [0.5, p[2], 0.18], [0.75, p[2], 0.08]]),
    cell_fill: bandsAt([[0, p[4], 1], [0.06, p[3], 0.6], [0.55, p[2], 0.5], [0.8, p[2], 0.3]]),
    cell_edge: bandsAt([[0, p[4], 1], [0.06, p[1], 1], [0.55, p[1], 0.85], [0.8, p[1], 0.5]]),
    rim_ink: bandsAt([[0, p[0], 1], [0.5, p[0], 0.85], [0.75, p[0], 0.55], [0.9, p[0], 0.25]]),
    rim: bandsAt([[0, p[4], 1], [0.1, p[3], 1], [0.5, p[2], 1], [0.8, p[2], 0.45]]),
    rim_core: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
    crackle: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.8]]),
    crackle_arc: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
    cap_carrier: bandsAt([[0, p[2], 0]]),
    cap_back: bandsAt([[0, p[1], 0.95], [0.6, p[1], 0.6]]),
    cap: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
    mote_carrier: bandsAt([[0, p[2], 0]]),
    motes: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 0.7]]),
  };
};

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(tier(p))]));
const BASE = ELEMENTS.lightning!;

const MOTE_H = R * 0.55;
/** A stepped rim band on the silhouette: a crescent (thick at the top, tapering to the ground) stood upright. */
const RIM_UP: [number, number, number] = [0, 90, 90];
const crescent = (radius: number, width: number) => ({ procedural: 'crescent' as const, radius, width, arc: 180, segments: 64 });
const unseen = { mode: 'billboard' as const, texture: 'flash' as const, blend: 'alpha' as const, intensity: 1, order: 1 };

// Draw order (one order, emitter order): footprint and kick on the ground, the shell body, the cells (fill, edge),
// the rim from the ink out; crackles, cap star and motes on top (order 1, with the unseen carriers).
const emitters: Omit<Emitter, 'colorOverLifetime'>[] = [
  {
    // Footprint: an outlined ground ring at the dome's radius pops in first and stays until the rim fades.
    id: 'foot_ink', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1, lifetime: 1.3, size: 1,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', textureSheet: FLAT,
    sizeOverLifetime: [[0, 0.55], [0.05, 1.1], [0.1, 1], [1, 1]],
    render: { mode: 'mesh', mesh: { procedural: 'ring', inner: R - 0.1, outer: R + 0.05, segments: 72 }, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'foot', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1, lifetime: 1.3, size: 1,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', textureSheet: FLAT,
    sizeOverLifetime: [[0, 0.55], [0.05, 1.1], [0.1, 1], [1, 1]],
    render: { mode: 'mesh', mesh: { procedural: 'ring', inner: R - 0.07, outer: R, segments: 72 }, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Pulse kick: a ground ring snaps out past the footprint and fades over a few frames.
    id: 'kick', phase: 'impact', anchor: 'target', ...once, maxParticles: 1, lifetime: 0.32, size: 1,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', textureSheet: FLAT,
    sizeOverLifetime: [[0, 1], [0.35, 1.3], [1, 1.45]],
    render: { mode: 'mesh', mesh: { procedural: 'ring', inner: R - 0.07, outer: R, segments: 72 }, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Shell body: flashes in behind the cells on the pulse, then holds faint and fades in steps.
    id: 'body', phase: 'impact', anchor: 'target', ...once, maxParticles: 1, lifetime: 0.75, size: 1,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', textureSheet: FLAT,
    sizeOverLifetime: [[0, 0.97], [0.06, 1.03], [0.15, 1], [1, 1]],
    render: { mode: 'mesh', mesh: { procedural: 'dome', radius: R * 0.995, segments: 48 }, texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  // Cells: one unseen carrier per cell takes it to its spot on the dome's front and fires the shared cell layers.
  ...CELLS.map((cell, i): Omit<Emitter, 'colorOverLifetime'> => ({
    id: `cell_carrier_${i}`, phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1, lifetime: CL, size: 0.01,
    bursts: [{ time: cell.t - CL, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: carry(cell.pos, CL),
    subEmitters: [
      { trigger: 'death', emitter: 'cell_fill' },
      { trigger: 'death', emitter: 'cell_edge' },
      ...(cell.edge ? [{ trigger: 'death' as const, emitter: 'crackle' }, { trigger: 'death' as const, emitter: 'crackle_arc' }] : []),
    ],
    render: unseen,
  })),
  {
    id: 'cell_fill', sub: true, anchor: 'target', ...once, maxParticles: CELLS.length, lifetime: CELL_LIFE, size: 1,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', textureSheet: FLAT, rotation3d: FACE,
    sizeOverLifetime: [[0, 0.2], [0.06, 1.2], [0.14, 1], [0.8, 1], [0.92, 0.55], [1, 0]],
    render: { mode: 'mesh', mesh: hex(0, A * 0.74), texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'cell_edge', sub: true, anchor: 'target', ...once, maxParticles: CELLS.length, lifetime: CELL_LIFE, size: 1,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', textureSheet: FLAT, rotation3d: FACE,
    sizeOverLifetime: [[0, 0.2], [0.06, 1.2], [0.14, 1], [0.8, 1], [0.92, 0.55], [1, 0]],
    render: { mode: 'mesh', mesh: hex(A * 0.7, A * 0.92), texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Stepped rim: dark ink outside the silhouette, a light band on it, a white core on the pulse frames only.
    id: 'rim_ink', phase: 'impact', anchor: 'target', ...once, maxParticles: 1, lifetime: 0.78, size: 1,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', textureSheet: FLAT, rotation3d: RIM_UP,
    sizeOverLifetime: [[0, 0.96], [0.06, 1.05], [0.15, 1], [1, 1]],
    render: { mode: 'mesh', mesh: crescent(R + 0.09, 0.16), texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'rim', phase: 'impact', anchor: 'target', ...once, maxParticles: 1, lifetime: 0.78, size: 1,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', textureSheet: FLAT, rotation3d: RIM_UP,
    sizeOverLifetime: [[0, 0.96], [0.06, 1.05], [0.15, 1], [1, 1]],
    render: { mode: 'mesh', mesh: crescent(R + 0.035, 0.1), texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'rim_core', phase: 'impact', anchor: 'target', ...once, maxParticles: 1, lifetime: 0.14, size: 1,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', textureSheet: FLAT, rotation3d: RIM_UP,
    sizeOverLifetime: [[0, 0.96], [0.4, 1.05], [1, 1.02]],
    render: { mode: 'mesh', mesh: crescent(R + 0.02, 0.05), texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Crackle where a row meets the silhouette: a small star and two sharp ticks.
    id: 'crackle', sub: true, anchor: 'target', ...once, maxParticles: 24, lifetime: [0.1, 0.13], size: [0.26, 0.34],
    rotation: [0, 360], bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
    sizeOverLifetime: [[0, 0.5], [0.25, 1.15], [1, 0.4]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'crackle_arc', sub: true, anchor: 'target', ...once, maxParticles: 48, lifetime: [0.08, 0.12], size: [0.05, 0.07],
    speed: [1.6, 2.4], bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.03 }, space: 'world',
    sizeOverLifetime: [[0, 1], [0.6, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.05, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Cap: the fill closes with a star over a darker backing star at the top of the dome.
    id: 'cap_carrier', phase: 'anticipation', anchor: 'target', ...once, maxParticles: 1, lifetime: CL, size: 0.01,
    bursts: [{ time: PULSE - CL - 0.02, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: carry([0, R + 0.06, 0.1], CL),
    subEmitters: [{ trigger: 'death', emitter: 'cap_back' }, { trigger: 'death', emitter: 'cap' }],
    render: unseen,
  },
  {
    id: 'cap_back', sub: true, anchor: 'target', ...once, maxParticles: 1, lifetime: 0.16, size: 0.82, rotation: 15,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
    sizeOverLifetime: [[0, 0.5], [0.3, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    id: 'cap', sub: true, anchor: 'target', ...once, maxParticles: 1, lifetime: 0.16, size: 0.66, rotation: 15,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
    sizeOverLifetime: [[0, 0.5], [0.3, 1.15], [1, 0.3]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
  },
  {
    // Motes: small stars drift up off the shell after the pulse and wink out.
    id: 'mote_carrier', phase: 'impact', anchor: 'target', ...once, maxParticles: 1, lifetime: CL, size: 0.01,
    bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world', velocity: carry([0, MOTE_H, 0], CL),
    subEmitters: [{ trigger: 'death', emitter: 'motes' }],
    render: unseen,
  },
  {
    id: 'motes', sub: true, anchor: 'target', ...once, maxParticles: 14, lifetime: [0.55, 0.8], size: [0.09, 0.14],
    speed: [0.2, 0.5], rotation: [0, 360], bursts: [{ time: 0, count: 12 }], shape: { type: 'sphere', radius: R * 0.75 },
    space: 'world', velocity: [0, 0.6, 0],
    sizeOverLifetime: [[0, 0], [0.15, 1.2], [0.35, 1], [0.7, 1], [0.71, 0.6], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  },
];

export default defineEffect({
  id: 'shield/recharge',
  style: 'toon',
  taxonomy: { role: 'shield', attach: ['unit'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'pc' },
  duration: 1.4,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: PULSE },
    { name: 'impact', start: PULSE, end: 0.64 },
    { name: 'hold', start: 0.64, end: 0.9 },
    { name: 'dissipation', start: 0.9, end: 1.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: Object.fromEntries(emitters.map((e) => [e.id, g[e.id]!])) }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
});
