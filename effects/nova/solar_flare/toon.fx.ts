import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';

function layer(id: string, phase: Emitter['phase'], texture: 'disc' | 'streak' | 'star' | 'ring_hard' | 'corona',
  lifetime: number, size: number, color: string, order: number, extra: Partial<Emitter> = {}): Emitter {
  return {
    id, ...(phase ? { phase } : { sub: true }), anchor: 'target', loop: false, maxParticles: 2,
    lifetime, size, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world',
    sizeOverLifetime: [[0,.12],[.19,1],[.72,.96],[1,.05]],
    colorOverLifetime: [{ t: 0, color, a: 1 }, { t: .82, color, a: 1 }, { t: 1, color, a: 0 }],
    render: {
      mode: 'horizontal',
      texture: texture === 'corona' ? { file: 'textures/toon/corona.png' } : texture,
      blend: 'alpha', intensity: 1, order,
    },
    ...extra,
  };
}

const emitters: Emitter[] = [
  layer('seed', 'anticipation', 'disc', .22, .58, '#ff7519', 2),
  layer('arches', 'impact', 'corona', .96, 3.78, '#ffffff', 1, {
    textureSheet: { cols: 6, rows: 4, mode: 'lifetime' },
    sizeOverLifetime: [[0,.45],[.22,1],[.72,1.07],[1,1.1]],
  }),
  layer('sun', 'impact', 'disc', .82, 1.15, '#f83b12', 2),
  layer('core', 'impact', 'disc', .69, .94, '#ffdc32', 3),
  layer('flash', 'impact', 'star', .31, 1.75, '#fffce1', 4),
  layer('cinders', 'hold', 'star', .63, .22, '#ff8821', 4, {
    bursts: [{ time: 0, count: 23 }], maxParticles: 23, speed: 2.7,
    shape: { type: 'circle', radius: .27 }, velocity: [0,1.9,0], gravity: 5,
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 4 },
  }),
  layer('shock', 'hold', 'ring_hard', .46, 3.6, '#ff8b18', 0, {
    sizeOverLifetime: [[0,.46],[1,1]],
  }),
];

export default defineEffect({
  id: 'nova/solar_flare', style: 'toon',
  taxonomy: { role: 'nova', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.22, seed: 1, rigView: 'elevated',
  phases: [
    { name: 'anticipation', start: 0, end: 0.22 },
    { name: 'impact', start: 0.22, end: 0.55 },
    { name: 'hold', start: 0.55, end: 1.22 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: Object.fromEntries(emitters.map(e => [e.id, e.colorOverLifetime])) } },
  emitters,
});
