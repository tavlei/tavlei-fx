// zone/trap, realistic: a rune trap laid on the ground from a generated glowing rune-circle loop (Kandinsky 6 Lite
// video, recut as a seamless loop -> 8x8 flipbook, textures/flipbooks/k6lite/magic_rune_a_s701.png: concentric rings
// of cold blue glyphs) laid flat and added like light, with authored layers: a faint cool backing (reads on light
// ground), an opening ring as the trap is set, motes rising off the rim, a slow ping running out from the centre and
// a light that breathes; the outro shrinks the rune into its centre. The flipbook carries its own colour (white tint).
// Copies start one clip length apart and live two with a triangle fade, so the two live copies always show the same
// frame and their alphas sum to 1: no restart shows. Defensive tier: calm. Elevated rig view. Numbers are art, tuned
// by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml ice ramp, dark to light. */
const I = ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const RUNE = { file: 'textures/flipbooks/k6lite/magic_rune_a_s701.png' } as const;
/** The atlas: 64 frames at 28.981 fps (its provenance). */
const FPS = 28.981;
const CLIP = 64 / FPS;

const INTRO = 0.5;
const LOOP_END = 4.9;
const END = 5.5;

export default defineEffect({
  id: 'zone/trap',
  style: 'realistic',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  rigView: 'elevated',
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: { ice: { gradients: {} } },
  // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] } },
  emitters: [
    {
      // Set: a ring snaps out to the trap's edge.
      id: 'set_ring', phase: 'intro', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.5, size: 3.2, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: I[4], a: 0.9 }, { t: 0.5, color: I[3], a: 0.5 }, { t: 1, color: I[2], a: 0 }],
      sizeOverLifetime: [[0, 0.1], [1, 1]],
      render: { mode: 'horizontal', texture: 'ring', blend: 'additive', intensity: 1.5 },
    },
    {
      // Set: the rune fades in while growing to size, then fades out over one clip length while the first loop copy
      // fades in, so their alphas sum to 1.
      id: 'set_rune', phase: 'intro', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: INTRO + CLIP, size: 2.8, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: white([[0, 0], [INTRO / (INTRO + CLIP), 1], [1, 0]]),
      sizeOverLifetime: [[0, 0.6], [INTRO / (INTRO + CLIP), 1], [1, 1]],
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS },
      render: { mode: 'horizontal', texture: RUNE, blend: 'additive', intensity: 1.4, material: 'clip' },
    },
    {
      // Backing: a faint cool disc under the rune (alpha blend), so the added light still reads on light ground.
      id: 'backing', phase: 'loop', anchor: 'source', loop: true, maxParticles: 4,
      lifetime: 1, speed: 0, size: 2.6, rate: 2, bursts: [{ time: 0, count: 2 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: I[1], a: 0 }, { t: 0.5, color: I[1], a: 0.35 }, { t: 1, color: I[1], a: 0 }],
      render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2 },
    },
    {
      // The generated rune, flat on the ground: a copy every clip length, living two, triangle fade.
      id: 'rune', phase: 'loop', anchor: 'source', loop: true, maxParticles: 3,
      lifetime: 2 * CLIP, speed: 0, size: 2.8, rate: 1 / CLIP, bursts: [],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: white([[0, 0], [0.5, 1], [1, 0]]),
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS },
      render: { mode: 'horizontal', texture: RUNE, blend: 'additive', intensity: 1.4, material: 'clip' },
    },
    {
      // Ping: a thin ring running slowly out from the centre to the rim, one always running.
      id: 'ping', phase: 'loop', anchor: 'source', loop: true, maxParticles: 3,
      lifetime: 1.6, speed: 0, size: 2.8, rate: 0.8, bursts: [], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: I[3], a: 0 }, { t: 0.2, color: I[3], a: 0.45 }, { t: 1, color: I[2], a: 0 }],
      sizeOverLifetime: [[0, 0.15], [1, 1]],
      render: { mode: 'horizontal', texture: 'ring', blend: 'additive', intensity: 1.2 },
    },
    {
      // Motes rising off the rim.
      id: 'motes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 30,
      lifetime: [1, 1.5], speed: [0, 0.1], size: [0.025, 0.05], rate: 14, bursts: [],
      shape: { type: 'circle', radius: 1.1 }, space: 'world', velocity: [0, 0.6, 0],
      colorOverLifetime: [{ t: 0, color: I[3], a: 0 }, { t: 0.2, color: I[4], a: 1 }, { t: 1, color: I[2], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.8 },
    },
    {
      // Outro: the rune shrinks into its centre and fades.
      id: 'close', phase: 'outro', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: END - LOOP_END, size: 2.8, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: white([[0, 1], [1, 0]]),
      sizeOverLifetime: [[0, 1], [1, 0.1]],
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS },
      render: { mode: 'horizontal', texture: RUNE, blend: 'additive', intensity: 1.4, material: 'clip' },
    },
  ],
  lights: [
    { id: 'set', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 4], [1, 2.2]], range: 5 },
    { id: 'hold', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 2.2], [0.25, 2.6], [0.5, 2.2], [0.75, 2.6], [1, 2.2]], range: 5 },
    { id: 'close', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 2.2], [1, 0]], range: 5 },
  ],
});
