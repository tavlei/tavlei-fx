// impact_surface/snow, toon (ice): a shot hitting snow. A white powder burst of lobed puffs (blue-grey shade lobes
// behind, white lobes in front) pops up with a scale pop and drifts slowly up and sideways, a few round snow clumps
// (outlined) are thrown out, fall back and settle, a small flat ring of snow kicks out, and a soft blue hole with a pale
// rim stays on the ground after the powder is gone. Basic tier: small, low saturation. Rendered from the elevated rig
// view so the hole reads. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of ice, dark to light. */
const ICE: Palette = ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'];
const p = ICE;
/** Blue-grey shade for the powder's back lobes (ice mid toned down toward grey for the basic tier). */
const SHADE = '#6390ac';

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', ...o,
  };
}
type Tex = 'disc' | 'ring_hard' | 'puff';
const sprite = (texture: Tex, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const flat = (texture: Tex, order: number) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const ground = { plane: 'ground' as const, bounce: 0.1, dampen: 0.8, lifetimeLoss: 0 };

const DUR = 1.3;
const HOLE: [number, number][] = [[0, 0.3], [0.05, 1.12], [0.1, 0.95], [0.15, 1], [0.8, 1], [1, 0.3]];
/** Powder lobes: pop with overshoot, swell slowly as they drift, shrink away at the end. */
const POWDER: [number, number][] = [[0, 0.3], [0.1, 1.15], [0.2, 0.95], [0.7, 1.1], [1, 0]];

const emitters: Emitter[] = [
  // The hole: pale rim, soft blue hollow on top, outlasting the powder.
  em({
    id: 'hole_rim', phase: 'impact', lifetime: DUR, size: 1.15, rotation: 10,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.3, SHADE, 0.85], [0.85, SHADE, 0.45]]), sizeOverLifetime: HOLE, render: flat('puff', -2),
  }),
  em({
    id: 'hole', phase: 'impact', lifetime: DUR, size: 0.72, rotation: 40,
    colorOverLifetime: bandsAt([[0, p[1], 1], [0.6, p[1], 0.75], [0.85, p[1], 0.4]]), sizeOverLifetime: HOLE, render: flat('puff', -1),
  }),
  // Kick ring: a flat ring of snow flicks out over the ground and thins.
  em({
    id: 'kick', phase: 'impact', lifetime: 0.3, size: 1.5,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 0.9], [0.7, SHADE, 0.6]]), sizeOverLifetime: [[0, 0.25], [0.35, 0.85], [1, 1.05]], render: flat('ring_hard', -1),
  }),
  // Powder: shade lobes behind, white lobes in front; they burst up and drift slowly.
  em({
    id: 'powder_shade', phase: 'impact', lifetime: [0.9, 1.1], size: [0.48, 0.6], speed: [0.35, 0.7], maxParticles: 8,
    bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0.2, 1.3, 0], gravity: 1.8, rotation: [0, 360],
    noise: { strength: 0.15, frequency: 0.8, scrollSpeed: 0.4, octaves: 1 },
    colorOverLifetime: bandsAt([[0, SHADE, 1], [0.6, SHADE, 0.8]]), sizeOverLifetime: POWDER, render: sprite('puff', 0),
  }),
  em({
    id: 'powder', phase: 'impact', lifetime: [0.85, 1.05], size: [0.38, 0.5], speed: [0.35, 0.7], maxParticles: 8,
    bursts: [{ time: 0.02, count: 6 }], shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0.2, 1.35, 0], gravity: 1.8, rotation: [0, 360],
    noise: { strength: 0.15, frequency: 0.8, scrollSpeed: 0.4, octaves: 1 },
    colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.15, p[4], 1], [0.4, p[3], 1], [0.6, SHADE, 1]]), sizeOverLifetime: POWDER, render: sprite('puff', 1),
  }),
  // Clumps: round snow lumps, outlined, thrown out; they fall back and settle.
  em({
    id: 'clumps_back', phase: 'impact', lifetime: [0.6, 0.75], size: [0.17, 0.21], speed: [0.9, 1.4], maxParticles: 6,
    bursts: [{ time: 0, count: 5 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 2.6, 0], gravity: 9,
    collision: ground, colorOverLifetime: bandsAt([[0, p[1], 1]]), sizeOverLifetime: [[0, 0.5], [0.1, 1.15], [0.2, 1], [0.8, 1], [1, 0]], render: sprite('disc', 2),
  }),
  em({
    id: 'clumps', phase: 'impact', lifetime: [0.6, 0.75], size: [0.12, 0.15], speed: [0.9, 1.4], maxParticles: 6,
    bursts: [{ time: 0, count: 5 }], shape: { type: 'sphere', radius: 0.05 }, space: 'world', velocity: [0, 2.6, 0], gravity: 9,
    collision: ground, colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]), sizeOverLifetime: [[0, 0.5], [0.1, 1.15], [0.2, 1], [0.8, 1], [1, 0]], render: sprite('disc', 3),
  }),
];

export default defineEffect({
  id: 'impact_surface/snow',
  style: 'toon',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: DUR,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.08 },
    { name: 'linger', start: 0.08, end: 0.8 },
    { name: 'dissipation', start: 0.8, end: DUR },
  ],
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: { ice: { gradients: Object.fromEntries(emitters.map((e) => [e.id, e.colorOverLifetime])) } },
  emitters,
  feel: { shake: [{ phase: 'impact', amplitude: 0.015, frequency: 25, seconds: 0.08 }] },
  rigView: 'elevated',
});
