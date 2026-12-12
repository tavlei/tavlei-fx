// vortex/black_hole, realistic: a hole in space from a generated void loop (Kandinsky 6 Lite video, recut as a
// seamless loop -> 8x8 flipbook, textures/flipbooks/k6lite/void_tendrils_r5_s705.png: an oval violet glow, hazy strands round a bright
// point) added like light, with authored layers: a black core over the clip's centre (alpha blend: reads on
// both backgrounds), motes and streaks falling in, a slow violet light. Intro: motes rush into a point and the hole
// opens; outro: it shrinks shut with a last soft glint. The flipbook carries its own colour (white tint). Loop copies start
// one clip length apart and live two with a triangle fade, so their alphas sum to 1 and no restart shows. Numbers are
// art, tuned by eye on the renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml void ramp, dark to light. */
const V = ['#0a0620', '#2c1a78', '#6a48d8', '#a8b4ff', '#fff0c8'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const HOLE = { file: 'textures/flipbooks/k6lite/void_tendrils_r5_s705.png' } as const;
/** The atlas: 64 frames at 28.981 fps (its provenance). */
const FPS = 28.981;
const CLIP = 64 / FPS;

const INTRO = 0.5;
const LOOP_END = 4.9;
const END = 5.5;
const SIZE = 2.6;

/** Slow uneven throb; same value at both ends so the loop has no seam. */
const throb: [number, number][] = [[0, 2.2], [0.2, 3], [0.45, 2.4], [0.7, 3.2], [1, 2.2]];

export default defineEffect({
  id: 'vortex/black_hole',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'void',
  elements: { void: { gradients: {} } },
  // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] } },
  emitters: [
    {
      // Intro: motes rushing into a point.
      id: 'gather', phase: 'intro', anchor: 'source', loop: false, rate: 0, maxParticles: 24,
      lifetime: [0.3, 0.4], speed: [-5, -3.5], size: [0.03, 0.05], bursts: [{ time: 0, count: 22 }],
      shape: { type: 'sphere', radius: 1.5 }, space: 'local',
      colorOverLifetime: [{ t: 0, color: V[3], a: 0 }, { t: 0.3, color: V[3], a: 1 }, { t: 1, color: V[2], a: 0 }],
      render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2 },
    },
    {
      // Intro: the hole opens, then fades out over one clip length while the first loop copy fades in.
      id: 'open', phase: 'intro', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: INTRO + CLIP, size: SIZE, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: white([[0, 0], [INTRO / (INTRO + CLIP), 1], [1, 0]]),
      sizeOverLifetime: [[0, 0.1], [INTRO / (INTRO + CLIP), 1], [1, 1]],
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS },
      render: { mode: 'billboard', texture: HOLE, blend: 'additive', intensity: 1.2, material: 'clip' },
    },
    {
      // The generated void: a copy every clip length, living two, triangle fade.
      id: 'void', phase: 'loop', anchor: 'source', loop: true, maxParticles: 3,
      lifetime: 2 * CLIP, speed: 0, size: SIZE, rate: 1 / CLIP, bursts: [],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: white([[0, 0], [0.5, 1], [1, 0]]),
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS },
      render: { mode: 'billboard', texture: HOLE, blend: 'additive', intensity: 1.2, material: 'clip' },
    },
    {
      // Keep each disc opaque until the next is visible, then fade the last discs on stop.
      id: 'core', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6,
      lifetime: 0.8, speed: 0, size: 0.5, rate: 5, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: V[0], a: 1 }, { t: 0.34, color: V[0], a: 1 }, { t: 1, color: V[0], a: 0 }],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 2 },
    },
    {
      // Motes and streaks falling in from all round.
      id: 'infall', phase: 'loop', anchor: 'source', loop: true, maxParticles: 40,
      lifetime: [0.4, 0.6], speed: [-3.2, -2.4], size: [0.025, 0.04], rate: 50, bursts: [],
      shape: { type: 'sphere', radius: 1.5 }, space: 'local',
      colorOverLifetime: [{ t: 0, color: V[3], a: 0 }, { t: 0.3, color: V[3], a: 0.9 }, { t: 1, color: V[2], a: 0 }],
      render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 1.8, order: 1 },
    },
    {
      // Outro: the last copy shrinks shut into the core.
      id: 'close', phase: 'outro', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: END - LOOP_END, size: SIZE, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: white([[0, 1], [1, 0]]),
      sizeOverLifetime: [[0, 1], [1, 0.05]],
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS, startFrame: [0, 0] },
      render: { mode: 'billboard', texture: HOLE, blend: 'additive', intensity: 1.2, material: 'clip' },
    },
    {
      // The last glint as it shuts: a soft round pulse that shrinks into the point (no hard star shape: realistic
      // style has no clean stars, and a star on the end frame read as a badge).
      id: 'close_flash', phase: 'outro', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.25, size: 0.7, bursts: [{ time: 0.35, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: V[3], a: 0.7 }, { t: 1, color: V[2], a: 0 }],
      sizeOverLifetime: [[0, 1], [1, 0.2]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.4, order: 3 },
    },
  ],
  lights: [
    { id: 'open', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 0], [1, 2.2]], range: 5 },
    { id: 'throb', anchor: 'source', phase: 'loop', color: 'element', intensity: throb, range: 5 },
    { id: 'close', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 2.2], [0.6, 3], [1, 0]], range: 5 },
  ],
});
