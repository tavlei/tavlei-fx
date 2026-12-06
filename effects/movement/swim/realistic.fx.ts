// movement/swim, realistic: one swimming stroke breaking the surface, from a generated water splash (Kandinsky 6 Lite
// video -> 8x8 flipbook, textures/flipbooks/k6lite/water_splash_r5_s702.png: spray thrown up off a water surface that
// falls back), with authored layers: a couple of bubbles first, droplets shed forward off the stroke that fall and
// bounce, a ripple ring running out on the surface and a faint foam patch. The clip sits on its own patch of water
// surface, so its base is the waterline: it rises a little (velocity slowed by gravity to a stop at the end of its
// life) so that base sits on the ground, as in splash/splash realistic. Alpha blend, so it reads on dark and light
// backgrounds; the flipbook carries its own colour (white tint). Numbers are art, tuned by eye on the renders; none is
// a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml water ramp, dark to light. */
const W = ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const SPLASH = { file: 'textures/flipbooks/k6lite/water_splash_r5_s702.png' } as const;
/** The atlas: 64 frames at 23.631 fps (its provenance), played 1.8x. */
const FPS = 23.631 * 1.8;
const S = 0.12;
const LIFE = 1.0;
const RISE = 0.45;

export default defineEffect({
  id: 'movement/swim',
  style: 'realistic',
  taxonomy: { role: 'movement', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.4,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: S },
    { name: 'impact', start: S, end: 0.3 },
    { name: 'dissipation', start: 0.3, end: 1.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: { water: { gradients: {} } },
  // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] } },
  emitters: [
    {
      // A couple of bubbles escaping first.
      id: 'bubbles', phase: 'anticipation', anchor: 'source', loop: false, rate: 0, maxParticles: 4,
      lifetime: [0.3, 0.45], speed: [0.1, 0.3], size: [0.05, 0.08], bursts: [{ time: 0, count: 3 }],
      shape: { type: 'circle', radius: 0.3 }, space: 'world', velocity: [0, 0.8, 0],
      colorOverLifetime: [{ t: 0, color: W[4], a: 0 }, { t: 0.3, color: W[4], a: 0.8 }, { t: 1, color: W[3], a: 0 }],
      render: { mode: 'billboard', texture: 'ring', blend: 'alpha', intensity: 1 },
    },
    {
      // The generated splash, rising so its waterline sits on the ground.
      id: 'splash', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: LIFE, size: 1.5, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
      velocity: [0, (2 * RISE) / LIFE, 0], gravity: (2 * RISE) / LIFE / LIFE,
      colorOverLifetime: white([[0, 0.6], [0.06, 1], [0.8, 0.9], [1, 0]]),
      textureSheet: { cols: 8, rows: 8, mode: 'fps', fps: FPS },
      render: { mode: 'billboard', texture: SPLASH, blend: 'alpha', intensity: 1.1, material: 'clip' },
    },
    {
      // Droplets shed forward off the stroke; they fall and bounce.
      id: 'droplets', phase: 'impact', anchor: 'source', loop: false, rate: 0, maxParticles: 30,
      lifetime: [0.5, 0.8], speed: [1.6, 2.8], size: [0.025, 0.045], bursts: [{ time: 0.02, count: 24 }],
      shape: { type: 'cone', angle: 30, radius: 0.2 }, space: 'world', velocity: [0.8, 0, 0], gravity: 9.8,
      collision: { plane: 'ground', bounce: 0.15, dampen: 0.6, lifetimeLoss: 0.5 },
      colorOverLifetime: [{ t: 0, color: W[4], a: 1 }, { t: 0.7, color: W[3], a: 0.8 }, { t: 1, color: W[3], a: 0 }],
      render: { mode: 'stretched', stretch: 0.04, texture: 'spark', blend: 'alpha', intensity: 1.2 },
    },
    {
      // A ripple ring running out on the surface.
      id: 'ripple', phase: 'impact', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 2,
      lifetime: 0.9, size: 2.4, bursts: [{ time: 0.05, count: 1 }, { time: 0.3, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: W[4], a: 0.7 }, { t: 0.5, color: W[3], a: 0.35 }, { t: 1, color: W[2], a: 0 }],
      sizeOverLifetime: [[0, 0.2], [1, 1]],
      render: { mode: 'horizontal', texture: 'ring', blend: 'alpha', intensity: 1 },
    },
    {
      // A faint foam patch left on the surface.
      id: 'foam', phase: 'dissipation', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 1, size: 1.2, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: W[4], a: 0.35 }, { t: 1, color: W[3], a: 0 }],
      sizeOverLifetime: [[0, 0.8], [1, 1.2]],
      render: { mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -1 },
    },
  ],
});
