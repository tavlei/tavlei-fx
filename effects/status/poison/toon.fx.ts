// status/poison, toon, poison: a poisoned unit. Loop: a low green mist of flat lobed puffs around the body, bubbles that rise and
// wobble, drips that fall off the body. Proc: a green puff pops out with a hard ring. Outro: the mist thins out.
// Numbers are art, tuned by eye on the render sheets. Alpha-blended flat bands (dark mid band as the silhouette, lighter
// band on top) so it reads on light and dark backgrounds; additive only for a faint glow.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml ramp of poison, dark to light. */
const P = ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'] as const;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** Fade in, hold, fade out (alpha only; colour is a hard band). */
const fade = (color: string, a: number, inn = 0.15, out = 0.6, color2 = color): Gradient => [
  { t: 0, color, a: 0 }, { t: inn, color, a }, { t: out, color: color2, a }, { t: 1, color: color2, a: 0 },
];
/** The tint fallback (other elements) maps each gradient's own luma range onto the element ramp, so a one-colour layer
 * would turn the brightest stop. Two invisible anchor keys (darkest and lightest ramp stop, alpha 0) pin the range. */
const anchor = (g: Gradient): Gradient => [
  { t: 0, color: P[0], a: 0 }, { t: 0.001, color: P[4], a: 0 },
  ...g.map((k) => ({ ...k, t: Math.round((0.002 + k.t * 0.998) * 1e4) / 1e4 })),
];

const LOOP_END = 1.8;
const END = 2.4;
const flat = (mode: 'billboard' | 'stretched' | 'horizontal', texture: 'disc' | 'ring_hard' | 'puff' | 'star' | 'streak' | 'soft_circle' | 'flash', blend: 'alpha' | 'additive' = 'alpha', stretch?: number) =>
  ({ mode, texture, blend, intensity: 1, ...(stretch ? { stretch } : {}), ...(texture === 'puff' ? { material: 'soft' } : {}) }) as Emitter['render'];

