// status/stun, toon, neutral: a stunned unit. Loop: dizzy stars around the head: each star is thrown up from the body, hangs at head height
// (hidden until it gets there), twinkles and pops away; a dark and a light star layer so they read on any background.
// Proc: a hit flash (six-ray burst) with a hard ring and a hit-stop. Outro: the stars scatter and fall.
// Numbers are art, tuned by eye on the render sheets. Alpha-blended flat bands (dark mid band as the silhouette, lighter
// band on top) so it reads on light and dark backgrounds; additive only for a faint glow.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml ramp of neutral, dark to light. */
const P = ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'] as const;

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

/** Stars start at the body and are hidden while they climb: gravity brings them to rest about 0.8 m up (head height),
 * where they show for the middle of their life. */
const HEAD_V = 3.6;
const HEAD_G = 8;
const star = (id: string, size: [number, number], rate: number, color: string, band2: string): Emitter => ({
  id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 40,
  lifetime: 0.9, speed: 0, size, rate, bursts: [{ time: 0, count: 3 }],
  shape: { type: 'circle', radius: 0.5 }, space: 'world', velocity: [0, HEAD_V, 0], gravity: HEAD_G, rotation: [-20, 20],
  colorOverLifetime: bandsAt([[0, color, 1], [0.5, band2, 1]]),
  sizeOverLifetime: [[0, 0], [0.24, 0], [0.34, 1.15], [0.42, 1], [0.56, 1], [0.66, 0]],
  render: flat('billboard', 'star'),
});
const emitters: Emitter[] = [
  star('stars_dark', [0.3, 0.4], 24, P[1], P[1]),
  star('stars_light', [0.18, 0.26], 20, P[3], P[2]),
  {
    // Outro: the stars let go and fall.
    id: 'outro_stars', phase: 'outro', anchor: 'source', loop: false, maxParticles: 8,
    lifetime: [0.4, 0.55], speed: [0.5, 1.2], size: [0.2, 0.28], rate: 0, bursts: [{ time: 0, count: 6 }],
    shape: { type: 'circle', radius: 0.4 }, space: 'world', velocity: [0, 0.8, 0], gravity: 8, rotation: [-30, 30],
    colorOverLifetime: bandsAt([[0, P[1], 1], [0.6, P[1], 0.7]]),
    sizeOverLifetime: [[0, 1], [0.8, 0.8], [1, 0]],
    render: flat('billboard', 'star'),
  },
  {
    // Proc: ring snaps out (dark band so it reads on light backgrounds), flash burst on top, sparks.
    id: 'proc_ring', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.34, speed: 0, size: 1.3, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, P[2], 1], [0.4, P[1], 0.8], [0.75, P[1], 0.4]]),
    sizeOverLifetime: [[0, 0.3], [0.3, 1.1], [1, 1.2]],
    render: flat('billboard', 'ring_hard'),
  },
  {
    id: 'proc_flash_dark', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.2, speed: 0, size: 0.95, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', rotation: [0, 0],
    colorOverLifetime: bandsAt([[0, P[1], 1], [0.6, P[1], 0.7]]),
    sizeOverLifetime: [[0, 0.5], [0.25, 1.15], [1, 1]],
    render: flat('billboard', 'flash'),
  },
  {
    id: 'proc_flash', phase: 'proc', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.16, speed: 0, size: 0.6, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, P[2], 1], [0.6, P[2], 0.7]]),
    sizeOverLifetime: [[0, 0.5], [0.25, 1.15], [1, 1]],
    render: flat('billboard', 'flash'),
  },
  {
    id: 'proc_sparks', phase: 'proc', anchor: 'source', loop: false, maxParticles: 8,
    lifetime: [0.3, 0.4], speed: [2, 3], size: [0.12, 0.17], rate: 0, bursts: [{ time: 0, count: 6 }],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', gravity: 3, rotation: [-15, 15],
    colorOverLifetime: bandsAt([[0, P[3], 1], [0.5, P[2], 1], [0.8, P[1], 1]]),
    sizeOverLifetime: [[0, 0.5], [0.15, 1.2], [1, 0]],
    render: flat('billboard', 'star'),
  },
];

export default defineEffect({
  id: 'status/stun',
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
  defaultElement: 'neutral',
  elements: { neutral: { gradients: {} } },
  materials: { soft: { nodes: [{ node: 'soft', distance: 0.25 }] } },
  feel: { hitstop: { seconds: 0.06 } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: anchor(e.colorOverLifetime) })),
});
