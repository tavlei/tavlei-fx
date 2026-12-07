// smoke_cloud/dust_trail, toon (earth; basic): a dust plume kicked up behind a rider. Travel: the kick point runs from
// `from` to `to` and lays a stream of fat lobed puffs behind it, each popping in over-size and settling (a dark shadow
// lobe under a lighter lobe: two flat bands, the toon shading) while small grit stars hop off backward. Impact: the rider
// skids to a stop and throws one bigger puff burst. Linger and dissipation: the plume hangs, swells a little and its
// lobes shrink away in the order they were laid, the oldest first. Low saturation, simple silhouette (basic tier).
// Alpha-blended flat bands throughout, so it reads on dark and light backgrounds alike. Numbers are art, tuned by eye
// on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const EARTH: Palette = ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

const TRAVEL = 0.8;
const IMPACT = 0.12;

const gradients = (p: Palette): Record<string, Gradient> => ({
  shade: bandsAt([[0, p[1], 1]]),
  dust: bandsAt([[0, p[4], 1], [0.12, p[3], 1], [0.86, p[2], 1]]),
  grit: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 1]]),
  skid_shade: bandsAt([[0, p[1], 1]]),
  skid: bandsAt([[0, p[4], 1], [0.12, p[3], 1], [0.86, p[2], 1]]),
});

/** Kick: a fast pop to over-size, settle, a slow swell while hanging, then the lobes shrink away (toon dissipation). */
const PUFF: [number, number][] = [[0, 0.15], [0.07, 1.2], [0.16, 1], [0.6, 1.3], [1, 0.55]];

/** The trail: puffs laid in world space along the kick point's path, kicked back and a little up. */
const trail = (id: string, size: Emitter['size'], up: number, life: Emitter['lifetime'], order: number): Emitter => ({
  id, phase: 'travel', anchor: 'projectile', loop: false, maxParticles: 40,
  lifetime: life, speed: [0.1, 0.3], size, rate: 30, bursts: [{ time: 0, count: 2 }],
  shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [-0.3, up, 0], rotation: [0, 360],
  colorOverLifetime: [], sizeOverLifetime: PUFF,
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order },
});

/** The skid: one bigger burst where the rider stops, thrown back and up. */
const skid = (id: string, size: Emitter['size'], speed: Emitter['speed'], life: Emitter['lifetime'], order: number): Emitter => ({
  id, phase: 'impact', anchor: 'projectile', loop: false, maxParticles: 10,
  lifetime: life, speed, size, rate: 0, bursts: [{ time: 0, count: 7 }],
  shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [-0.5, 0.3, 0], rotation: [0, 360],
  colorOverLifetime: [], sizeOverLifetime: PUFF,
  render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order },
});

const emitters: Emitter[] = [
  // Shadow lobes first, light lobes over them (the light ones ride a little higher, so a dark lower rim shows).
  // The shadow (outline) lobes outlive the light ones, so the plume thins to its dark band last.
  trail('shade', [0.34, 0.44], 0.3, [1.85, 1.95], 1),
  skid('skid_shade', [0.46, 0.56], [0.3, 0.55], [1.75, 1.85], 1),
  trail('dust', [0.26, 0.34], 0.42, [1.75, 1.88], 2),
  skid('skid', [0.36, 0.44], [0.22, 0.45], [1.62, 1.75], 2),
  {
    // Grit: small stars hop off the kick point backward and fall, shrinking out.
    id: 'grit', phase: 'travel', anchor: 'projectile', loop: false, maxParticles: 16,
    lifetime: [0.35, 0.5], speed: [0.3, 0.6], size: [0.15, 0.2], rate: 16, bursts: [],
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [-1.3, 1.5, 0], gravity: 9.8, rotation: [0, 360],
    colorOverLifetime: [],
    sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  },
];

const EL = { earth: gradients(EARTH) };

export default defineEffect({
  id: 'smoke_cloud/dust_trail',
  style: 'toon',
  taxonomy: { role: 'smoke_cloud', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 2.75,
  seed: 1,
  phases: [
    { name: 'travel', start: 0, end: TRAVEL },
    { name: 'impact', start: TRAVEL, end: TRAVEL + IMPACT },
    { name: 'linger', start: TRAVEL + IMPACT, end: 1.8 },
    { name: 'dissipation', start: 1.8, end: 2.75 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'earth',
  elements: { earth: { gradients: EL.earth } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: EL.earth[e.id]! })),
});
