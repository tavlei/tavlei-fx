// magic_circle/summon, toon, arcane: a summoning glyph. Like the ground circle (8-point star glyph, backing disc, rings),
// but it also sends flat rings rising off the glyph like slices of a column, with bigger rune glints, and snaps out a
// shock ring on the intro. Original ground-circle note: a glyph on the ground under a cast. Intro: the circle pops out past full size.
// Loop: a dark backing disc (keeps the glyph readable on light ground), two hard rings, an eight-point star glyph and a
// small hub, with sparks rising. Outro: the glyph shrinks away and fades. Defensive tier: muted colours, one hue.
// Loop layers are short overlapping particles whose linear fades sum to a constant, so the loop seams.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp of arcane, dark to light. */
const ARCANE: Palette = ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'];

/** Defensive tier = low saturation: mixes a colour `k` of the way toward its own grey (luma). */
function mute(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return '#' + c.map((v) => Math.round(v + (g - v) * k).toString(16).padStart(2, '0')).join('');
}

const INTRO = 0.45;
const LOOP_END = 1.65;
const END = 2.35;
const PERIOD = 0.4;
const LIFE = 0.5;
const FADE = (LIFE - PERIOD) / LIFE;
/** Alpha blended: a fully opaque new particle fades in over the old one and the old one then ends underneath it, so the
 * layer never dips (two half-faded alpha layers would). Layers are opaque (a = 1); the backing is a pre-mixed dark. */
const steady = (color: string, a: number): Gradient => [
  { t: 0, color, a: 0 }, { t: FADE, color, a }, { t: 1, color, a },
];

const p = ARCANE;
/** The tint fallback (other elements) maps each gradient's own luma range onto the element ramp, so a one-colour layer
 * would turn the brightest stop. Two invisible anchor keys (darkest and lightest ramp stop, alpha 0) pin the range. */
const anchor = (g: Gradient): Gradient => [
  { t: 0, color: p[0], a: 0 }, { t: 0.001, color: p[4], a: 0 },
  ...g.map((k) => ({ ...k, t: Math.round((0.002 + k.t * 0.998) * 1e4) / 1e4 })),
];
const m = (i: number, k = 0.3) => mute(p[i]!, k);

type Layer = { id: string; tex: 'disc' | 'ring_hard' | 'star'; size: number; rot?: number; color: string; a: number };
/** Backing disc, rings and glyph: bottom to top. */
const layers: Layer[] = [
  { id: 'base', tex: 'disc', size: 3.0, color: '#4a4560', a: 1 },
  { id: 'outer', tex: 'ring_hard', size: 3.1, color: m(2), a: 1 },
  { id: 'mid', tex: 'ring_hard', size: 2.2, color: m(1, 0.2), a: 1 },
  { id: 'star_a', tex: 'star', size: 2.3, rot: 0, color: m(3), a: 1 },
  { id: 'star_b', tex: 'star', size: 2.3, rot: 45, color: m(2), a: 1 },
  { id: 'star_c', tex: 'star', size: 1.3, rot: 22, color: m(4, 0.3), a: 1 },
  { id: 'hub', tex: 'ring_hard', size: 0.7, color: m(4, 0.2), a: 1 },
];

const flatRender = (tex: Layer['tex']) => ({ mode: 'horizontal' as const, texture: tex, blend: 'alpha' as const, intensity: 1 });

const emitters: Emitter[] = [
  // Intro: every layer pops from small to past full size and settles; they hand over to the loop layers at INTRO.
  ...layers.map((l): Emitter => ({
    id: `${l.id}_in`, phase: 'intro', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: INTRO + 0.1, speed: 0, size: l.size, rotation: l.rot ?? 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [{ t: 0, color: l.color, a: 0 }, { t: 0.1, color: l.color, a: l.a }, { t: 1, color: l.color, a: l.a }],
    sizeOverLifetime: [[0, 0.15], [0.3, 1.18], [0.5, 0.97], [0.7, 1], [1, 1]],
    render: flatRender(l.tex),
  })),
  ...layers.map((l): Emitter => ({
    id: l.id, phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
    lifetime: LIFE, speed: 0, size: l.size, rotation: l.rot ?? 0, rate: 1 / PERIOD, bursts: [],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: steady(l.color, l.a),
    render: flatRender(l.tex),
  })),
  // Rising slices: flat rings lift off the glyph, shrink a little and fade; each one is its own particle (no cross-fade).
  {
    id: 'rise', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6,
    lifetime: 0.9, speed: 0, size: 2.0, rate: 3, bursts: [],
    shape: { type: 'point' }, space: 'world', velocity: [0, 1.8, 0],
    colorOverLifetime: [{ t: 0, color: m(3), a: 0 }, { t: 0.12, color: m(3), a: 1 }, { t: 0.55, color: m(2), a: 0.8 }, { t: 1, color: m(1), a: 0 }],
    sizeOverLifetime: [[0, 0.6], [0.2, 1], [1, 0.55]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  // Intro shock ring.
  {
    id: 'shock', phase: 'intro', anchor: 'source', loop: false, maxParticles: 1,
    lifetime: 0.4, speed: 0, size: 3.4, rate: 0, bursts: [{ time: 0.1, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [{ t: 0, color: m(4, 0.2), a: 1 }, { t: 0.5, color: m(3), a: 0.8 }, { t: 1, color: m(2), a: 0 }],
    sizeOverLifetime: [[0, 0.3], [0.35, 1], [1, 1.1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  },
  // Rune glints: small star sparks rise off the glyph.
  {
    id: 'glints', phase: 'loop', anchor: 'source', loop: true, maxParticles: 24,
    lifetime: [0.7, 1.1], speed: 0, size: [0.16, 0.26], rate: 14, bursts: [],
    shape: { type: 'circle', radius: 1.0 }, space: 'world', velocity: [0, 1.5, 0], rotation: [-15, 15],
    colorOverLifetime: [{ t: 0, color: m(4, 0.2), a: 0 }, { t: 0.15, color: m(4, 0.2), a: 1 }, { t: 0.6, color: m(3), a: 1 }, { t: 1, color: m(2), a: 0 }],
    sizeOverLifetime: [[0, 0.5], [0.2, 1.1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  },
  // Outro: the glyph shrinks away; a ring snaps outward and is gone first.
  ...layers.map((l): Emitter => ({
    id: `${l.id}_out`, phase: 'outro', anchor: 'source', loop: false, maxParticles: 1,
    // Holds full size until the last loop particles are gone (they end under it), then shrinks and fades.
    lifetime: 0.7, speed: 0, size: l.size, rotation: l.rot ?? 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local',
    colorOverLifetime: [{ t: 0, color: l.color, a: l.a }, { t: 0.45, color: l.color, a: l.a }, { t: 1, color: l.color, a: 0 }],
    sizeOverLifetime: [[0, 1], [0.45, 1.06], [1, 0.3]],
    render: flatRender(l.tex),
  })),
];

export default defineEffect({
  id: 'magic_circle/summon',
  style: 'toon',
  taxonomy: { role: 'magic_circle', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: { arcane: { gradients: {} } },
  rigView: 'elevated',
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: anchor(e.colorOverLifetime) })),
});
