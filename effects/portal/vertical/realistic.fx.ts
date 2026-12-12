// portal/vertical: Keep the cyan iris distinct from the light it casts.
// The existing K6 Lite atlas supplies the colour. Alpha compositing preserves its detail on bright surfaces.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml tech ramp, dark to light. */
const T = ['#06203a', '#0f60c0', '#18c8e8', '#8af0ff', '#f0feff'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const SWIRL = { file: 'textures/flipbooks/k6lite/portal_swirl_s621.png' } as const;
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
  id: 'portal/vertical',
  style: 'realistic',
  taxonomy: { role: 'portal', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: { tech: { gradients: {} } },
  // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] } },
  emitters: [
    {
      // Opening: a cyan flash and a ring that snaps out where the gate tears open.
      id: 'open_flash', phase: 'intro', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.5, size: 2.6, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: T[4], a: 1 }, { t: 0.3, color: T[3], a: 0.6 }, { t: 1, color: T[2], a: 0 }],
      sizeOverLifetime: [[0, 0.2], [0.4, 1], [1, 1.1]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.6 },
    },
    {
      id: 'open_ring', phase: 'intro', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.45, size: 3.4, bursts: [{ time: 0.05, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: T[4], a: 1 }, { t: 0.5, color: T[3], a: 0.5 }, { t: 1, color: T[2], a: 0 }],
      sizeOverLifetime: [[0, 0.3], [1, 1]],
      render: { mode: 'billboard', texture: 'ring', blend: 'additive', intensity: 1.4 },
    },
    ...surface('swirl', 2.95, {
      mode: 'billboard', texture: SWIRL, blend: 'alpha', intensity: 0.74, material: 'clip',
    }, '#ffffff', 1),
    ...surface('halo', 3.85, {
      mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.25, order: -1,
    }, T[2], .42),
    ...surface('backing', 3.95, {
      mode: 'billboard', texture: 'soft_circle', blend: 'alpha', intensity: 1, order: -2,
    }, T[0], 1),
    {
      // Motes: small sparks that drift in from the rim and vanish at the centre.
      id: 'motes', phase: 'loop', anchor: 'source', loop: true, maxParticles: 30,
      lifetime: [0.7, 1], speed: [-1.6, -1.1], size: [0.043, 0.08], rate: 18, bursts: [],
      shape: { type: 'circle', radius: 1.5 }, space: 'local',
      colorOverLifetime: [{ t: 0, color: T[3], a: 0 }, { t: 0.25, color: T[4], a: 1 }, { t: 1, color: T[3], a: 0 }],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 2 },
    },
    {
      // Closing: the gate collapses into a bright point.
      id: 'close_flash', phase: 'outro', anchor: 'source', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.6, size: 2.2, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: T[2], a: 0.6 }, { t: 0.6, color: T[4], a: 0.9 }, { t: 1, color: T[4], a: 0 }],
      sizeOverLifetime: [[0, 1], [1, 0.05]],
      render: { mode: 'billboard', texture: 'soft_circle', blend: 'additive', intensity: 1.8 },
    },
  ],
  lights: [
    { id: 'open', anchor: 'source', phase: 'intro', color: 'element', intensity: [[0, 6], [1, 3]], range: 6 },
    { id: 'hold', anchor: 'source', phase: 'loop', color: 'element', intensity: [[0, 3], [0.5, 3.4], [1, 3]], range: 6 },
    { id: 'close', anchor: 'source', phase: 'outro', color: 'element', intensity: [[0, 3], [1, 0]], range: 6 },
  ],
});
