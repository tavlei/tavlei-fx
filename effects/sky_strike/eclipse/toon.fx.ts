import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { carry } from '../../../spec/src/bands';

function layer(id: string, phase: Emitter['phase'], texture: 'disc' | 'streak' | 'star' | 'ring_hard' | 'umbra',
  lifetime: number, size: number, color: string, order: number, extra: Partial<Emitter> = {}): Emitter {
  return {
    id, ...(phase ? { phase } : { sub: true }), anchor: 'target', loop: false, maxParticles: 2,
    lifetime, size, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world',
    sizeOverLifetime: [[0,.12],[.19,1],[.72,.96],[1,.05]],
    colorOverLifetime: [{ t: 0, color, a: 1 }, { t: .82, color, a: 1 }, { t: 1, color, a: 0 }],
    render: {
      mode: texture === 'umbra' ? 'billboard' : 'horizontal',
      texture: texture === 'umbra' ? { file: 'textures/toon/umbra.png' } : texture,
      blend: 'alpha', intensity: 1, order,
    },
    ...extra,
  };
}

const emitters: Emitter[] = [
  layer('omen', 'anticipation', 'ring_hard', .6, 1.45, '#cd72ff', 0),
  layer('lift', 'anticipation', 'disc', .1, .01, '#130a22', 0, {
    velocity: carry([0,2.1,0], .1), subEmitters: [{ trigger: 'death', emitter: 'disk' }],
  }),
  layer('disk', undefined, 'umbra', 1.16, 1.78, '#ffffff', 5, {
    textureSheet: { cols: 4, rows: 3, mode: 'fps', fps: 10 },
    sizeOverLifetime: [[0,.1],[.26,1],[.75,1],[1,0]],
  }),
  layer('trigger', 'anticipation', 'disc', .46, .01, '#130a22', 0, {
    velocity: carry([0,1.05,0], .46), subEmitters: [{ trigger: 'death', emitter: 'beam' }],
  }),
  layer('beam', undefined, 'disc', .54, 2.34, '#ffffff', 2, {
    textureSheet: { cols: 4, rows: 4, mode: 'lifetime' },
    sizeOverLifetime: [[0,1],[1,1]],
    render: { mode: 'billboard', texture: { file: 'textures/toon/shadow.png' }, blend: 'alpha', intensity: 1, order: 2 },
  }),
  layer('blast', 'impact', 'star', .46, 1.66, '#ffdffa', 4, {
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 4 },
  }),
  layer('debris', 'impact', 'star', .79, .21, '#cd68ff', 3, {
    bursts: [{ time: 0, count: 16 }], maxParticles: 16, velocity: [0,2.25,0], speed: 1.28,
    shape: { type: 'circle', radius: .15 }, gravity: 5,
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 3 },
  }),
  layer('crater', 'impact', 'disc', .85, 2.5, '#251040', 0),
  layer('rim', 'impact', 'ring_hard', .85, 2.68, '#d558ff', 1),
];

export default defineEffect({
  id: 'sky_strike/eclipse', style: 'toon',
  taxonomy: { role: 'sky_strike', attach: ['point', 'area'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.51, seed: 1, rigView: 'side',
  phases: [
    { name: 'anticipation', start: 0, end: 0.56 },
    { name: 'impact', start: 0.56, end: 0.82 },
    { name: 'hold', start: 0.82, end: 1.51 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: { dark: { gradients: Object.fromEntries(emitters.map(e => [e.id, e.colorOverLifetime])) } },
  emitters,
});
