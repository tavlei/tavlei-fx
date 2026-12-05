// aoe/circle, realistic: a rune circle that strikes an area, from a generated glowing rune loop (Kandinsky 6 Lite
// video, recut as a seamless loop -> 8x8 flipbook, textures/flipbooks/k6lite/magic_rune_a_s701.png, shared with zone/trap: concentric rings of
// cold-blue glyphs) laid flat and added like light, with authored layers: a flat flash and a ring that slams out
// to the edge, shards of light shooting up off the whole circle, motes drifting up after, and a light that hits hard
// and decays. The rune snaps in at full size, holds bright while it turns, then fades out over the linger. The
// flipbook carries its own colour (white tint); one copy plays the clip at its own fps (shorter than one clip length).
// Elevated rig view. Numbers are art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml ice ramp, dark to light. */
const I = ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const RUNE = { file: 'textures/flipbooks/k6lite/magic_rune_a_s701.png' } as const;
/** The atlas: 64 frames at 28.981 fps (its provenance). */
const FPS = 28.981;

const END = 1.8;

export default defineEffect({
  id: 'aoe/circle',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  rigView: 'elevated',
  duration: END,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.2 },
    { name: 'hold', start: 0.2, end: 0.7 },
    { name: 'linger', start: 0.7, end: 1.2 },
    { name: 'dissipation', start: 1.2, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: { ice: { gradients: {} } },
  // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] } },
  emitters: [
    {
      // Backing: a faint cool disc under the rune (alpha blend), so the added light still reads on light ground.
      id: 'backing', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 1.2, size: 3.4, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: I[1], a: 0 }, { t: 0.1, color: I[1], a: 0.35 }, { t: 0.6, color: I[1], a: 0.3 }, { t: 1, color: I[1], a: 0 }],
      render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2 },
    },
    {
      // The generated rune, flat on the ground: snaps in, holds bright, fades over the linger.
      id: 'rune', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 1.25, size: 3.2, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: white([[0, 0.3], [0.06, 1], [0.55, 1], [1, 0]]),
      sizeOverLifetime: [[0, 0.82], [0.08, 1.04], [0.16, 1], [1, 1]],
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS },
      render: { mode: 'horizontal', texture: RUNE, blend: 'additive', intensity: 1.6, material: 'clip' },
    },
    {
      // Flash: a flat white burst over the circle as it strikes.
      id: 'flash', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.3, size: 3, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: I[4], a: 0.9 }, { t: 1, color: I[3], a: 0 }],
      sizeOverLifetime: [[0, 0.5], [1, 1]],
      render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1.6, order: 1 },
    },
    {
      // Ring: slams out to the edge of the area.
      id: 'ring', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.45, size: 3.8, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: I[4], a: 1 }, { t: 0.5, color: I[3], a: 0.6 }, { t: 1, color: I[2], a: 0 }],
      sizeOverLifetime: [[0, 0.3], [1, 1]],
      render: { mode: 'horizontal', texture: 'ring', blend: 'additive', intensity: 1.8 },
    },
    {
      // Shards: thin streaks of light shooting up off the whole circle.
      id: 'shards', phase: 'impact', anchor: 'source', loop: false, rate: 0, maxParticles: 60,
      lifetime: [0.35, 0.6], speed: [0, 0.2], size: [0.03, 0.05], bursts: [{ time: 0.02, count: 50 }],
      shape: { type: 'circle', radius: 1.4 }, space: 'world', velocity: [0, 3.2, 0], gravity: 4,
      colorOverLifetime: [{ t: 0, color: I[4], a: 1 }, { t: 0.5, color: I[3], a: 0.8 }, { t: 1, color: I[2], a: 0 }],
      render: { mode: 'stretched', stretch: 0.08, texture: 'spark', blend: 'additive', intensity: 2.2 },
    },
    {
      // Motes drifting up while the rune holds and fades.
      id: 'motes', phase: 'hold', anchor: 'source', loop: true, maxParticles: 40,
      lifetime: [0.8, 1.2], speed: [0, 0.1], size: [0.025, 0.05], rate: 50, bursts: [],
      shape: { type: 'circle', radius: 1.3 }, space: 'world', velocity: [0, 0.8, 0],
      colorOverLifetime: [{ t: 0, color: I[3], a: 0 }, { t: 0.2, color: I[4], a: 1 }, { t: 1, color: I[2], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.8 },
    },
  ],
  lights: [
    { id: 'strike', anchor: 'source', phase: 'impact', color: 'element', intensity: [[0, 8], [1, 4]], range: 6 },
    { id: 'hold', anchor: 'source', phase: 'hold', color: 'element', intensity: [[0, 4], [1, 2.5]], range: 6 },
    { id: 'fade', anchor: 'source', phase: 'linger', color: 'element', intensity: [[0, 2.5], [1, 0]], range: 6 },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.05, frequency: 22, seconds: 0.2 }] },
});
