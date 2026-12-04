// slash/arc, toon: a sword swing in front of the caster, aimed at the target. A glint on the blade winds up, then a
// crescent of three stacked flat bands (dark backing, element band, white edge) pops out, holds for a few frames and
// is cut away by a scrolling stepped dissolve. Sparks fly off along the swing with short trails, a few dust puffs
// drift. Numbers are art, tuned by eye on the rig sheets (T16); none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient, MeshRef } from '../../../spec/src/fxir';
import { bands, bandsAt, FIRE, PHYSICAL, type Palette } from '../../_lib/toon';

const DUST = '#a08c7a';

const gradients = (p: Palette): Record<string, Gradient> => ({
  glint: bandsAt([[0, '#ffffff', 1], [0.5, p[4], 1]]),
  blade_back: bands([[p[0], 0.9]]),
  blade: bandsAt([[0, p[3], 1], [0.5, p[2], 1]]),
  edge: bandsAt([[0, '#ffffff', 1], [0.4, p[4], 1]]),
  sparks: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]]),
  dust: bandsAt([[0, DUST, 0.9], [0.5, p[1], 0.8]]),
});

/** The swing plane: the crescent mesh lies in XZ around +X; stand it up and tilt it into a diagonal cut. */
const SWING: [[number, number], [number, number], [number, number]] = [[90, 90], [-35, -35], [0, 0]];
const crescent = (radius: number, width: number, arc: number): MeshRef => ({ procedural: 'crescent', radius, width, arc, segments: 32 });
const POP: [number, number][] = [[0, 0.75], [0.12, 1.06], [0.4, 1], [1, 1.04]];

const blade = (id: string, mesh: MeshRef, lifetime: number, blend: 'alpha' | 'additive', material?: string): Emitter => ({
  id, phase: 'impact', anchor: 'source', aim: true, loop: false, maxParticles: 1,
  lifetime, speed: 0, size: 0.82, rate: 0, bursts: [{ time: 0, count: 1 }],
  rotation3d: SWING,
  shape: { type: 'point' }, space: 'local',
  colorOverLifetime: [],
  sizeOverLifetime: POP,
  render: { mode: 'mesh', mesh, texture: 'disc', blend, intensity: 1, ...(material ? { material } : {}) },
});

const emitters: Emitter[] = [
  {
    // anticipation: a glint where the blade starts
    id: 'glint', phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.07, speed: 0, size: 0.45, rotation: [0, 45], rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.3], [0.6, 1.1], [1, 0.6]],
    render: { mode: 'billboard', texture: 'star', blend: 'additive', intensity: 1.5 },
  },
  blade('blade_back', crescent(1.16, 0.56, 170), 0.36, 'alpha', 'cut'),
  blade('blade', crescent(1.12, 0.44, 160), 0.34, 'alpha', 'cut'),
  blade('edge', crescent(1.12, 0.16, 150), 0.2, 'alpha'),
  {
    // sparks thrown off along the swing, short trails
    id: 'sparks', phase: 'impact', anchor: 'source', aim: true, loop: false, maxParticles: 12,
    lifetime: [0.25, 0.4], speed: [2.5, 4], size: [0.05, 0.07], rate: 0, bursts: [{ time: 0.02, count: 8 }],
    shape: { type: 'sphere', radius: 0.75 }, space: 'world',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [1, 0.4]],
    gravity: 4,
    trail: { lifetime: 0.35, width: [[0, 1], [1, 0]], colorOverTrail: bands([['#ffffff', 1]]), minVertexDistance: 0 },
    render: { mode: 'billboard', texture: 'disc', blend: 'additive', intensity: 1.6 },
  },
  {
    id: 'dust', phase: 'linger', anchor: 'source', loop: false, maxParticles: 4,
    lifetime: [0.3, 0.4], speed: [0.3, 0.5], size: [0.22, 0.3], rotation: [0, 360], rate: 0, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'sphere', radius: 0.8 }, space: 'world',
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0]],
    velocity: [0, 0.3, 0],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  },
];

const build = (p: Palette) => {
  const g = gradients(p);
  return { g, emitters: emitters.map((e) => ({ ...e, colorOverLifetime: g[e.id]! })) };
};
const physical = build(PHYSICAL);

export default defineEffect({
  id: 'slash/arc',
  style: 'toon',
  taxonomy: { role: 'slash', attach: ['caster', 'direction'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 0.7,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.05 },
    { name: 'impact', start: 0.05, end: 0.2 },
    { name: 'linger', start: 0.2, end: 0.42 },
    { name: 'dissipation', start: 0.42, end: 0.7 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: { physical: { gradients: physical.g }, fire: { gradients: gradients(FIRE) } },
  emitters: physical.emitters,
  materials: {
    // the blade is cut away from one tip to the other: noise scrolls along the arc (u), stepped dissolve, dark edge
    cut: {
      nodes: [
        { node: 'noise', scale: 0.5, scroll: [2, 0], octaves: 1, seed: 4 },
        { node: 'dissolve', from: 0, to: 0.95, edge: 0.06, edgeColor: '#2a2420' },
      ],
    },
  },
  lights: [
    { id: 'swing_light', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 6], [1, 0]], range: 3 },
  ],
  feel: { hitstop: { seconds: 0.05 } },
});
