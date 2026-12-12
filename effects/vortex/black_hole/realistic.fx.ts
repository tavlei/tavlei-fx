// vortex/black_hole: A tilted accretion disc crosses the violet tendrils behind an opaque horizon.
// The existing K6 Lite atlas supplies the colour. Alpha compositing preserves its detail on bright surfaces.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml void ramp, dark to light. */
const V = ['#0a0620', '#2c1a78', '#6a48d8', '#a8b4ff', '#fff0c8'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const HOLE = { file: 'textures/flipbooks/k6lite/void_tendrils_r5_s705.png' } as const;
const INTRO = 0.5;
const LOOP_END = 4.9;
const END = 5.5;

/** Slow uneven throb; same value at both ends so the loop has no seam. */
const throb: [number, number][] = [[0, 2.2], [0.2, 3], [0.45, 2.4], [0.7, 3.2], [1, 2.2]];

// Each loop starts one copy. Keep it alive through the boundary step and fit two 64-frame turns
// to the loop. The opening runs the last 15 frames before the first full turn.
const period = LOOP_END - INTRO;
const phases = ['intro', 'loop', 'outro'] as const;
function surface(id: string, size: number, render: Emitter['render'], color: string, alpha: number): Emitter[] {
  return phases.map((phase): Emitter => {
    const loop = phase === 'loop';
    const opening = phase === 'intro';
    const lifetime = loop ? period + 1 / 60 : opening ? INTRO : END - LOOP_END;
    const opacity: [number, number][] = loop ? [[0, alpha], [1, alpha]]
      : opening ? [[0, 0], [.65, alpha], [1, alpha]] : [[0, alpha], [.68, alpha], [1, 0]];
    return {
      id: loop ? id : id + '_' + phase, phase, anchor: 'source', loop, maxParticles: 2,
      lifetime, speed: 0, size, rate: 0, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: render.material === 'clip' ? white(opacity) : opacity.map(([t, a]) => ({ t, color, a })),
      sizeOverLifetime: loop ? [[0, 1], [1, 1]] : opening
        ? [[0, .04], [.72, 1.04], [1, 1]] : [[0, 1], [.25, .92], [.84, .09], [1, 0]],
      ...(render.material === 'clip' ? { textureSheet: {
        cols: 8, rows: 8, mode: 'fps' as const, fps: 128 / period, startFrame: opening ? 49 : 0,
      } } : {}),
      render,
    };
  });
}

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
  materials: {
    clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] },
    ripples: { nodes: [{ node: 'distortion', strength: 0.046, scale: 6, scroll: [.19, -.26] }] },
  },
  emitters: [
    {
      // Intro: motes rushing into a point.
      id: 'gather', phase: 'intro', anchor: 'source', loop: false, rate: 0, maxParticles: 24,
      lifetime: [0.3, 0.4], speed: [-5, -3.5], size: [0.03, 0.05], bursts: [{ time: 0, count: 22 }],
      shape: { type: 'sphere', radius: 1.5 }, space: 'local',
      colorOverLifetime: [{ t: 0, color: V[3], a: 0 }, { t: 0.3, color: V[3], a: 1 }, { t: 1, color: V[2], a: 0 }],
      render: { mode: 'stretched', stretch: 0.05, texture: 'spark', blend: 'additive', intensity: 2 },
    },
    ...surface('void', 2.94, {
      mode: 'billboard', texture: HOLE, blend: 'alpha', intensity: 0.92, material: 'clip',
    }, '#ffffff', 1),
    ...surface('corona', 3.86, {
      mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.45, order: -1,
    }, V[2], .68),
    ...surface('orbit', 3.44, {
      mode: 'horizontal', texture: 'ring', material: 'ripples', blend: 'additive', intensity: 1.48, order: 1,
    }, V[3], .86),
    ...surface('horizon', 1.02, {
      mode: 'billboard', texture: 'ring', blend: 'additive', intensity: 1.28, order: 2,
    }, V[4], .78),
    ...surface('core', .86, {
      mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 3,
    }, '#030211', 1).filter(e => e.phase !== 'loop'),
    {
      // Keep each disc opaque until the next is visible, then fade the last discs on stop.
      id: 'core', phase: 'loop', anchor: 'source', loop: true, maxParticles: 6,
      lifetime: 0.8, speed: 0, size: .86, rate: 5, bursts: [{ time: 0, count: 1 }],
      shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: '#030211', a: 1 }, { t: 0.34, color: '#030211', a: 1 }, { t: 1, color: '#030211', a: 0 }],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 3 },
    },
    {
      // Motes and streaks falling in from all round.
      id: 'infall', phase: 'loop', anchor: 'source', loop: true, maxParticles: 40,
      lifetime: [0.4, 0.6], speed: [-3.2, -2.4], size: [0.032, 0.052], rate: 50, bursts: [],
      shape: { type: 'sphere', radius: 1.5 }, space: 'local',
      colorOverLifetime: [{ t: 0, color: V[3], a: 0 }, { t: 0.3, color: V[3], a: 0.9 }, { t: 1, color: V[2], a: 0 }],
      render: { mode: 'stretched', stretch: 0.08, texture: 'spark', blend: 'additive', intensity: 2.1, order: 1 },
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
