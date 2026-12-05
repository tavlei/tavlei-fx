// heal/burst, toon, holy: health comes back. Two flat rings spread on the ground at the feet, a column of flat motes
// and sparkle stars lifts off the body (soft and rising, never falling, so it never reads as damage), a faint glow
// breathes once. Defensive tier: muted colours, one warm hue. Motes are alpha blended with a dark gold band so they read
// on light backgrounds. Numbers are art, tuned by eye on the render sheets.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of holy, dark to light. */
const HOLY: Palette = ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'];

/** Defensive tier = low saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}
const p = HOLY;
const m = (i: number, k = 0.25) => mute(p[i]!, k);

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** The tint fallback (other elements) maps each gradient's own luma range onto the element ramp, so a one-colour layer
 * would turn the brightest stop. Two invisible anchor keys (darkest and lightest ramp stop, alpha 0) pin the range. */
const anchor = (g: Gradient): Gradient => [
  { t: 0, color: p[0], a: 0 }, { t: 0.001, color: p[4], a: 0 },
  ...g.map((k) => ({ ...k, t: Math.round((0.002 + k.t * 0.998) * 1e4) / 1e4 })),
];

const emitters: Emitter[] = [
  {
    // Pad: a flat translucent gold disc on the ground under the rings (alpha, so it reads on light ground too).
    id: 'glow', phase: 'impact', anchor: 'target', loop: false, maxParticles: 1,
    lifetime: 0.9, speed: 0, size: 2.2, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [{ t: 0, color: m(1), a: 0 }, { t: 0.15, color: m(1), a: 0.35 }, { t: 0.6, color: m(1), a: 0.25 }, { t: 1, color: m(1), a: 0 }],
    sizeOverLifetime: [[0, 0.4], [0.3, 1], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Ground rings: thin hard rings spread at the feet; dark gold first band keeps them readable on light ground.
    id: 'ring', phase: 'impact', anchor: 'target', loop: false, maxParticles: 2,
    lifetime: 0.7, speed: 0, size: 2.6, rate: 0, bursts: [{ time: 0, count: 1 }, { time: 0.18, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: bandsAt([[0, m(2), 1], [0.45, m(1), 0.8], [0.75, m(1), 0.4]]),
    sizeOverLifetime: [[0, 0.2], [0.3, 1.1], [1, 1.2]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  {
    // Motes: dark gold discs under (silhouette), they lift off the body in a column and shrink as they rise.
    id: 'motes_dark', phase: 'impact', anchor: 'target', loop: false, maxParticles: 24,
    lifetime: [0.8, 1.1], speed: 0, size: [0.26, 0.38], rate: 0,
    bursts: [{ time: 0.02, count: 5 }, { time: 0.15, count: 5 }, { time: 0.3, count: 5 }, { time: 0.45, count: 4 }],
    shape: { type: 'circle', radius: 0.5 }, space: 'world', velocity: [0, 1.5, 0],
    noise: { strength: 0.3, frequency: 1.2, scrollSpeed: 0.8, octaves: 1 },
    colorOverLifetime: bandsAt([[0, m(1), 1], [0.7, m(1, 0.2), 0.7]]),
    sizeOverLifetime: [[0, 0.2], [0.15, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    id: 'motes', phase: 'impact', anchor: 'target', loop: false, maxParticles: 24,
    lifetime: [0.8, 1.1], speed: 0, size: [0.14, 0.22], rate: 0,
    bursts: [{ time: 0.05, count: 4 }, { time: 0.2, count: 4 }, { time: 0.35, count: 4 }, { time: 0.5, count: 3 }],
    shape: { type: 'circle', radius: 0.5 }, space: 'world', velocity: [0, 1.7, 0],
    noise: { strength: 0.3, frequency: 1.2, scrollSpeed: 0.8, octaves: 1 },
    colorOverLifetime: bandsAt([[0, m(2), 1], [0.8, m(1), 0.6]]),
    sizeOverLifetime: [[0, 0.2], [0.15, 1], [0.7, 0.8], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
  {
    // Sparkles: four-point stars twinkle as they rise.
    id: 'sparkles', phase: 'impact', anchor: 'target', loop: false, maxParticles: 16,
    lifetime: [0.5, 0.8], speed: 0, size: [0.28, 0.4], rate: 0,
    bursts: [{ time: 0.1, count: 3 }, { time: 0.25, count: 3 }, { time: 0.4, count: 3 }, { time: 0.55, count: 3 }],
    shape: { type: 'circle', radius: 0.55 }, space: 'world', velocity: [0, 1.2, 0], rotation: [-15, 15],
    colorOverLifetime: bandsAt([[0, m(3), 1], [0.5, m(2), 1], [0.8, m(1), 0.8]]),
    sizeOverLifetime: [[0, 0], [0.2, 1.25], [0.6, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  {
    // Dissipation: a last few slow motes drift up and out, dimmer and smaller than the burst.
    id: 'drift', phase: 'dissipation', anchor: 'target', loop: false, maxParticles: 10,
    lifetime: [0.6, 0.9], speed: 0, size: [0.08, 0.12], rate: 0, bursts: [{ time: 0, count: 4 }, { time: 0.2, count: 3 }],
    shape: { type: 'circle', radius: 0.5 }, space: 'world', velocity: [0, 0.8, 0],
    colorOverLifetime: bandsAt([[0, m(2, 0.35), 0.8], [0.6, m(1, 0.2), 0.5]]),
    sizeOverLifetime: [[0, 0.5], [0.2, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  },
];

export default defineEffect({
  id: 'heal/burst',
  style: 'toon',
  taxonomy: { role: 'heal', attach: ['unit'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'mobile' },
  duration: 1.8,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 1.0 },
    { name: 'dissipation', start: 1.0, end: 1.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: { holy: { gradients: {} } },
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: anchor(e.colorOverLifetime) })),
});
