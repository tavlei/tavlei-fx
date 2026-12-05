// chain/lightning, toon, lightning: one hop of a chain bolt from `from` to `to`. A short charge crackles at the caster,
// then a jagged bolt shoots across (a dense stream of flat discs behind a fast head, bent by a spatial noise field so it
// zigzags and re-forms every frame) in three flat bands: dark violet outline, blue body, near-white core. On arrival a
// star flash, a hard ring and spark stars fire; the bolt breaks up into crackle. Saturated (damage tier), alpha blended
// so the dark outline reads on light backgrounds. Numbers are art, tuned by eye on the render sheets.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of lightning, dark to light. */
const L: Palette = ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}

/** Bolt: the projectile head drops flat streak blades along its path (they stay where they land), each turned a random
 * way; overlapping blades read as one jagged zigzag. Three sizes stacked: dark blue silhouette, blue body, light core. */
const bolt = (id: string, size: [number, number], color: string, rate: number, rot: number): Emitter => ({
  id, phase: 'travel', anchor: 'projectile', loop: true, maxParticles: 60,
  lifetime: [0.32, 0.38], speed: 0, size, rate, bursts: [{ time: 0, count: 1 }],
  shape: { type: 'sphere', radius: 0.05 }, space: 'world', rotation: [-rot, rot],
  colorOverLifetime: bandsAt([[0, color, 1], [0.75, color, 0.8]]),
  sizeOverLifetime: [[0, 1.1], [0.6, 1], [1, 0.2]],
  render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
});

const emitters: Emitter[] = [
  {
    // Anticipation: crackle star at the caster, quick pop.
    id: 'charge', phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 2,
    lifetime: 0.16, speed: 0, size: 0.7, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, L[3], 1], [0.5, L[2], 1], [0.8, L[1], 0.8]]),
    sizeOverLifetime: [[0, 0.3], [0.6, 1.2], [1, 0.9]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'charge_ring', phase: 'anticipation', anchor: 'source', loop: false, maxParticles: 2,
    lifetime: 0.16, speed: 0, size: 0.9, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, L[3], 1], [0.6, L[2], 0.5]]),
    sizeOverLifetime: [[0, 0.3], [0.5, 1.1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  bolt('bolt_outline', [0.68, 0.82], L[1], 110, 75),
  bolt('bolt', [0.36, 0.46], L[2], 110, 75),
  bolt('bolt_core', [0.2, 0.28], L[4], 110, 75),
  {
    // Fork sparks: stars thrown off the bolt head.
    id: 'forks', phase: 'travel', anchor: 'projectile', loop: true, maxParticles: 30,
    lifetime: [0.12, 0.2], speed: [0.6, 1.4], size: [0.12, 0.2], rate: 60, bursts: [],
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', rotation: [-30, 30],
    colorOverLifetime: bandsAt([[0, L[3], 1], [0.5, L[2], 1], [0.8, L[1], 0.8]]),
    sizeOverLifetime: [[0, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Impact: dark flash burst, light flash on top, ring, sparks.
    id: 'flash_dark', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.3, speed: 0, size: 1.5, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, L[2], 1], [0.6, L[1], 0.6]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1.15], [1, 1]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'flash', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.14, speed: 0, size: 0.95, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, L[4], 1], [0.6, L[3], 0.9]]),
    sizeOverLifetime: [[0, 0.4], [0.3, 1.15], [1, 1]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'ring', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.32, speed: 0, size: 1.15, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, L[3], 1], [0.4, L[2], 0.8], [0.75, L[2], 0.4]]),
    sizeOverLifetime: [[0, 0.3], [0.3, 1.1], [1, 1.2]],
    render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Arc flicker at the contact point: thin blades snap out in random directions over two waves.
    id: 'arcs', phase: 'impact', anchor: 'target', loop: false, maxParticles: 12,
    lifetime: [0.08, 0.12], speed: [0.5, 1.2], size: [0.45, 0.7], rate: 0, bursts: [{ time: 0, count: 5 }, { time: 0.07, count: 5 }],
    shape: { type: 'sphere', radius: 0.05 }, space: 'world', rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, L[3], 1], [0.4, L[2], 1], [0.7, L[1], 0.9]]),
    sizeOverLifetime: [[0, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'sparks', phase: 'impact', anchor: 'target', loop: false, maxParticles: 14,
    lifetime: [0.3, 0.45], speed: [1.0, 1.7], size: [0.14, 0.2], rate: 0, bursts: [{ time: 0, count: 10 }],
    shape: { type: 'sphere', radius: 0.12 }, space: 'world', gravity: 3, rotation: [-20, 20],
    colorOverLifetime: bandsAt([[0, L[3], 1], [0.4, L[2], 1], [0.75, L[2], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Dissipation: the bolt's afterglow breaks into a few slow crackle discs around the target.
    id: 'crackle', phase: 'dissipation', anchor: 'target', loop: false, maxParticles: 10,
    lifetime: [0.2, 0.3], speed: [0.2, 0.7], size: [0.1, 0.16], rate: 0, bursts: [{ time: 0, count: 4 }, { time: 0.1, count: 3 }],
    shape: { type: 'sphere', radius: 0.25 }, space: 'world', 
    colorOverLifetime: bandsAt([[0, L[2], 0.9], [0.6, L[2], 0.5]]),
    sizeOverLifetime: [[0, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'chain/lightning',
  style: 'toon',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.0,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.16 },
    { name: 'travel', start: 0.16, end: 0.4 },
    { name: 'impact', start: 0.4, end: 0.6 },
    { name: 'dissipation', start: 0.6, end: 1.0 },
  ],
  motion: { kind: 'straight' },
  defaultElement: 'lightning',
  elements: { lightning: { gradients: {} } },
  emitters,
});
