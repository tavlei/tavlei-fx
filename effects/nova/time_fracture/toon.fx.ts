import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';

function layer(id: string, phase: Emitter['phase'], texture: 'disc' | 'streak' | 'star' | 'ring_hard' | 'dial',
  lifetime: number, size: number, color: string, order: number, extra: Partial<Emitter> = {}): Emitter {
  return {
    id, ...(phase ? { phase } : { sub: true }), anchor: 'target', loop: false, maxParticles: 2,
    lifetime, size, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world',
    sizeOverLifetime: [[0,.12],[.19,1],[.72,.96],[1,.05]],
    colorOverLifetime: [{ t: 0, color, a: 1 }, { t: .82, color, a: 1 }, { t: 1, color, a: 0 }],
    render: {
      mode: 'horizontal',
      texture: texture === 'dial' ? { file: 'textures/toon/dial.png' } : texture,
      blend: 'alpha', intensity: 1, order,
    },
    ...extra,
  };
}

const emitters: Emitter[] = [
  layer('windup', 'anticipation', 'star', .25, 1.1, '#fff6aa', 1),
  layer('clock', 'impact', 'dial', 1.25, 3.52, '#ffffff', 2, {
    textureSheet: { cols: 6, rows: 5, mode: 'lifetime' },
    sizeOverLifetime: [[0,.22],[.14,1],[.86,1],[1,.22]],
    colorOverLifetime: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }],
  }),
  layer('echo', 'hold', 'ring_hard', .4, 3.36, '#c469ff', 1, {
    sizeOverLifetime: [[0,1],[1,.03]],
  }),
];

export default defineEffect({
  id: 'nova/time_fracture', style: 'toon',
  taxonomy: { role: 'nova', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.88, seed: 1, rigView: 'elevated',
  phases: [
    { name: 'anticipation', start: 0, end: 0.2 },
    { name: 'impact', start: 0.2, end: 1.46 },
    { name: 'hold', start: 1.46, end: 1.88 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: { arcane: { gradients: Object.fromEntries(emitters.map(e => [e.id, e.colorOverLifetime])) } },
  emitters,
});