const emitters: Emitter[] = [
  {
    // Mist: flat lobed puffs, dark green silhouette band, a lighter band on top of it.
    id: 'mist', phase: 'loop', anchor: 'source', loop: true, maxParticles: 20,
    lifetime: [1.0, 1.3], speed: 0, size: [0.5, 0.7], rate: 7, bursts: [{ time: 0, count: 4 }],
    shape: { type: 'sphere', radius: 0.55 }, space: 'world', velocity: [0, 0.35, 0], rotation: [0, 360],
    noise: { strength: 0.2, frequency: 1, scrollSpeed: 0.4, octaves: 1 },
    colorOverLifetime: fade(P[1], 0.6, 0.2, 0.55, P[1]),
    sizeOverLifetime: [[0, 0.6], [0.25, 1], [1, 1.25]],
    render: flat('billboard', 'puff'),
  },
  {
    id: 'mist_light', phase: 'loop', anchor: 'source', loop: true, maxParticles: 12,
    lifetime: [0.8, 1.0], speed: 0, size: [0.3, 0.4], rate: 5, bursts: [],
    shape: { type: 'sphere', radius: 0.55 }, space: 'world', velocity: [0, 0.45, 0], rotation: [0, 360],
    noise: { strength: 0.2, frequency: 1, scrollSpeed: 0.4, octaves: 1 },
    colorOverLifetime: fade(P[2], 0.8, 0.2, 0.5, P[2]),
    sizeOverLifetime: [[0, 0.6], [0.3, 1], [1, 1.1]],
    render: flat('billboard', 'puff'),
  },
  {
    // Bubbles: filled discs, bright rim ring on top; they rise and wobble, then pop (shrink to nothing).
    id: 'bubbles', phase: 'loop', anchor: 'source', loop: true, maxParticles: 20,
    lifetime: [0.8, 1.1], speed: 0, size: [0.18, 0.28], rate: 7, bursts: [],
    shape: { type: 'sphere', radius: 0.5 }, space: 'world', velocity: [0, 0.6, 0],
    noise: { strength: 0.5, frequency: 1.6, scrollSpeed: 1, octaves: 1 },
    colorOverLifetime: bandsAt([[0, P[2], 1], [0.7, P[3], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1], [0.85, 1], [1, 1.5]],
    render: flat('billboard', 'ring_hard'),
  },
  {
    id: 'bubbles_dark', phase: 'loop', anchor: 'source', loop: true, maxParticles: 16,
    lifetime: [0.8, 1.1], speed: 0, size: [0.12, 0.18], rate: 6, bursts: [],
    shape: { type: 'sphere', radius: 0.5 }, space: 'world', velocity: [0, 0.5, 0],
    noise: { strength: 0.5, frequency: 1.6, scrollSpeed: 1, octaves: 1 },
    colorOverLifetime: bandsAt([[0, P[1], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1], [0.85, 1], [1, 0]],
    render: flat('billboard', 'disc'),
  },
  {
    // Drips: short teardrop streaks that fall off the body.
    id: 'drips', phase: 'loop', anchor: 'source', loop: true, maxParticles: 10,
    lifetime: [0.45, 0.6], speed: 0, size: [0.09, 0.12], rate: 5, bursts: [],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0, -0.4, 0], gravity: 5,
    colorOverLifetime: bandsAt([[0, P[2], 1], [0.6, P[1], 1]]),
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0.1]],
    render: { ...flat('stretched', 'disc', 'alpha', 0.08) },
  },
  {
    // Outro: a few puffs ride off as the poison wears away.
    id: 'outro_puff', phase: 'outro', anchor: 'source', loop: false, maxParticles: 8,
    lifetime: [0.5, 0.6], speed: 0, size: [0.4, 0.5], rate: 0, bursts: [{ time: 0.02, count: 5 }],
    shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0, 0.7, 0], rotation: [0, 360],
    colorOverLifetime: fade(P[1], 0.5, 0.1, 0.4, P[0]),
    sizeOverLifetime: [[0, 0.8], [1, 1.3]],
    render: flat('billboard', 'puff'),
  },
  {
    // Proc: a hard ring and a fat green puff burst.
    id: 'proc_ring', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.36, speed: 0, size: 1.8, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, P[3], 1], [0.4, P[2], 0.7], [0.75, P[1], 0.35]]),
    sizeOverLifetime: [[0, 0.3], [0.3, 1.1], [1, 1.2]],
    render: flat('billboard', 'ring_hard'),
  },
  {
    id: 'proc_puff', phase: 'proc', anchor: 'source', loop: false, maxParticles: 10,
    lifetime: [0.45, 0.6], speed: [0.5, 1.2], size: [0.4, 0.55], rate: 0, bursts: [{ time: 0, count: 7 }],
    shape: { type: 'sphere', radius: 0.15 }, space: 'world', rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, P[2], 1], [0.35, P[1], 0.9], [0.75, P[0], 0.5]]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1.25], [0.4, 1], [1, 1.2]],
    render: flat('billboard', 'puff'),
  },
  {
    id: 'proc_sparks', phase: 'proc', anchor: 'source', loop: false, maxParticles: 8,
    lifetime: [0.3, 0.4], speed: [2, 3], size: [0.1, 0.15], rate: 0, bursts: [{ time: 0, count: 6 }],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', gravity: 3, rotation: [-15, 15],
    colorOverLifetime: bandsAt([[0, P[4], 1], [0.5, P[3], 1], [0.8, P[2], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [1, 0]],
    render: flat('billboard', 'star'),
  },
];

export default defineEffect({
  id: 'status/poison',
  style: 'toon',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'loop', start: 0, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
    { name: 'proc', start: 0, end: 0.6 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: { poison: { gradients: {} } },
  materials: { soft: { nodes: [{ node: 'soft', distance: 0.25 }] } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: anchor(e.colorOverLifetime) })),
});
