// portal/ground: Lay the violet gate flat, with a soft raised lip and drifting sparks.
// The existing K6 Lite atlas supplies the colour. Alpha compositing preserves its detail on bright surfaces.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml arcane ramp, dark to light. */
const A = ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const SWIRL = { file: 'textures/flipbooks/k6lite/portal_swirl_violet_s633.png' } as const;
const INTRO = 0.5;
const LOOP_END = 4.9;
const END = 5.6;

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
  id: 'portal/ground',
  style: 'realistic',
  taxonomy: { role: 'portal', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  rigView: 'elevated',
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
  // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
  materials: {
    clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] },
    ripples: { nodes: [{ node: 'distortion', strength: 0.022, scale: 6, scroll: [.19, -.26] }] },
  },
  emitters: [
    {
      id: 'open_ring', phase: 'intro', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.5, size: 3.6, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: A[4], a: 1 }, { t: 0.5, color: A[3], a: 0.6 }, { t: 1, color: A[2], a: 0 }],
      sizeOverLifetime: [[0, 0.15], [1, 1]],
      render: { mode: 'horizontal', texture: 'ring', blend: 'additive', intensity: 1.6 },
    },
    {
      id: 'open_flash', phase: 'intro', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.4, size: 2.4, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: A[4], a: 1 }, { t: 1, color: A[2], a: 0 }],
      sizeOverLifetime: [[0, 0.3], [1, 1]],
      render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1.5 },
    },
    ...surface('swirl', 3.04, {
      mode: 'horizontal', texture: SWIRL, blend: 'alpha', intensity: 0.82, material: 'clip',
    }, '#ffffff', 1),
    ...surface('lip', 3.13, {
      mode: 'horizontal', texture: 'ring', material: 'ripples', blend: 'additive', intensity: 1.05, order: 1,
    }, A[3], .38),
    ...surface('backing', 3.45, {
      mode: 'horizontal', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2,
    }, A[0], .96),
    {
      // Motes rising off the rim.
      id: 'motes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 40,
      lifetime: [1, 1.5], speed: [0, 0.1], size: [0.043, 0.08], rate: 20, bursts: [],
      shape: { type: 'circle', radius: 1.2 }, space: 'world', velocity: [0, 0.9, 0],
      colorOverLifetime: [{ t: 0, color: A[3], a: 0 }, { t: 0.2, color: A[4], a: 1 }, { t: 1, color: A[2], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2 },
    },
    {
      id: 'close', phase: 'outro', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.6, size: 2.6, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: A[3], a: 0.6 }, { t: 0.7, color: A[4], a: 0.8 }, { t: 1, color: A[4], a: 0 }],
      sizeOverLifetime: [[0, 1], [1, 0.05]],
      render: { mode: 'horizontal', texture: 'soft_circle', blend: 'additive', intensity: 1.6 },
    },
  ],
  lights: [
    { id: 'open', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 6], [1, 3]], range: 6 },
    { id: 'hold', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 3], [0.5, 3.4], [1, 3]], range: 6 },
    { id: 'close', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 3], [1, 0]], range: 6 },
  ],
});
